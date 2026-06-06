import { dynamoDb, TABLES } from './aws'
import {
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand,
  QueryCommand
} from '@aws-sdk/lib-dynamodb'
import { ReturnValue } from '@aws-sdk/client-dynamodb'
import type {
  Notice,
  Education,
  Application,
  Equipment,
  Press,
  Activity,
  ResearchMaterial,
  Project,
  Award,
  Member,
  Post,
  PaginationParams,
  PaginatedResponse
} from '@/types'
import { normalizeEquipmentCategory } from '@/shared/lib/equipment-category'

function createBaseFields(
  type: string,
  data: any,
  authorId: string
) {
  const now = new Date().toISOString()
  const id = data.id || require('uuid').v4();
  return {
    id,
    postId: id,
    type,
    title: data.title,
    content: data.content,
    authorId,
    authorName: data.authorName,
    publishStatus: data.publishStatus || 'published', // 임시저장 | 공개 게시 | 비공개 게시
    tags: data.tags || [],
    viewCount: 0,
    createdAt: now,
    updatedAt: now,
    publishedAt: data.publishStatus === 'published' ? now : undefined,
  }
}

export const noticeService = {
  async create(data: Partial<Notice>, authorId: string): Promise<Notice> {
    const baseFields = createBaseFields('notice', data, authorId)
    const notice = {
      ...baseFields,
      category: data.category || '전체',
      startDate: data.startDate,
      endDate: data.endDate,
      attachments: data.attachments || [],
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: notice,
    }

    await dynamoDb.send(new PutCommand(params))
    return notice as Notice
  },

  async getByCategory(category?: string, publishStatus: string = 'published'): Promise<Notice[]> {
    const params: any = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'notice',
        ':publishStatus': publishStatus
      }
    }

    if (category) {
      params.FilterExpression += ' AND category = :category'
      params.ExpressionAttributeValues[':category'] = category
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Notice[]
  },

  async getPinned(): Promise<Notice[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'notice',
        ':publishStatus': 'published'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Notice[]
  },

  // 모든 공지사항 조회 (상태 필터링 없음)
  async getAllNotices(): Promise<Notice[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'notice'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Notice[]) || []
  },

  // ID로 공지사항 조회
  async getById(id: string): Promise<Notice | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Notice || null
  },

  // 공지사항 수정
  async update(id: string, data: Partial<Notice>): Promise<Notice> {
    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'type') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Notice
  },

  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }
    await dynamoDb.send(new DeleteCommand(params))
  },

  // 조회수 증가
  async incrementViewCount(id: string): Promise<Notice> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: 'SET viewCount = if_not_exists(viewCount, :zero) + :inc',
      ExpressionAttributeValues: {
        ':inc': 1,
        ':zero': 0
      },
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Notice
  }
}

// 2. 교육 관리
export const educationService = {
  // 교육 생성
  async create(data: Partial<Education>, authorId: string): Promise<Education> {
    const baseFields = createBaseFields('education', data, authorId)
    const education = {
      ...baseFields,
      courseId: data.courseId || '',
      courseName: data.courseName || '',
      completionCount: data.completionCount || 0,
      startDate: data.startDate,
      endDate: data.endDate,
      instructor: data.instructor || '',
      location: data.location || '',
      imageUrl: data.imageUrl,
      publishDate: data.publishDate,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: education,
    }

    await dynamoDb.send(new PutCommand(params))
    return education as Education
  },

  // 교육 목록 조회
  async getAll(status: string = 'published'): Promise<Education[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'education',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Education[]
  },

  // 모든 교육 조회 (상태 필터링 없음)
  async getAllEducations(): Promise<Education[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'education'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Education[]) || []
  },

  // 추천 교육 조회 (deprecated - 더 이상 사용하지 않음)
  async getFeatured(): Promise<Education[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'education',
        ':status': 'published'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Education[]
  },

  // ID로 교육 조회
  async getById(id: string): Promise<Education | null> {
    try {
      const params = {
        TableName: TABLES.POSTS,
        Key: { postId: id }
      }

      const result = await dynamoDb.send(new GetCommand(params))

      if (result.Item && result.Item.type === 'education') {
        return result.Item as Education
      }

      return null
    } catch (error) {
      console.error('Education getById error:', error)
      return null
    }
  },

  // 교육 수정
  async update(id: string, data: Partial<Education>): Promise<Education> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Education not found')
    }

    const updated = {
      ...existing,
      ...data,
      postId: id, // POSTS 테이블 Primary Key 보존
      id: existing.id, // ID는 변경 불가
      type: 'education' as const,
      createdAt: existing.createdAt, // 생성일은 변경 불가
      updatedAt: new Date().toISOString()
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: updated
    }

    await dynamoDb.send(new PutCommand(params))
    return updated as Education
  },

  // 교육 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// MARK: - 조직 구성원 관리
