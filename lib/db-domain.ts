import { v4 as uuidv4 } from 'uuid'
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
} from '@/types'
import { normalizeEquipmentCategory } from '@/shared/lib/equipment-category'
import {
  getPostById,
  listPosts,
  putPost,
  mergePost,
  deletePost,
  incrementViewCount,
} from './db-store'

// Posts 단일 테이블(type 판별자) 위의 도메인 서비스. 저장소는 Supabase posts 테이블(data jsonb).

function createBaseFields(
  type: string,
  data: any,
  authorId: string
) {
  const now = new Date().toISOString()
  const id = data.id || uuidv4()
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

// type 까지 일치하는 항목만 반환 (education/member 의 기존 getById 동작)
async function getTypedById<T>(id: string, type: string): Promise<T | null> {
  const item = await getPostById<any>(id)
  return item && item.type === type ? (item as T) : null
}

// Put 방식 update 공통: 기존 항목 + data 를 병합하고 보존 필드를 덮어쓴 뒤 전체 저장
async function putMerged<T>(existing: any, data: any, overrides: Record<string, any>): Promise<T> {
  return (await putPost({
    ...existing,
    ...data,
    ...overrides,
    updatedAt: new Date().toISOString(),
  })) as T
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

    await putPost(notice)
    return notice as Notice
  },

  async getByCategory(category?: string, publishStatus: string = 'published'): Promise<Notice[]> {
    return listPosts<Notice>({
      type: 'notice',
      publishStatus,
      fields: category ? { category } : undefined,
    })
  },

  async getPinned(): Promise<Notice[]> {
    return listPosts<Notice>({ type: 'notice', publishStatus: 'published' })
  },

  // 모든 공지사항 조회 (상태 필터링 없음)
  async getAllNotices(): Promise<Notice[]> {
    return listPosts<Notice>({ type: 'notice' })
  },

  // ID로 공지사항 조회
  async getById(id: string): Promise<Notice | null> {
    return getPostById<Notice>(id)
  },

  // 공지사항 수정
  async update(id: string, data: Partial<Notice>): Promise<Notice> {
    return mergePost<Notice>(id, data, { exclude: ['id', 'type'], label: 'Notice' })
  },

  async delete(id: string): Promise<void> {
    await deletePost(id)
  },

  // 조회수 증가
  async incrementViewCount(id: string): Promise<Notice> {
    return incrementViewCount<Notice>(id)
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

    await putPost(education)
    return education as Education
  },

  // 교육 목록 조회
  async getAll(status: string = 'published'): Promise<Education[]> {
    return listPosts<Education>({ type: 'education', publishStatus: status })
  },

  // 모든 교육 조회 (상태 필터링 없음)
  async getAllEducations(): Promise<Education[]> {
    return listPosts<Education>({ type: 'education' })
  },

  // 추천 교육 조회 (deprecated - 더 이상 사용하지 않음)
  async getFeatured(): Promise<Education[]> {
    return listPosts<Education>({ type: 'education', publishStatus: 'published' })
  },

  // ID로 교육 조회
  async getById(id: string): Promise<Education | null> {
    return getTypedById<Education>(id, 'education')
  },

  // 교육 수정
  async update(id: string, data: Partial<Education>): Promise<Education> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Education not found')
    }

    return putMerged<Education>(existing, data, {
      postId: id, // POSTS 테이블 Primary Key 보존
      id: existing.id, // ID는 변경 불가
      type: 'education',
      createdAt: existing.createdAt, // 생성일은 변경 불가
    })
  },

  // 교육 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}

