/**
 * S3(3dpc-uploads) -> Supabase Storage(uploads) 이관.
 *   pnpm db:migrate-storage            # dry-run: S3 목록, 버킷 존재, posts/users 의 S3 URL 전수 조사 (쓰기 없음)
 *   pnpm db:migrate-storage --apply    # 버킷 생성 -> 객체 업로드 -> 건수/크기 검증 -> URL 치환(백업 후)
 * env: AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, S3_BUCKET_NAME, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 * 재실행해도 안전하다(같은 크기로 이미 있으면 건너뛰고, 치환은 남은 URL 만 대상).
 */
import { config } from 'dotenv'
config({ path: '.env.local' })

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { GetObjectCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3'
import { getSupabase } from '../lib/supabase'
import { toPostRow, toUserRow } from '../lib/db-rows'
import { collectRefs, replaceDeep, supabasePrefix } from './storage-url-replace'

const BUCKET = 'uploads'
const CONCURRENCY = 5

function env(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`${name} 환경변수가 설정되지 않았습니다`)
  return v
}

type Obj = { key: string; size: number }

async function listS3(s3: S3Client, bucket: string): Promise<Obj[]> {
  const out: Obj[] = []
  let token: string | undefined
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }))
    for (const o of res.Contents ?? []) {
      if (!o.Key) throw new Error('S3 목록에 Key 없는 객체가 있습니다')
      if (o.Key.endsWith('/')) continue // 폴더 마커
      out.push({ key: o.Key, size: o.Size ?? 0 })
    }
    token = res.NextContinuationToken
  } while (token)
  return out
}

async function listSupabase(prefix = ''): Promise<Obj[]> {
  const sb = getSupabase().storage.from(BUCKET)
  const out: Obj[] = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.list(prefix, { limit: 1000, offset })
    if (error) throw new Error(`Storage list 실패 (${prefix}): ${error.message}`)
    for (const e of data) {
      const path = prefix ? `${prefix}/${e.name}` : e.name
      if (e.id === null) out.push(...(await listSupabase(path)))
      else out.push({ key: path, size: Number(e.metadata?.size ?? 0) })
    }
    if (data.length < 1000) break
  }
  return out
}

async function fetchAll(table: 'posts' | 'users', idCol: string) {
  const sb = getSupabase()
  const rows: Record<string, any>[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select('*').order(idCol).range(from, from + 999)
    if (error) throw new Error(`${table} 조회 실패: ${error.message}`)
    rows.push(...data)
    if (data.length < 1000) break
  }
  return rows
}

async function bucketExists(): Promise<boolean> {
  const { error } = await getSupabase().storage.getBucket(BUCKET)
  if (!error) return true
  if (/not found/i.test(error.message)) return false
  throw new Error(`버킷 조회 실패: ${error.message}`)
}

async function pool<T>(items: T[], fn: (x: T) => Promise<void>) {
  let i = 0
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < items.length) await fn(items[i++])
    }),
  )
}

async function copyObjects(s3: S3Client, bucket: string, objs: Obj[], publicPrefix: string) {
  const sb = getSupabase().storage.from(BUCKET)
  const failed: string[] = []
  let done = 0
  let skipped = 0
  await pool(objs, async (o) => {
    try {
      // 같은 크기로 이미 있으면 건너뜀(HEAD content-length). 헤더가 없으면 그냥 다시 올린다(upsert).
      const head = await fetch(publicPrefix + o.key.split('/').map(encodeURIComponent).join('/'), { method: 'HEAD' })
      if (head.ok && Number(head.headers.get('content-length')) === o.size) {
        skipped++
        return
      }
      const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: o.key }))
      const body = await res.Body!.transformToByteArray()
      const { error } = await sb.upload(o.key, body, {
        contentType: res.ContentType ?? 'application/octet-stream',
        upsert: true,
      })
      if (error) throw new Error(error.message)
      done++
    } catch (e) {
      failed.push(`${o.key}: ${(e as Error).message}`)
    }
    const n = done + skipped + failed.length
    if (n % 25 === 0) console.log(`  진행 ${n}/${objs.length}`)
  })
  console.log(`업로드 ${done}, 건너뜀 ${skipped}, 실패 ${failed.length}`)
  return failed
}

