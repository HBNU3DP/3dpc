// S3 URL -> Supabase Storage 공개 URL 치환과 키 추출. 순수 함수만 둔다.
export const S3_PREFIXES = [
  'https://3dpc-uploads.s3.ap-northeast-2.amazonaws.com/',
  'https://3dpc-uploads.s3.amazonaws.com/',
]

const URL_RE = /https:\/\/3dpc-uploads\.s3\.(?:ap-northeast-2\.)?amazonaws\.com\/[^\s"'<>)\\]+/g

export function supabasePrefix(supabaseUrl: string): string {
  return `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/uploads/`
}

export type S3Ref = { url: string; key: string; hasQuery: boolean }

// 문자열 안(리치텍스트 HTML 포함)의 S3 URL 을 모두 찾는다. key 는 쿼리 제거 + URL 디코딩.
export function extractS3Refs(text: string): S3Ref[] {
  return [...text.matchAll(URL_RE)].map(([url]) => {
    const path = S3_PREFIXES.reduce((p, pre) => (p.startsWith(pre) ? p.slice(pre.length) : p), url)
    const [rawKey, ...rest] = path.split(/[?#]/)
    let key = rawKey
    try {
      key = decodeURIComponent(rawKey)
    } catch {
      // 디코딩 불가 키는 원문 그대로 둔다(S3 존재 확인에서 깨진 링크로 보고된다)
    }
    return { url, key, hasQuery: rest.length > 0 }
  })
}

export function replaceInString(s: string, prefix: string): string {
  return s.replace(URL_RE, (url) => {
    const pre = S3_PREFIXES.find((p) => url.startsWith(p))!
    return prefix + url.slice(pre.length)
  })
}

// JSON 값 안의 모든 문자열을 재귀적으로 치환. count = 치환된 URL 수.
export function replaceDeep<T>(value: T, prefix: string): { value: T; count: number } {
  let count = 0
  const walk = (v: any): any => {
    if (typeof v === 'string') {
      count += extractS3Refs(v).length
      return replaceInString(v, prefix)
    }
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    return v
  }
  return { value: walk(value), count }
}

export function collectRefs(value: unknown): S3Ref[] {
  const out: S3Ref[] = []
  const walk = (v: any) => {
    if (typeof v === 'string') out.push(...extractS3Refs(v))
    else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(value)
  return out
}