export const memberService = {
  async create(data: Partial<Member>): Promise<Member> {
    const now = new Date().toISOString()
    const id = data.id || require('uuid').v4()
    const member = {
      postId: id,
      id,
      type: 'member' as const,
      category: data.category || '연구원',
      name: data.name || '',
      team: data.team || '',
      email: data.email,
      imageUrl: data.imageUrl || '',
      researchAreas: data.researchAreas || [], // 학생 연구원 전용 연구 분야
      createdAt: now,
      updatedAt: now,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: member,
    }

    await dynamoDb.send(new PutCommand(params))
    return member as Member
  },

  async getAll(): Promise<Member[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'member'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Member[]) || []
  },

  async getById(id: string): Promise<Member | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    if (result.Item && result.Item.type === 'member') {
      return result.Item as Member
    }
    return null
  },

  async update(id: string, data: Partial<Member>): Promise<Member> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Member not found')
    }

    const updated = {
      ...existing,
      ...data,
      postId: id,
      id: existing.id,
      type: 'member' as const,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: updated
    }

    await dynamoDb.send(new PutCommand(params))
    return updated as Member
  },

  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }
    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 3. 산업별 적용 사례 관리
export const applicationService = {
  // 사례 생성
  async create(data: Partial<Application>, authorId: string): Promise<Application> {
    const baseFields = createBaseFields('application', data, authorId)
    const application = {
      ...baseFields,
      introduction: data.introduction || '',
      keywords: data.keywords || [],
      partner: data.partner || '',
      startDate: data.startDate,
      endDate: data.endDate,
      imageUrl: data.imageUrl || '',
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: application,
    }

    await dynamoDb.send(new PutCommand(params))
    return application as Application
  },

  // 공개 게시물만 조회 (비로그인 사용자용)
  async getAll(): Promise<Application[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'application',
        ':publishStatus': 'published'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Application[]
  },

  // 로그인 사용자용 조회 (본인 draft + 공개 게시물 + 비공개 게시물은 관리자만)
  async getAllForUser(userId: string, isAdmin: boolean): Promise<Application[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'application'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    const items = result.Items as Application[]

    // 필터링: 본인 draft + 공개 게시물 + (관리자면 비공개 게시물)
    return items.filter(item => {
      // 본인이 작성한 draft
      if (item.publishStatus === 'draft' && item.authorId === userId) {
        return true
      }
      // 공개 게시물
      if (item.publishStatus === 'published') {
        return true
      }
      // 비공개 게시물은 관리자만
      if (item.publishStatus === 'private' && isAdmin) {
        return true
      }
      return false
    })
  },

  // ID로 사례 조회
  async getById(id: string): Promise<Application | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Application || null
  },

  // 사례 수정
  async update(id: string, data: Partial<Application>): Promise<Application> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Application not found')
    }

    const updated = {
      ...existing,
      ...data,
      id: existing.id, // ID는 변경 불가
      type: 'application' as const,
      authorId: existing.authorId, // 작성자는 변경 불가
      createdAt: existing.createdAt, // 생성일은 변경 불가
      updatedAt: new Date().toISOString()
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: updated
    }

    await dynamoDb.send(new PutCommand(params))
    return updated as Application
  },

  // 사례 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 4. 장비 관리
