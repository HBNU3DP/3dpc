
// 사용자 타입
export interface User {
  userId: string
  email: string
  password: string
  name: string
  role: 'admin' | 'editor' | 'viewer'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// 공통 기본 타입
export interface BaseContent {
  id: string
  title: string
  content: string
  authorId: string
  authorName?: string
  status: 'draft' | 'published' // 임시저장 , 게시
  tags: string[]
  viewCount: number
  createdAt: string
  updatedAt: string
  publishedAt?: string
  isPublic: boolean // NOTE: 공개 vs 비공개
  isPinned: boolean // NOTE: - 메인 노출 여부
  isImportant: boolean // NOTE: - 중요 개시물 여부
}

// 1. 공지사항 타입
export interface Notice extends Omit<BaseContent, 'tags'> {
  type: 'notice'
  category: "전체"| '연구활동' | '교육' | '산학협력' | '학술발표'| '장비도입' | '인력양성'
  startDate?: string
  endDate?: string
  attachments?: Array<{
    fileName: string
    fileUrl: string
    fileSize: number
    fileType: string
  }>
}

// FIXME: isFeature 삭제(메인 노출 여부 결정하는 필드)
// 2. 교육 타입
export interface Education extends Omit<BaseContent,  'authorName'  | 'isPinned' | 'isImportant' | 'status'> {
  type: 'education'
  courseId: string
  courseName: string
  completionCount: number
  startDate: string
  endDate: string
  instructor: string
  location: string
  imageUrl?: string
  publishStatus: 'open' | 'close' | 'archived' // NOTE: 공개, 비공개, 임시저장
  isFeatured: boolean // NOTE: 메인 노출 = 추천 게시물
  publishDate?: string
}

// 3. 산업별 적용 사례 타입
export interface Application extends BaseContent {
  type: 'application'
  industryField: '항공우주' | '자동차' | '의료/바이오' | '소비재' | '에너지' | '전자/반도체'
  introduction: string
  keywords: string[]
  technology: 'DED' | 'PBF' | 'FDM' | 'SLA' | '위상최적화' | '후처리'
  partner: string
  startDate: string
  endDate: string
  imageUrl: string
}

// 4. 장비 관리 타입
export interface Equipment {
  id: string
  type: 'equipment'
  name: string
  model: string
  manufacturer: string
  description?: string
  category: '금속프린터' | '폴리머프린터' | '기타'
  specifications: {
    technology: string
    size: string
    layerThickness: string
    material: string
  }
  applications: string[]
  customApplication?: string
  purchaseYear: number
  managerName: string
  managerPhone: string
  status: '운영중' | '점검중' | '보관중' | '폐기'
  notes?: string
  imageUrl: string
  createdAt: string
  updatedAt: string
}

// 5. 언론보도 타입
export interface Press extends Omit<BaseContent, 'authorId' | 'authorName'  | 'isImportant'> {
  type: 'press'
  mediaName: string // 언론사
  publishDate: string // 보도일자
  journalistName?: string // 기자명 
  sourceUrl: string // 원문 링크
  summary: string // 요약 내용
  imageUrl?: string
  featuredOnHomepage: boolean // NOTE: 상단 고정으로 사용  
  scheduledPublishDate?: string
}

// 6. 연구실 활동 타입
export interface Activity extends BaseContent {
  type: 'activity'
  author: string
  activityDate: string
  location: string
  mainImageUrl: string
  additionalImages: string[]
}

// 7. 연구자료 타입
export interface ResearchMaterial extends BaseContent {
  type: 'research'
  materialType: '논문' | '보고서' | '특허' | '기술자료'
  firstAuthor: string
  coAuthors: string[]
  publication: string
  publishedDate: string
  summary: string
  doi?: string
  issn?: string
  pageCount?: number
  researchField: string
  accessLevel: 'public' | 'internal'
  priority: 'general' | 'important'
  industries: string[]
  technologies: string[]
  relatedProject?: string
  fundingAgency?: string
  resourceLink?: string
  additionalNotes?: string
  fileUrl?: string
}

// 8. R&D 프로젝트 타입
export interface Project {
  id: string
  type: 'project'
  title: string
  fundingAgency: string
  startYear: number
  endYear: number
  totalBudget: string
  description: string
  achievements: {
    patents?: number
    papers?: number
    technologyTransfer?: number
    otherAchievements?: Record<string, any>
  }
  coreTechnologies: string[]
  developedMaterials: string[]
  applications: string[]
  principalOrganization: string
  collaboratingOrganizations: string[]
  industryPartners: string[]
  partnerHospitals: string[]
  status: '진행중' | '완료' | '중단'
  createdAt: string
  updatedAt: string
}

// 통합 게시물 타입
export type Post = Notice | Education | Application | Press | Activity | ResearchMaterial

// 설정 타입
export interface Config {
  configKey: string
  configValue: string
  description: string
  updatedAt: string
}

// API 응답 타입
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// 페이징 타입
export interface PaginationParams {
  page?: number
  limit?: number
  cursor?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  totalCount: number
  hasNextPage: boolean
  nextCursor?: string
}

// 검색 필터 타입
export interface SearchFilters {
  category?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  author?: string
  tags?: string[]
}

