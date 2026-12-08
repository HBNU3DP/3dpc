// Supabase Storage(public 버킷 'uploads'). 서버 전용.
import { getSupabase } from './supabase'

export const STORAGE_BUCKET = 'uploads'

export function getPublicUrl(key: string): string {
  const base = process.env.SUPABASE_URL
  if (!base) throw new Error('SUPABASE_URL 환경변수가 설정되지 않았습니다')
  return `${base.replace(/\/$/, '')}/storage/v1/object/public/${STORAGE_BUCKET}/${key}`
}

export async function uploadFile(
  key: string,
  body: Buffer | Uint8Array | Blob,
  contentType: string
) {
  const { error } = await getSupabase()
    .storage.from(STORAGE_BUCKET)
    .upload(key, body, { contentType, upsert: false })
  if (error) throw new Error(`Storage upload 실패 (${key}): ${error.message}`)
  return { success: true, location: getPublicUrl(key), key }
}