// MARK: - 조직 구성원 관리
export const memberService = {
  async create(data: Partial<Member>): Promise<Member> {
    const now = new Date().toISOString()
    const id = data.id || uuidv4()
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

    await putPost(member)
    return member as Member
  },

  async getAll(): Promise<Member[]> {
    return listPosts<Member>({ type: 'member' })
  },

  async getById(id: string): Promise<Member | null> {
    return getTypedById<Member>(id, 'member')
  },

  async update(id: string, data: Partial<Member>): Promise<Member> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Member not found')
    }

    return putMerged<Member>(existing, data, {
      postId: id,
      id: existing.id,
      type: 'member',
      createdAt: existing.createdAt,
    })
  },

  async delete(id: string): Promise<void> {
    await deletePost(id)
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

    await putPost(application)
    return application as Application
  },

  // 공개 게시물만 조회 (비로그인 사용자용)
  async getAll(): Promise<Application[]> {
    return listPosts<Application>({ type: 'application', publishStatus: 'published' })
  },

  // 로그인 사용자용 조회 (본인 draft + 공개 게시물 + 비공개 게시물은 관리자만)
  async getAllForUser(userId: string, isAdmin: boolean): Promise<Application[]> {
    const items = await listPosts<Application>({ type: 'application' })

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
    return getPostById<Application>(id)
  },

  // 사례 수정
  async update(id: string, data: Partial<Application>): Promise<Application> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Application not found')
    }

    return putMerged<Application>(existing, data, {
      id: existing.id, // ID는 변경 불가
      type: 'application',
      authorId: existing.authorId, // 작성자는 변경 불가
      createdAt: existing.createdAt, // 생성일은 변경 불가
    })
  },

  // 사례 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}

// 기존 데이터 호환성 처리
function normalizeEquipment(rawItem: any): Equipment {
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
}

// 4. 장비 관리
export const equipmentService = {
  // 장비 생성
  async create(data: Partial<Equipment>): Promise<Equipment> {
    const now = new Date().toISOString()
    const id = data.id || uuidv4()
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

    await putPost(equipment)
    return equipment as Equipment
  },

  // 장비 목록 조회
  async getAll(): Promise<Equipment[]> {
    const items = await listPosts<any>({ type: 'equipment' })
    return items.map(normalizeEquipment)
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

    const items = await listPosts<any>({ type: 'equipment', fields: { category } })
    return items.map(normalizeEquipment)
  },

  // ID로 장비 조회
  async getById(id: string): Promise<Equipment | null> {
    const item = await getPostById<any>(id)
    return item ? normalizeEquipment(item) : null
  },

  // 장비 수정
  async update(id: string, data: Partial<Equipment>): Promise<Equipment> {
    const existing = await this.getById(id)
    if (!existing) {
      throw new Error('Equipment not found')
    }

    return putMerged<Equipment>(existing, data, {
      category: normalizeEquipmentCategory(data.category) || existing.category,
      postId: id, // POSTS 테이블 Primary Key 보존
      id: existing.id, // ID는 변경 불가
      type: 'equipment',
      publishStatus: data.publishStatus || existing.publishStatus || 'draft',
      createdAt: existing.createdAt, // 생성일은 변경 불가
    })
  },

  // 장비 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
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

    await putPost(press)
    return press as Press
  },

  // 언론보도 목록 조회
  async getAll(publishStatus: string = 'published'): Promise<Press[]> {
    return listPosts<Press>({ type: 'press', publishStatus })
  },

  // 언론사별 보도 조회
  async getByMedia(mediaName: string): Promise<Press[]> {
    return listPosts<Press>({ type: 'press', publishStatus: 'published', fields: { mediaName } })
  },

  // 모든 언론보도 조회 (상태 필터링 없음)
  async getAllPress(): Promise<Press[]> {
    return listPosts<Press>({ type: 'press' })
  },

  // ID로 언론보도 조회
  async getById(id: string): Promise<Press | null> {
    return getPostById<Press>(id)
  },

  // 언론보도 수정
  async update(id: string, data: Partial<Press>): Promise<Press> {
    return mergePost<Press>(id, data, { exclude: ['id', 'type'], label: 'Press' })
  },

  // 언론보도 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}

