// next/image 최적화를 건너뛸 원격 저장소 URL(S3 이관 기간 동안 두 곳 모두 허용).
export function isStorageUrl(url?: string): boolean {
  return !!url && (url.includes('amazonaws.com') || url.includes('/storage/v1/object/'))
}
