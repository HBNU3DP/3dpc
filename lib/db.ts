import { v4 as uuidv4 } from 'uuid'
import { getSupabase } from './supabase'
import { toUserRow, toConfigRow } from './db-rows'
import { dbError, getPostById, listPosts, putPost, mergePost, deletePost } from './db-store'

export const userService = {
  async create(userData: any) {
    const now = new Date().toISOString()
    const row = toUserRow({ ...userData, createdAt: now, updatedAt: now })
    const { error } = await getSupabase().from('users').upsert(row, { onConflict: 'user_id' })
    if (error) dbError(`users create ${row.user_id}`, error)
  },

  async getByEmail(email: string) {
    const { data, error } = await getSupabase().from('users').select('data').eq('email', email).limit(1)
    if (error) dbError(`users getByEmail ${email}`, error)
    return data?.[0]?.data as any
  },

  async getById(userId: string) {
    const { data, error } = await getSupabase().from('users').select('data').eq('user_id', userId).maybeSingle()
    if (error) dbError(`users getById ${userId}`, error)
    return data?.data as any
  },

  async getAll() {
    const { data, error } = await getSupabase().from('users').select('data')
    if (error) dbError('users getAll', error)
    return (data ?? []).map((r) => r.data) as any[]
  },
}

export const postService = {
  async create(postData: any) {
    const now = new Date().toISOString()
    return putPost({
      ...postData,
      postId: postData.postId || uuidv4(),
      createdAt: now,
      updatedAt: now,
      viewCount: 0,
    })
  },

  async getById(postId: string) {
    return (await getPostById(postId)) ?? undefined
  },

  async getByCategory(category: string, status: string = 'published') {
    return listPosts({ fields: { category, status } })
  },

  async getAll() {
    return listPosts({})
  },

  // 기존: title/content/status/updatedAt 만 SET (ALL_NEW 반환)
  async update(postId: string, updateData: any) {
    const { title, content, status } = updateData
    return mergePost(postId, { title, content, status }, { exclude: [], label: 'Post' })
  },

  async delete(postId: string) {
    await deletePost(postId)
  },
}

export const configService = {
  async set(key: string, value: string, description?: string) {
    const row = toConfigRow({
      configKey: key,
      configValue: value,
      description: description || '',
      updatedAt: new Date().toISOString(),
    })
    const { error } = await getSupabase().from('config').upsert(row, { onConflict: 'config_key' })
    if (error) dbError(`config set ${key}`, error)
  },

  async get(key: string) {
    const { data, error } = await getSupabase().from('config').select('data').eq('config_key', key).maybeSingle()
    if (error) dbError(`config get ${key}`, error)
    return data?.data as any
  },

  async getAll() {
    const { data, error } = await getSupabase().from('config').select('data')
    if (error) dbError('config getAll', error)
    return (data ?? []).map((r) => r.data) as any[]
  },
}