async function main() {
  const apply = process.argv.includes('--apply')
  const bucket = env('S3_BUCKET_NAME')
  const s3 = new S3Client({
    region: env('AWS_REGION'),
    credentials: { accessKeyId: env('AWS_ACCESS_KEY_ID'), secretAccessKey: env('AWS_SECRET_ACCESS_KEY') },
  })
  const publicPrefix = supabasePrefix(env('SUPABASE_URL'))
  env('SUPABASE_SERVICE_ROLE_KEY')

  const objs = await listS3(s3, bucket)
  const totalSize = objs.reduce((a, o) => a + o.size, 0)
  console.log(`S3: ${objs.length}개, ${(totalSize / 1024 / 1024).toFixed(1)}MB`)
  const exists = await bucketExists()
  console.log(`Supabase 버킷 '${BUCKET}': ${exists ? '있음' : '없음'}`)

  // posts/users 전수 조사
  const [posts, users] = await Promise.all([fetchAll('posts', 'post_id'), fetchAll('users', 'user_id')])
  const refs = [...collectRefs(posts.map((r) => r.data)), ...collectRefs(users.map((r) => r.data))]
  const s3Keys = new Set(objs.map((o) => o.key))
  const broken = [...new Set(refs.filter((r) => !s3Keys.has(r.key)).map((r) => r.key))]
  const presigned = [...new Set(refs.filter((r) => r.hasQuery).map((r) => r.url))]
  console.log(`치환 대상 URL ${refs.length}개 (고유 키 ${new Set(refs.map((r) => r.key)).size}), S3 에 실제 존재 ${new Set(refs.filter((r) => s3Keys.has(r.key)).map((r) => r.key)).size}키`)
  console.log(`S3 에 없는 키(깨진 링크) ${broken.length}개${broken.length ? ':\n  ' + broken.join('\n  ') : ''}`)
  if (presigned.length) console.log(`쿼리스트링(presigned) URL ${presigned.length}개:\n  ${presigned.join('\n  ')}`)

  if (!apply) {
    console.log('--apply 가 없어 아무것도 쓰지 않았습니다.')
    return
  }

  // 1) 버킷
  if (!exists) {
    const { error } = await getSupabase().storage.createBucket(BUCKET, { public: true, fileSizeLimit: 50 * 1024 * 1024 })
    if (error) throw new Error(`버킷 생성 실패: ${error.message}`)
    console.log(`버킷 '${BUCKET}' 생성(public, 50MB)`)
  }

  // 2) 업로드
  const failed = await copyObjects(s3, bucket, objs, publicPrefix)
  if (failed.length) {
    console.error('업로드 실패:\n  ' + failed.join('\n  '))
    process.exit(1)
  }

  // 3) 검증
  const sbObjs = await listSupabase()
  const sbSize = sbObjs.reduce((a, o) => a + o.size, 0)
  console.log(`Supabase: ${sbObjs.length}개, ${sbSize}B / S3: ${objs.length}개, ${totalSize}B`)
  if (sbObjs.length !== objs.length || sbSize !== totalSize) {
    console.error('객체 수/총 크기 불일치. URL 치환을 하지 않고 중단합니다.')
    process.exit(1)
  }

  // 4) 백업 후 URL 치환
  const dir = join('migration-backup', `${new Date().toISOString().replace(/[:.]/g, '-')}-storage`)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'posts.json'), JSON.stringify(posts, null, 2))
  writeFileSync(join(dir, 'users.json'), JSON.stringify(users, null, 2))
  console.log(`백업 ${dir}`)

  const sb = getSupabase()
  for (const [table, rows, conv, onConflict] of [
    ['posts', posts, toPostRow, 'post_id'],
    ['users', users, toUserRow, 'user_id'],
  ] as const) {
    let before = 0
    const changed: any[] = []
    for (const r of rows) {
      const { value, count } = replaceDeep(r.data, publicPrefix)
      before += count
      if (count) changed.push(conv(value)) // 추출 컬럼은 data 에서 다시 뽑아 그대로 유지
    }
    for (let i = 0; i < changed.length; i += 100) {
      const { error } = await sb.from(table).upsert(changed.slice(i, i + 100), { onConflict })
      if (error) throw new Error(`${table} 저장 실패: ${error.message}`)
    }
    const after = collectRefs((await fetchAll(table, onConflict)).map((r) => r.data)).length
    console.log(`${table}: 치환 전 ${before}개 -> 치환 후 남은 S3 URL ${after}개 (${changed.length}행 갱신)`)
    if (after) process.exitCode = 1
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
