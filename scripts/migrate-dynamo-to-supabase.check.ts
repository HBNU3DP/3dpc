// pnpm db:migrate-check — 변환/검증 로직 자체 점검 (네트워크 불필요)
import assert from 'node:assert/strict'
import { toPostRow, toUserRow, toConfigRow, validateItems } from '../lib/db-rows'

const post = {
  postId: 'p1', id: 'p1', type: 'notice', publishStatus: 'published', authorId: 'u1',
  title: 't', tags: new Set(['a']), skip: undefined,
  createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-02T00:00:00.000Z',
}
const row = toPostRow(post)
assert.equal(row.post_id, 'p1')
assert.equal(row.type, 'notice')
assert.equal(row.publish_status, 'published')
assert.equal(row.author_id, 'u1')
assert.equal(row.created_at, post.createdAt)
assert.deepEqual(row.data.tags, ['a'], 'Set 은 배열로')
assert.ok(!('skip' in row.data), 'undefined 는 제거')
assert.equal(row.data.title, 't')

// equipment 레거시: publishStatus 없음 -> null (기본값으로 채우지 않음)
assert.equal(toPostRow({ ...post, publishStatus: undefined, authorId: undefined }).publish_status, null)

const user = { userId: 'u1', email: 'a@b.c', role: 'admin', password: 'x', createdAt: post.createdAt, updatedAt: post.updatedAt }
assert.equal(toUserRow(user).role, 'admin')
assert.equal(toUserRow(user).data.password, 'x')
assert.equal(toConfigRow({ configKey: 'k', configValue: 'v', updatedAt: post.updatedAt }).config_key, 'k')

// 검증: 누락/중복/날짜 오류는 id 와 함께 보고
assert.deepEqual(validateItems('Posts', [post]), [])
const { createdAt: _c, ...noCreated } = post
assert.match(validateItems('Posts', [{ ...noCreated, postId: 'p2' }])[0], /Posts\[p2\].*createdAt 누락/)
assert.match(validateItems('Posts', [{ ...post, postId: undefined }])[0], /postId/)
assert.match(validateItems('Posts', [{ ...post, type: undefined }])[0], /type 누락/)
assert.match(validateItems('Posts', [{ ...post, updatedAt: 'nope' }])[0], /날짜 형식 오류/)
assert.match(validateItems('Posts', [post, post])[0], /키 중복 p1/)
assert.match(validateItems('Users', [user, { ...user, userId: 'u2' }])[0], /email 중복/)

console.log('migrate check OK')
