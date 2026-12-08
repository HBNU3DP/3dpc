// pnpm db:migrate-storage-check — URL 치환/키 추출 순수 함수 점검 (네트워크 불필요)
import assert from 'node:assert/strict'
import { collectRefs, extractS3Refs, replaceDeep, supabasePrefix } from './storage-url-replace'

const sb = supabasePrefix('https://x.supabase.co/')
assert.equal(sb, 'https://x.supabase.co/storage/v1/object/public/uploads/')

const a = 'https://3dpc-uploads.s3.ap-northeast-2.amazonaws.com/member/images/u1/1-a.png'
const b = 'https://3dpc-uploads.s3.amazonaws.com/notices/documents/u1/2-b%20c.pdf'
const c = 'https://3dpc-uploads.s3.amazonaws.com/press/images/u/3-c.jpg?X-Amz-Signature=abc'

const refs = extractS3Refs(`<img src="${a}"><a href="${b}">f</a> ${c}`)
assert.deepEqual(refs.map((r) => r.key), ['member/images/u1/1-a.png', 'notices/documents/u1/2-b c.pdf', 'press/images/u/3-c.jpg'])
assert.deepEqual(refs.map((r) => r.hasQuery), [false, false, true])

const data = { img: a, list: [b, 'plain', 1, null], html: `<img src="${c}">`, nested: { other: 'https://example.com/x.png' } }
const r1 = replaceDeep(data, sb)
assert.equal(r1.count, 3)
assert.equal(r1.value.img, sb + 'member/images/u1/1-a.png')
assert.equal(r1.value.list[0], sb + 'notices/documents/u1/2-b%20c.pdf')
assert.equal(r1.value.html, `<img src="${sb}press/images/u/3-c.jpg?X-Amz-Signature=abc">`)
assert.equal(r1.value.nested.other, 'https://example.com/x.png')
assert.equal(data.img, a, '원본은 변경하지 않는다')

// 멱등: 두 번째 실행은 치환할 것이 없다
const r2 = replaceDeep(r1.value, sb)
assert.equal(r2.count, 0)
assert.deepEqual(r2.value, r1.value)
assert.equal(collectRefs(r1.value).length, 0)
assert.equal(collectRefs(data).length, 3)
console.log('storage migrate check OK')
