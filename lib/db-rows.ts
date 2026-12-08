// DynamoDB 아이템 -> Supabase row 변환과 검증. 순수 함수만 둔다(이관 스크립트와 런타임 공용).
// 필수 값이 없으면 기본값으로 채우지 않고 id 를 담아 throw 한다.

type Item = Record<string, any>

export type UserRow = {
  user_id: string
  email: string
  role: string | null
  data: Item
  created_at: string
  updated_at: string
}
export type PostRow = {
  post_id: string
  type: string
  publish_status: string | null
  author_id: string | null
  data: Item
  created_at: string
  updated_at: string
}
export type ConfigRow = { config_key: string; data: Item; updated_at: string }

export type DynamoTable = 'Users' | 'Posts' | 'Config'

// JSON 으로 저장 가능한 모양으로 정리(undefined 제거, DynamoDB Set -> 배열).
function plain(item: Item): Item {
  return JSON.parse(JSON.stringify(item, (_k, v) => (v instanceof Set ? [...v] : v)))
}

function req(item: Item, key: string, ctx: string): string {
  const v = item[key]
  if (typeof v !== 'string' || v === '') throw new Error(`${ctx}: ${key} 누락`)
  return v
}

function reqDate(item: Item, key: string, ctx: string): string {
  const v = req(item, key, ctx)
  if (Number.isNaN(Date.parse(v))) throw new Error(`${ctx}: ${key} 날짜 형식 오류 (${v})`)
  return v
}

const optStr = (v: unknown) => (typeof v === 'string' ? v : null)

export function toUserRow(item: Item): UserRow {
  const ctx = `Users[${item.userId ?? '(userId 없음)'}]`
  return {
    user_id: req(item, 'userId', ctx),
    email: req(item, 'email', ctx),
    role: optStr(item.role),
    data: plain(item),
    created_at: reqDate(item, 'createdAt', ctx),
    updated_at: reqDate(item, 'updatedAt', ctx),
  }
}

export function toPostRow(item: Item): PostRow {
  const ctx = `Posts[${item.postId ?? '(postId 없음)'}]`
  return {
    post_id: req(item, 'postId', ctx),
    type: req(item, 'type', ctx),
    publish_status: optStr(item.publishStatus),
    author_id: optStr(item.authorId),
    data: plain(item),
    created_at: reqDate(item, 'createdAt', ctx),
    updated_at: reqDate(item, 'updatedAt', ctx),
  }
}

export function toConfigRow(item: Item): ConfigRow {
  const ctx = `Config[${item.configKey ?? '(configKey 없음)'}]`
  return {
    config_key: req(item, 'configKey', ctx),
    data: plain(item),
    updated_at: reqDate(item, 'updatedAt', ctx),
  }
}

const converters = { Users: toUserRow, Posts: toPostRow, Config: toConfigRow }
const keyOf = { Users: 'user_id', Posts: 'post_id', Config: 'config_key' } as const

export function toRow(table: DynamoTable, item: Item) {
  return converters[table](item)
}

// 이관 전 검증: 필수 필드 누락, 키 중복, users.email 중복을 모두 모아 반환(빈 배열이면 통과).
export function validateItems(table: DynamoTable, items: Item[]): string[] {
  const problems: string[] = []
  const seen = new Set<string>()
  const emails = new Set<string>()
  for (const item of items) {
    try {
      const row = toRow(table, item) as Record<string, any>
      const key = row[keyOf[table]]
      if (seen.has(key)) problems.push(`${table}: 키 중복 ${key}`)
      seen.add(key)
      if (table === 'Users') {
        if (emails.has(row.email)) problems.push(`Users: email 중복 ${row.email}`)
        emails.add(row.email)
      }
    } catch (e) {
      problems.push((e as Error).message)
    }
  }
  return problems
}
