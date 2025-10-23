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
  Post,
  PaginationParams,
  PaginatedResponse,
  SearchFilters
} from '@/types'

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
    status: data.status || 'draft',
    tags: data.tags || [],
    viewCount: 0,
    createdAt: now,
    updatedAt: now,
    publishedAt: data.status === 'published' ? now : undefined,
    isPublic: data.isPublic ?? true,
    isPinned: data.isPinned ?? false,
    isImportant: data.isImportant ?? false,
  }
}

export const noticeService = {
  async create(data: Partial<Notice>, authorId: string): Promise<Notice> {
    const baseFields = createBaseFields('notice', data, authorId)
    const notice = {
      ...baseFields,
      category: data.category || '공지',
      startDate: data.startDate,
      endDate: data.endDate,
      attachmentUrl: data.attachmentUrl,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: notice,
    }

    await dynamoDb.send(new PutCommand(params))
    return notice as Notice
  },

  async getByCategory(category?: string, status: string = 'published'): Promise<Notice[]> {
    const params: any = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'notice',
        ':status': status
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
      FilterExpression: '#type = :type AND #status = :status AND isPinned = :isPinned',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'notice',
        ':status': 'published',
        ':isPinned': true
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Notice[]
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
      publishStatus: data.publishStatus || 'draft',
      isFeatured: data.isFeatured || false,
      featuredOnHomepage: data.featuredOnHomepage || false,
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
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'education',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Education[]
  },

  // 추천 교육 조회
  async getFeatured(): Promise<Education[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND isFeatured = :isFeatured',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'education',
        ':status': 'published',
        ':isFeatured': true
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Education[]
  }
}