export const equipmentService = {
  // 장비 생성
  async create(data: Partial<Equipment>): Promise<Equipment> {
    try {
      const now = new Date().toISOString()
      const id = data.id || require('uuid').v4()
      const equipment = {
        postId: id, // POSTS 테이블의 Primary Key
        id,
        type: 'equipment' as const,
        name: data.name || '',
        model: data.model || '',
        manufacturer: data.manufacturer || '',
        description: data.description,
        category: normalizeEquipmentCategory(data.category) || 'PBF',
        specifications: data.specifications || {
          technology: '',
          size: '',
          layerThickness: '',
          material: ''
        },
        purchaseYear: data.purchaseYear || new Date().getFullYear(),
        status: data.status || '운영중',
        publishStatus: data.publishStatus || 'draft',
        notes: data.notes,
        imageUrl: data.imageUrl || '',
        createdAt: now,
        updatedAt: now,
      }

      console.log('Equipment to save:', JSON.stringify(equipment, null, 2))

      const params = {
        TableName: TABLES.POSTS,
        Item: equipment,
      }

      console.log('DynamoDB params:', JSON.stringify(params, null, 2))

      await dynamoDb.send(new PutCommand(params))
      console.log('Equipment saved successfully')
      return equipment as Equipment
    } catch (error) {
      console.error('Equipment create error:', error)
      throw error
    }
  },

  // 장비 목록 조회
  async getAll(): Promise<Equipment[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'equipment'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    const items = result.Items || []

    // 기존 데이터 호환성 처리
    return items.map(item => {
      const rawItem = item as any
      const equipment = { ...rawItem } as Equipment

      // postId가 없으면 id로 설정
      if (!equipment.postId && equipment.id) {
        equipment.postId = equipment.id
      }

      // 기존 데이터: status 필드가 'published' 또는 'draft'이면 publishStatus로 이동
      if (rawItem.status === 'published' || rawItem.status === 'draft') {
        equipment.publishStatus = rawItem.status
        equipment.status = '운영중' // 기본값으로 설정
      }

      // publishStatus가 없으면 기본값 설정
      if (!equipment.publishStatus) {
        equipment.publishStatus = 'published'
      }

      equipment.category = normalizeEquipmentCategory(equipment.category) || equipment.category

      return equipment
    })
  },

  // 카테고리별 장비 조회
  async getByCategory(category: string): Promise<Equipment[]> {
    const normalizedCategory = normalizeEquipmentCategory(category)

    if (normalizedCategory) {
      const allEquipment = await this.getAll()
      return allEquipment.filter(
        item => normalizeEquipmentCategory(item.category) === normalizedCategory
      )
    }

    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #category = :category',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#category': 'category'
      },
      ExpressionAttributeValues: {
        ':type': 'equipment',
        ':category': category
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    const items = result.Items || []

    // 기존 데이터 호환성 처리
    return items.map(item => {
      const rawItem = item as any
      const equipment = { ...rawItem } as Equipment

      // postId가 없으면 id로 설정
      if (!equipment.postId && equipment.id) {
        equipment.postId = equipment.id
      }

      // 기존 데이터: status 필드가 'published' 또는 'draft'이면 publishStatus로 이동
      if (rawItem.status === 'published' || rawItem.status === 'draft') {
        equipment.publishStatus = rawItem.status
        equipment.status = '운영중' // 기본값으로 설정
      }

      // publishStatus가 없으면 기본값 설정
      if (!equipment.publishStatus) {
        equipment.publishStatus = 'published'
      }

      equipment.category = normalizeEquipmentCategory(equipment.category) || equipment.category

      return equipment
    })
  },

  // ID로 장비 조회
  async getById(id: string): Promise<Equipment | null> {
    try {
      // 먼저 postId로 조회 시도
      const params = {
        TableName: TABLES.POSTS,
        Key: { postId: id }
      }

      const result = await dynamoDb.send(new GetCommand(params))

      if (result.Item) {
        const rawItem = result.Item as any
        const equipment = { ...rawItem } as Equipment

        // postId가 없으면 추가
        if (!equipment.postId && equipment.id) {
          equipment.postId = equipment.id
        }

        // 기존 데이터: status 필드가 'published' 또는 'draft'이면 publishStatus로 이동
        if (rawItem.status === 'published' || rawItem.status === 'draft') {
          equipment.publishStatus = rawItem.status
          equipment.status = '운영중' // 기본값으로 설정
        }

        // publishStatus가 없으면 기본값 설정
        if (!equipment.publishStatus) {
          equipment.publishStatus = 'published'
        }

        equipment.category = normalizeEquipmentCategory(equipment.category) || equipment.category

        return equipment
      }

      return null
    } catch (error) {
      console.error('Equipment getById error:', error)
      return null
    }
  },

  // 장비 수정
  async update(id: string, data: Partial<Equipment>): Promise<Equipment> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Equipment not found')
    }

    const updated = {
      ...existing,
      ...data,
      category: normalizeEquipmentCategory(data.category) || existing.category,
      postId: id, // POSTS 테이블 Primary Key 보존
      id: existing.id, // ID는 변경 불가
      type: 'equipment' as const,
      publishStatus: data.publishStatus || existing.publishStatus || 'draft',
      createdAt: existing.createdAt, // 생성일은 변경 불가
      updatedAt: new Date().toISOString()
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: updated
    }

    await dynamoDb.send(new PutCommand(params))
    return updated as Equipment
  },

  // 장비 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  },

  // 장비 통계 계산 (published 상태만 카운트)
  async getStatistics(): Promise<Record<string, number>> {
    const allEquipment = await this.getAll()
    // published 상태의 장비만 필터링 (draft, private 제외)
    const publishedEquipment = allEquipment.filter(
      item => item.publishStatus === 'published'
    )
    
    const stats: Record<string, number> = {
      total: publishedEquipment.length,
      'PBF': 0,
      'DED': 0,
      'PLASTIC': 0,
      '시험·분석': 0,
      '설계/해석': 0,
    }

    publishedEquipment.forEach(item => {
      const category = normalizeEquipmentCategory(item.category)
      if (category && category in stats) {
        stats[category]++
      }
    })

    return stats
  }
}

