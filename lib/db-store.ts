import { getSupabase } from './supabase'
import { toPostRow } from './db-rows'

// posts 테이블 공용 헬퍼. 반환값은 항상 row.data(기존 DynamoDB 아이템 모양).
// Supabase 에러는 삼키지 않고 컨텍스트(id/type)를 붙여 throw 한다.

export function dbError(ctx: string, error: { message: string }): never {
  throw new Error(`Supabase ${ctx} 실패: ${error.message}`)
}

export async function getPostById<T = any>(id: string): Promise<T | null> {
  const { data, error } = await getSupabase().from('posts').select('data').eq('post_id', id).maybeSingle()
  if (error) dbError(`posts get ${id}`, error)
  return (data?.data as T) ?? null
}

type ListOpts = {
  type?: string
  publishStatus?: string
  // data 안의 그 외 필드 동등 비교 (data->>field = value)
  fields?: Record<string, string>
}

export async function listPosts<T = any>({ type, publishStatus, fields }: ListOpts): Promise<T[]> {
  let q = getSupabase().from('posts').select('data')
  if (type !== undefined) q = q.eq('type', type)
  if (publishStatus !== undefined) q = q.eq('publish_status', publishStatus)
  for (const [k, v] of Object.entries(fields ?? {})) q = q.eq(`data->>${k}`, v)
  const { data, error } = await q
  if (error) dbError(`posts list type=${type ?? '*'}`, error)
  return (data ?? []).map((r) => r.data as T)
}

// DynamoDB PutItem 과 같은 의미(전체 교체). 추출 컬럼은 item 에서 다시 만들어 동기화한다.
export async function putPost<T extends Record<string, any>>(item: T): Promise<T> {
  const row = toPostRow(item)
  const { error } = await getSupabase().from('posts').upsert(row, { onConflict: 'post_id' })
  if (error) dbError(`posts put ${row.post_id} (${row.type})`, error)
  return item
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await getSupabase().from('posts').delete().eq('post_id', id)
  if (error) dbError(`posts delete ${id}`, error)
}

// DynamoDB UpdateItem(SET ..., updatedAt, ALL_NEW) 대체: 기존 data 를 읽어 patch 병합 후 저장하고 병합 결과를 반환.
// postId 는 항상 제외(키 보존). skipNullish 면 null 도 건너뛴다(기존 projectService 동작).
export async function mergePost<T = any>(
  id: string,
  patch: Record<string, any>,
  opts: { exclude: string[]; label: string; skipNullish?: boolean },
): Promise<T> {
  const existing = await getPostById<Record<string, any>>(id)
  if (!existing) throw new Error(`${opts.label} not found`)
  const skip = new Set([...opts.exclude, 'postId'])
  const merged: Record<string, any> = { ...existing }
  for (const [k, v] of Object.entries(patch)) {
    if (skip.has(k) || v === undefined || (opts.skipNullish && v === null)) continue
    merged[k] = v
  }
  merged.updatedAt = new Date().toISOString()
  return (await putPost(merged)) as T
}

// ponytail: 원자적 증가는 Postgres 함수(0001_init.sql 의 increment_post_view_count)로 처리.
export async function incrementViewCount<T = any>(id: string): Promise<T> {
  const { data, error } = await getSupabase().rpc('increment_post_view_count', { p_post_id: id })
  if (error) dbError(`posts incrementViewCount ${id}`, error)
  if (!data) throw new Error(`Post not found: ${id}`)
  return data as T
}
