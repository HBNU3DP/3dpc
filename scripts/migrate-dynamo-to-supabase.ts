/**
 * DynamoDB(Users/Posts/Config) -> Supabase 이관.
 *   pnpm db:migrate-from-dynamo            # 스캔 + 백업 + 검증만 (쓰기 없음)
 *   pnpm db:migrate-from-dynamo --apply    # 검증 통과 시 Supabase upsert 후 건수 비교
 * env: AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, (--apply) SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { config } from 'dotenv'
config({ path: '.env.local' })

import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, ScanCommand } from '@aws-sdk/lib-dynamodb'
import { getSupabase } from '../lib/supabase'
import { toRow, validateItems, type DynamoTable } from '../lib/db-rows'

const TABLES: { dynamo: DynamoTable; pg: 'users' | 'posts' | 'config' }[] = [
  { dynamo: 'Users', pg: 'users' },
  { dynamo: 'Posts', pg: 'posts' },
  { dynamo: 'Config', pg: 'config' },
]
const BATCH = 200

function env(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`${name} 환경변수가 설정되지 않았습니다`)
  return v
}

async function scanAll(db: DynamoDBDocumentClient, table: string) {
  const items: Record<string, any>[] = []
  let key: Record<string, any> | undefined
  do {
    const res = await db.send(new ScanCommand({ TableName: table, ExclusiveStartKey: key }))
    items.push(...(res.Items ?? []))
    key = res.LastEvaluatedKey
  } while (key)
  return items
}

async function main() {
  const apply = process.argv.includes('--apply')
  const dynamo = DynamoDBDocumentClient.from(
    new DynamoDBClient({
      region: env('AWS_REGION'),
      credentials: { accessKeyId: env('AWS_ACCESS_KEY_ID'), secretAccessKey: env('AWS_SECRET_ACCESS_KEY') },
    }),
  )

  // 1) 전량 스캔 + 원본 백업
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const dir = join('migration-backup', stamp)
  mkdirSync(dir, { recursive: true })
  const source: Record<string, Record<string, any>[]> = {}
  for (const t of TABLES) {
    source[t.dynamo] = await scanAll(dynamo, t.dynamo)
    writeFileSync(join(dir, `${t.dynamo}.json`), JSON.stringify(source[t.dynamo], null, 2))
    console.log(`${t.dynamo}: ${source[t.dynamo].length}건 스캔, 백업 ${dir}/${t.dynamo}.json`)
  }

  // 2) 검증 (필수 필드 누락·중복이 하나라도 있으면 중단)
  const problems = TABLES.flatMap((t) => validateItems(t.dynamo, source[t.dynamo]))
  if (problems.length) {
    console.error(`\n검증 실패 ${problems.length}건:`)
    for (const p of problems) console.error(' -', p)
    process.exit(1)
  }
  console.log('검증 통과')

  if (!apply) {
    console.log('--apply 가 없어 Supabase 에는 쓰지 않았습니다.')
    return
  }

  // 3) upsert + 건수 비교
  const sb = getSupabase()
  let mismatch = false
  for (const t of TABLES) {
    const rows = source[t.dynamo].map((item) => toRow(t.dynamo, item))
    const onConflict = { users: 'user_id', posts: 'post_id', config: 'config_key' }[t.pg]
    for (let i = 0; i < rows.length; i += BATCH) {
      const { error } = await sb.from(t.pg).upsert(rows.slice(i, i + BATCH), { onConflict })
      if (error) throw new Error(`${t.pg} upsert 실패 (${i}~): ${error.message}`)
    }
    const { count, error } = await sb.from(t.pg).select('*', { count: 'exact', head: true })
    if (error) throw new Error(`${t.pg} count 실패: ${error.message}`)
    const ok = count === rows.length
    if (!ok) mismatch = true
    console.log(`${t.dynamo}: 원본 ${rows.length} / Supabase ${count} ${ok ? 'OK' : 'MISMATCH'}`)
  }
  if (mismatch) process.exit(1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