// 5. 언론보도 관리
export const pressService = {
  // 언론보도 생성
  async create(data: Partial<Press>, authorId: string): Promise<Press> {
    const baseFields = createBaseFields('press', data, authorId)
    const press = {
      ...baseFields,
      mediaName: data.mediaName || '',
      publishDate: data.publishDate || new Date().toISOString(),
      journalistName: data.journalistName,
      sourceUrl: data.sourceUrl || '',
      summary: data.summary || '',
      imageUrl: data.imageUrl,
      scheduledPublishDate: data.scheduledPublishDate,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: press,
    }

    await dynamoDb.send(new PutCommand(params))
    return press as Press
  },

  // 언론보도 목록 조회
  async getAll(publishStatus: string = 'published'): Promise<Press[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'press',
        ':publishStatus': publishStatus
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Press[]
  },

  // 언론사별 보도 조회
  async getByMedia(mediaName: string): Promise<Press[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus AND mediaName = :mediaName',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'press',
        ':publishStatus': 'published',
        ':mediaName': mediaName
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Press[]
  },

  // 모든 언론보도 조회 (상태 필터링 없음)
  async getAllPress(): Promise<Press[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'press'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Press[]) || []
  },

  // ID로 언론보도 조회
  async getById(id: string): Promise<Press | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Press || null
  },

  // 언론보도 수정
  async update(id: string, data: Partial<Press>): Promise<Press> {
    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'type') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Press
  },

  // 언론보도 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 6. 연구실 활동 관리
export const activityService = {
	// 활동 생성
	async create(data: Partial<Activity>, authorId: string): Promise<Activity> {
		const now = new Date().toISOString()
		const id = data.id || require('uuid').v4()

		const activity: Activity = {
			postId: id,
			id,
			type: 'activity',
			title: data.title!,
			content: data.content || '',
			author: data.author!,
			authorId,
			activityDate: data.activityDate!,
			location: data.location!,
			mainImageUrl: data.mainImageUrl!,
			additionalImages: data.additionalImages || [],
			publishStatus: data.publishStatus || 'published',
      createdAt: now,
      updatedAt: now,
      publishedAt: data.publishStatus === 'published' ? now : undefined,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: activity,
    }

    await dynamoDb.send(new PutCommand(params))
    return activity
  },

  // 모든 활동 조회 (상태 필터링 없음)
  async getAllActivities(): Promise<Activity[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'activity'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Activity[]) || []
  },

  // 활동 목록 조회 (게시 상태별)
  async getAll(publishStatus: string = 'published'): Promise<Activity[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'activity',
        ':publishStatus': publishStatus
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Activity[]) || []
  },

  // ID로 활동 조회
  async getById(id: string): Promise<Activity | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Activity || null
  },

  // 활동 수정
  async update(id: string, data: Partial<Activity>): Promise<Activity> {
    const current = await this.getById(id)
    if (!current) {
      throw new Error('Activity not found')
    }

    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'postId' || key === 'type') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Activity
  },

  // 활동 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 7. 연구자료 관리
