import { config } from 'dotenv'
config({ path: '.env.local' })

import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'
import { getSupabase } from '../lib/supabase'
import { toUserRow } from '../lib/db-rows'

const ADMIN_EMAIL = 'admin@3dpc.com'

async function createSuperAdmin() {
  const now = new Date().toISOString()
  const row = toUserRow({
    userId: uuidv4(),
    email: ADMIN_EMAIL,
    password: await bcrypt.hash('admin123!', 12),
    name: 'Super Admin',
    role: 'admin',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  })

  // 이미 있으면(user_id 또는 email 충돌) 덮어쓰지 않는다.
  const { data, error } = await getSupabase()
    .from('users')
    .upsert(row, { onConflict: 'email', ignoreDuplicates: true })
    .select('user_id')
  if (error) throw new Error(`관리자 생성 오류: ${error.message}`)

  if (!data?.length) {
    console.log('관리자 계정이 이미 존재합니다')
    return
  }
  console.log('최고 관리자 계정 생성이 완료되었습니다')
  console.log(`이메일: ${ADMIN_EMAIL}`)
  console.log('비밀번호: admin123!')
  console.log('첫 로그인 후 비밀번호를 변경해주세요')
}

createSuperAdmin().catch((e) => {
  console.error(e)
  process.exit(1)
})
