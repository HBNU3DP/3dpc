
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
  publishStatus: 'draft' | 'published' | 'private' // 임시저장 | 공개 게시 | 비공개 게시
  tags: string[]
  viewCount: number
  createdAt: string
  updatedAt: string
  publishedAt?: string
}

// 1. 공지사항 타입
export type NoticeCategory = '전체' | '연구활동' | '교육' | '산학협력' | '학술발표' | '장비도입' | '인력양성'

export interface Notice extends Omit<BaseContent, 'tags'> {
  type: 'notice'
  category: NoticeCategory
  startDate?: string
  endDate?: string
  attachments?: Array<{
    fileName: string
    fileUrl: string
    fileSize: number
    fileType: string
  }>
}

// 2. 교육 타입
export interface Education extends Omit<BaseContent, 'authorName'> {
  type: 'education'
  courseId: string
  courseName: string
  completionCount: number
  startDate: string
  endDate: string
  instructor: string
  location: string
  imageUrl?: string
  publishDate?: string
}

// 3. 산업별 적용 사례 타입
export interface Application extends Omit<BaseContent, 'authorName' | 'viewCount'> {
  type: 'application'
  introduction: string
  keywords: string[]
  partner: string
  startDate: string
  endDate: string
  imageUrl: string
}

// 4. 장비 관리 타입
export interface Equipment {
  postId: string // POSTS 테이블 Primary Key
  id: string
  type: 'equipment'
  name: string
  model: string
  manufacturer: string
  description?: string
  category: 'PBF' | 'DED' | 'PLASTIC' | '시험·분석' | '설계/해석' | '시험평가'
  specifications: {
    technology: string
    size: string
    layerThickness: string
    material: string
  }
  purchaseYear: number
  status: '운영중' | '점검중' | '보관중' | '폐기' // 장비 운영 상태
  publishStatus: 'draft' | 'published' | 'private' // 게시 상태 (임시저장 | 공개 게시 | 비공개 게시)
  authorId: string // 작성자 ID
  notes?: string
  imageUrl: string
  createdAt: string
  updatedAt: string
}

// 5. 언론보도 타입
export interface Press extends Omit<BaseContent, 'authorName'> {
  type: 'press'
  mediaName: string // 언론사
  publishDate: string // 보도일자
  journalistName?: string // 기자명
  sourceUrl: string // 원문 링크
  summary: string // 요약 내용
  imageUrl?: string
  scheduledPublishDate?: string
}

// 6. 연구실 활동 타입
export interface Activity extends Omit<BaseContent, 'content' | 'authorName' | 'tags' | 'viewCount'> {
  postId: string // POSTS 테이블 Primary Key
  type: 'activity'
  content: string // 활동 내용
  author: string
  activityDate: string
  location: string
  mainImageUrl: string
  additionalImages: string[]
}

// 7. 연구자료 타입
export interface ResearchMaterial extends Pick<BaseContent, 'id' | 'title' | 'publishStatus' | 'authorId' | 'createdAt' | 'updatedAt' | 'publishedAt'> {
  type: 'research'
  materialType: '논문' | '보고서' | '특허' | '기술자료'
  firstAuthor: string
  coAuthors?: string[]
  publication: string
  publishedDate: string
  summary: string
  contents?: string;
  doi?: string
  issn?: string
  pageCount?: number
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
  publishStatus?: 'draft' | 'published' | 'private'
  createdAt: string
  updatedAt: string
}

// 9. 수상 내역 타입
export interface Award extends Omit<BaseContent, 'content' | 'authorName' | 'tags' | 'viewCount'> {
  postId: string // POSTS 테이블 Primary Key
  type: 'award'
  awardDate: string // 수상일자
  organization: string // 수여 기관
  recipient: string // 수상자
  imageUrl?: string // 상장/수상 이미지
}
// MARK: - 연구 분야 타입 (학생 연구원 전용)
export type ResearchAreaType = '플라스틱' | 'PBF' | 'DED' | 'SW'
export const RESEARCH_AREAS: ResearchAreaType[] = ['플라스틱', 'PBF', 'DED', 'SW']

// MARK: - 조직 구성원 타입
export interface Member {
  postId: string // POSTS 테이블 Primary Key
  id: string
  type: 'member'
  category: '교수' | '연구원' | '직원' | '학생 연구원' | '졸업자'
  name: string
  team?: string
  email?: string
  imageUrl?: string
  researchAreas?: ResearchAreaType[] // 학생 연구원 전용 연구 분야
  createdAt: string
  updatedAt: string
}

// 통합 게시물 타입
export type Post = Notice | Education | Application | Press | Activity | ResearchMaterial | Award | Member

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