export const researchService = {
  // 연구자료 생성
  async create(data: Partial<ResearchMaterial>, authorId: string): Promise<ResearchMaterial> {
    const baseFields = createBaseFields('research', data, authorId)
    const research = {
      ...baseFields,
      materialType: data.materialType || '논문',
      firstAuthor: data.firstAuthor || '',
      coAuthors: data.coAuthors || [],
      publication: data.publication || '',
      publishedDate: data.publishedDate || new Date().toISOString(),
      summary: data.summary || '',
      contents: data.contents,
      doi: data.doi,
      issn: data.issn,
      pageCount: data.pageCount,
      relatedProject: data.relatedProject,
      fundingAgency: data.fundingAgency,
      resourceLink: data.resourceLink,
      additionalNotes: data.additionalNotes,
      fileUrl: data.fileUrl,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: research,
    }

    await dynamoDb.send(new PutCommand(params))
    return research as ResearchMaterial
  },

  // 연구자료 목록 조회
  async getAll(publishStatus: string = 'published'): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'research',
        ':publishStatus': publishStatus
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as ResearchMaterial[]
  },

  // 자료 유형별 조회
  async getByType(materialType: string): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus AND materialType = :materialType',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'research',
        ':publishStatus': 'published',
        ':materialType': materialType
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as ResearchMaterial[]
  },

  // 연구 분야별 조회
  async getByField(researchField: string): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND researchField = :field',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'research',
        ':status': 'published',
        ':field': researchField
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as ResearchMaterial[]
  },

  // 모든 연구자료 조회 (상태 필터링 없음)
  async getAllResearch(): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'research'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as ResearchMaterial[]) || []
  },

  // ID로 연구자료 조회
  async getById(id: string): Promise<ResearchMaterial | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as ResearchMaterial || null
  },

  // 연구자료 수정
  async update(id: string, data: Partial<ResearchMaterial>): Promise<ResearchMaterial> {
    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'type') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as ResearchMaterial
  },

  // 연구자료 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 8. R&D 프로젝트 관리
export const projectService = {
  // 프로젝트 생성
  async create(data: Partial<Project>): Promise<Project> {
    const now = new Date().toISOString()
    const id = data.id || require('uuid').v4()
    const project = {
      postId: id,
      id,
      type: 'project',
      title: data.title || '',
      fundingAgency: data.fundingAgency || '',
      startYear: data.startYear || new Date().getFullYear(),
      endYear: data.endYear || new Date().getFullYear(),
      totalBudget: data.totalBudget || '0',
      description: data.description || '',
      achievements: data.achievements || {
        patents: 0,
        papers: 0,
        technologyTransfer: 0,
        otherAchievements: {}
      },
      coreTechnologies: data.coreTechnologies || [],
      developedMaterials: data.developedMaterials || [],
      applications: data.applications || [],
      principalOrganization: data.principalOrganization || '',
      collaboratingOrganizations: data.collaboratingOrganizations || [],
      industryPartners: data.industryPartners || [],
      partnerHospitals: data.partnerHospitals || [],
      status: data.status || '진행중',
      createdAt: now,
      updatedAt: now,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: project,
    }

    await dynamoDb.send(new PutCommand(params))
    return project as Project
  },

  // 프로젝트 목록 조회
  async getAll(): Promise<Project[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'project'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Project[]
  },

  async getById(id: string): Promise<Project | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Project || null
  },

  async update(id: string, data: Partial<Project>): Promise<Project> {
    const updateExpressions: string[] = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        key === 'id' ||
        key === 'postId' ||
        key === 'type' ||
        key === 'createdAt'
      ) {
        return
      }

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Project
  },

  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  },

  // 상태별 프로젝트 조회
  async getByStatus(status: string): Promise<Project[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND status = :status',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'project',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Project[]
  }
}