// 3. 산업별 적용 사례 관리
export const applicationService = {
  // 사례 생성
  async create(data: Partial<Application>, authorId: string): Promise<Application> {
    const baseFields = createBaseFields('application', data, authorId)
    const application = {
      ...baseFields,
      industryField: data.industryField || '항공우주',
      introduction: data.introduction || '',
      keywords: data.keywords || [],
      technology: data.technology || 'DED',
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

  // 산업 분야별 사례 조회
  async getByIndustry(industry: string): Promise<Application[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND industryField = :industry',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'application',
        ':status': 'published',
        ':industry': industry
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Application[]
  },

  // 기술별 사례 조회
  async getByTechnology(technology: string): Promise<Application[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND #technology = :technology',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status',
        '#technology': 'technology'
      },
      ExpressionAttributeValues: {
        ':type': 'application',
        ':status': 'published',
        ':technology': technology
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Application[]
  },

  async getAll(status: string = 'published'): Promise<Application[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'application',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Application[]
  }
}

// 4. 장비 관리
export const equipmentService = {
  // 장비 생성
  async create(data: Partial<Equipment>): Promise<Equipment> {
    const now = new Date().toISOString()
    const equipment = {
      id: data.id || require('uuid').v4(),
      type: 'equipment',
      name: data.name || '',
      model: data.model || '',
      manufacturer: data.manufacturer || '',
      description: data.description,
      category: data.category || '금속프린터',
      specifications: data.specifications || {
        technology: '',
        size: '',
        layerThickness: '',
        material: ''
      },
      applications: data.applications || [],
      customApplication: data.customApplication,
      purchaseYear: data.purchaseYear || new Date().getFullYear(),
      managerName: data.managerName || '',
      managerPhone: data.managerPhone || '',
      status: data.status || '운영중',
      notes: data.notes,
      imageUrl: data.imageUrl || '',
      createdAt: now,
      updatedAt: now,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: equipment,
    }

    await dynamoDb.send(new PutCommand(params))
    return equipment as Equipment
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
    return result.Items as Equipment[]
  },

  // 카테고리별 장비 조회
  async getByCategory(category: string): Promise<Equipment[]> {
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
    return result.Items as Equipment[]
  },

  // 장비 통계 계산
  async getStatistics(): Promise<Record<string, number>> {
    const equipment = await this.getAll()
    const stats: Record<string, number> = {
      total: equipment.length,
      금속프린터: 0,
      폴리머프린터: 0,
      기타: 0,
    }

    equipment.forEach(item => {
      if (item.category in stats) {
        stats[item.category]++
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
      featuredOnHomepage: data.featuredOnHomepage || false,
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
  async getAll(status: string = 'published'): Promise<Press[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'press',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Press[]
  },

  // 언론사별 보도 조회
  async getByMedia(mediaName: string): Promise<Press[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND mediaName = :mediaName',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'press',
        ':status': 'published',
        ':mediaName': mediaName
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Press[]
  }
}

// 6. 연구실 활동 관리
export const activityService = {
  // 활동 생성
  async create(data: Partial<Activity>, authorId: string): Promise<Activity> {
    const baseFields = createBaseFields('activity', data, authorId)
    const activity = {
      ...baseFields,
      author: data.author || '',
      activityDate: data.activityDate || new Date().toISOString(),
      location: data.location || '',
      relatedTechnologies: data.relatedTechnologies || [],
      mainImageUrl: data.mainImageUrl || '',
      additionalImages: data.additionalImages || [],
      allowComments: data.allowComments ?? true,
      featuredOnHomepage: data.featuredOnHomepage || false,
    }

    const params = {
      TableName: TABLES.POSTS,
      Item: activity,
    }

    await dynamoDb.send(new PutCommand(params))
    return activity as Activity
  },

  // 활동 목록 조회
  async getAll(status: string = 'published'): Promise<Activity[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'activity',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Activity[]
  },

  // 활동 날짜별 조회
  async getByDateRange(startDate: string, endDate: string): Promise<Activity[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND activityDate BETWEEN :start AND :end',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'activity',
        ':status': 'published',
        ':start': startDate,
        ':end': endDate
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as Activity[]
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
      doi: data.doi,
      issn: data.issn,
      pageCount: data.pageCount,
      researchField: data.researchField || '',
      accessLevel: data.accessLevel || 'public',
      priority: data.priority || 'general',
      industries: data.industries || [],
      technologies: data.technologies || [],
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
  async getAll(status: string = 'published'): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'research',
        ':status': status
      }
    }

    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items as ResearchMaterial[]
  },

  // 자료 유형별 조회
  async getByType(materialType: string): Promise<ResearchMaterial[]> {
    const params = {
      TableName: TABLES.POSTS,
      FilterExpression: '#type = :type AND #status = :status AND materialType = :materialType',
      ExpressionAttributeNames: {
        '#type': 'type',
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':type': 'research',
        ':status': 'published',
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
  }
}

// 8. R&D 프로젝트 관리
export const projectService = {
  // 프로젝트 생성
  async create(data: Partial<Project>): Promise<Project> {
    const now = new Date().toISOString()
    const project = {
      id: data.id || require('uuid').v4(),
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

// 통합 검색 서비스
export const searchService = {
  // 전체 콘텐츠 검색
  async searchAll(query: string, filters: SearchFilters = {}): Promise<Post[]> {
    const searchTerms = query.toLowerCase().split(' ')
    const allResults: Post[] = []

    // 각 도메인별로 검색
    const services = [
      noticeService, educationService, applicationService,
      pressService, activityService, researchService
    ]

    for (const service of services) {
      try {
        let items: Post[] = []

        if (service === noticeService) {
          items = await service.getByCategory(filters.category)
        } else if (service === educationService) {
          items = await service.getAll(filters.status)
        } else if (service === applicationService) {
          items = filters.category
            ? await applicationService.getByIndustry(filters.category)
            : await applicationService.getAll()
        } else if (service === pressService) {
          items = await pressService.getAll(filters.status)
        } else if (service === activityService) {
          items = await activityService.getAll(filters.status)
        } else if (service === researchService) {
          items = await researchService.getAll(filters.status)
        }

        // 검색어 필터링
        const filtered = items.filter(item => {
          return searchTerms.every(term =>
            item.title.toLowerCase().includes(term) ||
            item.content.toLowerCase().includes(term) ||
            item.tags.some(tag => tag.toLowerCase().includes(term))
          )
        })

        allResults.push(...filtered)
      } catch (error) {
        console.error('Search error:', error)
      }
    }

    // 중복 제거 및 정렬
    const uniqueResults = allResults.filter((item, index, self) =>
      index === self.findIndex(t => t.id === item.id)
    )

    return uniqueResults.sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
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
    // 여러 도메인에서 카테고리 검색
    const notices = await noticeService.getByCategory(category, status)
    const applications = await applicationService.getByIndustry(category)

    return [...notices, ...applications]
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