// 6. 연구실 활동 관리
export const activityService = {
  // 활동 생성
  async create(data: Partial<Activity>, authorId: string): Promise<Activity> {
    const now = new Date().toISOString()
    const id = data.id || uuidv4()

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

    await putPost(activity)
    return activity
  },

  // 모든 활동 조회 (상태 필터링 없음)
  async getAllActivities(): Promise<Activity[]> {
    return listPosts<Activity>({ type: 'activity' })
  },

  // 활동 목록 조회 (게시 상태별)
  async getAll(publishStatus: string = 'published'): Promise<Activity[]> {
    return listPosts<Activity>({ type: 'activity', publishStatus })
  },

  // ID로 활동 조회
  async getById(id: string): Promise<Activity | null> {
    return getPostById<Activity>(id)
  },

  // 활동 수정
  async update(id: string, data: Partial<Activity>): Promise<Activity> {
    return mergePost<Activity>(id, data, { exclude: ['id', 'type'], label: 'Activity' })
  },

  // 활동 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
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

    await putPost(research)
    return research as ResearchMaterial
  },

  // 연구자료 목록 조회
  async getAll(publishStatus: string = 'published'): Promise<ResearchMaterial[]> {
    return listPosts<ResearchMaterial>({ type: 'research', publishStatus })
  },

  // 자료 유형별 조회
  async getByType(materialType: string): Promise<ResearchMaterial[]> {
    return listPosts<ResearchMaterial>({
      type: 'research',
      publishStatus: 'published',
      fields: { materialType },
    })
  },

  // 연구 분야별 조회 (기존 조건 그대로: data.status = 'published')
  async getByField(researchField: string): Promise<ResearchMaterial[]> {
    return listPosts<ResearchMaterial>({
      type: 'research',
      fields: { status: 'published', researchField },
    })
  },

  // 모든 연구자료 조회 (상태 필터링 없음)
  async getAllResearch(): Promise<ResearchMaterial[]> {
    return listPosts<ResearchMaterial>({ type: 'research' })
  },

  // ID로 연구자료 조회
  async getById(id: string): Promise<ResearchMaterial | null> {
    return getPostById<ResearchMaterial>(id)
  },

  // 연구자료 수정
  async update(id: string, data: Partial<ResearchMaterial>): Promise<ResearchMaterial> {
    return mergePost<ResearchMaterial>(id, data, { exclude: ['id', 'type'], label: 'Research' })
  },

  // 연구자료 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}

// 8. R&D 프로젝트 관리
export const projectService = {
  // 프로젝트 생성
  async create(data: Partial<Project>): Promise<Project> {
    const now = new Date().toISOString()
    const id = data.id || uuidv4()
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

    await putPost(project)
    return project as Project
  },

  // 프로젝트 목록 조회
  async getAll(): Promise<Project[]> {
    return listPosts<Project>({ type: 'project' })
  },

  async getById(id: string): Promise<Project | null> {
    return getPostById<Project>(id)
  },

  async update(id: string, data: Partial<Project>): Promise<Project> {
    return mergePost<Project>(id, data, {
      exclude: ['id', 'type', 'createdAt'],
      label: 'Project',
      skipNullish: true,
    })
  },

  async delete(id: string): Promise<void> {
    await deletePost(id)
  },

  // 상태별 프로젝트 조회
  async getByStatus(status: string): Promise<Project[]> {
    return listPosts<Project>({ type: 'project', fields: { status } })
  }
}

// 9. 수상 내역 관리
export const awardService = {
  // 수상 내역 생성
  async create(data: Partial<Award>, authorId: string): Promise<Award> {
    const now = new Date().toISOString()
    const id = data.id || uuidv4()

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

    await putPost(award)
    return award
  },

  // 모든 수상 내역 조회 (상태 필터링 없음)
  async getAllAwards(): Promise<Award[]> {
    return listPosts<Award>({ type: 'award' })
  },

  // 수상 내역 목록 조회 (게시 상태별)
  async getAll(publishStatus: string = 'published'): Promise<Award[]> {
    return listPosts<Award>({ type: 'award', publishStatus })
  },

  // ID로 수상 내역 조회
  async getById(id: string): Promise<Award | null> {
    return getPostById<Award>(id)
  },

  // 수상 내역 수정
  async update(id: string, data: Partial<Award>): Promise<Award> {
    return mergePost<Award>(id, data, { exclude: ['id', 'type'], label: 'Award' })
  },

  // 수상 내역 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}

// 통합 게시물 서비스 (기존과 호환)
export const postService = {
  // 모든 게시물 조회 (기존 조건 그대로: data.status = 'published')
  async getAll(): Promise<Post[]> {
    return listPosts<Post>({ fields: { status: 'published' } })
  },

  // ID로 게시물 조회
  async getById(id: string): Promise<Post | null> {
    return getPostById<Post>(id)
  },

  // 타입별 게시물 조회
  async getByType(type: string, status: string = 'published'): Promise<Post[]> {
    return listPosts<Post>({ type, fields: { status } })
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
    return mergePost<Post>(id, data, { exclude: ['id'], label: 'Post' })
  },

  // 게시물 삭제
  async delete(id: string): Promise<void> {
    await deletePost(id)
  }
}