// 9. 수상 내역 관리
export const awardService = {
  // 수상 내역 생성
  async create(data: Partial<Award>, authorId: string): Promise<Award> {
    const now = new Date().toISOString()
    const id = data.id || require('uuid').v4()

    const award: Award = {
      postId: id,
      id,
      type: 'award',
      title: data.title!,
      awardDate: data.awardDate!,
      organization: data.organization!,
      recipient: data.recipient!,
      imageUrl: data.imageUrl || '',
      authorId,
      publishStatus: data.publishStatus || 'published',
      createdAt: now,
      updatedAt: now,
      publishedAt: data.publishStatus === 'published' ? now : undefined,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: award,
    }

    await dynamoDb.send(new PutCommand(params))
    return award
  },

  // 모든 수상 내역 조회 (상태 필터링 없음)
  async getAllAwards(): Promise<Award[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type',
      ExpressionAttributeNames: {
        '#type': 'type'
      },
      ExpressionAttributeValues: {
        ':type': 'award'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Award[]) || []
  },

  // 수상 내역 목록 조회 (게시 상태별)
  async getAll(publishStatus: string = 'published'): Promise<Award[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #publishStatus = :publishStatus',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#publishStatus': 'publishStatus'
      },
      ExpressionAttributeValues: {
        ':type': 'award',
        ':publishStatus': publishStatus
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return (result.Items as Award[]) || []
  },

  // ID로 수상 내역 조회
  async getById(id: string): Promise<Award | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Award || null
  },

  // 수상 내역 수정
  async update(id: string, data: Partial<Award>): Promise<Award> {
    const current = await this.getById(id)
    if (!current) {
      throw new Error('Award not found')
    }

    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'postId' || key === 'type') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Award
  },

  // 수상 내역 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}

// 통합 게시물 서비스 (기존과 호환)
export const postService = {
  // 모든 게시물 조회
  async getAll(): Promise<Post[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#status = :status',
      ExpressionAttributeNames: {
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':status': 'published'
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Post[]
  },

  // ID로 게시물 조회
  async getById(id: string): Promise<Post | null> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item as Post || null
  },

  // 타입별 게시물 조회
  async getByType(type: string, status: string = 'published'): Promise<Post[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': type,
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Post[]
  },

  // 카테고리별 게시물 조회 (기존 호환)
  async getByCategory(category: string, status: string = 'published'): Promise<Post[]> {
    // 공지사항만 카테고리 검색 지원
    const notices = await noticeService.getByCategory(category, status)
    return notices
  },

  // 게시물 생성 (자동 타입 감지)
  async create(data: any, authorId: string): Promise<Post> {
    const type = data.type || 'notice'

		switch (type) {
			case 'notice':
				return await noticeService.create(data, authorId)
			case 'education':
				return await educationService.create(data, authorId)
			case 'application':
				return await applicationService.create(data, authorId)
			case 'press':
				return await pressService.create(data, authorId)
			case 'activity':
				return await activityService.create(data, authorId)
			case 'research':
				return await researchService.create(data, authorId)
			default:
				throw new Error(`Unsupported post type: ${type}`)
		}
  },

  // 게시물 수정
  async update(id: string, data: Partial<Post>): Promise<Post> {
    const current = await this.getById(id)
    if (!current) {
      throw new Error('Post not found')
    }

    const updateExpressions = []
    const expressionAttributeNames: Record<string, string> = {}
    const expressionAttributeValues: Record<string, any> = {}

    Object.entries(data).forEach(([key, value]) => {
      if (key === 'id' || key === 'postId') return

      updateExpressions.push(`#${key} = :${key}`)
      expressionAttributeNames[`#${key}`] = key
      expressionAttributeValues[`:${key}`] = value
    })

    updateExpressions.push('#updatedAt = :updatedAt')
    expressionAttributeNames['#updatedAt'] = 'updatedAt'
    expressionAttributeValues[':updatedAt'] = new Date().toISOString()

    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: ReturnValue.ALL_NEW,
    }

    const result = await dynamoDb.send(new UpdateCommand(params))
    return result.Attributes as Post
  },

  // 게시물 삭제
  async delete(id: string): Promise<void> {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId: id }
    }

    await dynamoDb.send(new DeleteCommand(params))
  }
}
