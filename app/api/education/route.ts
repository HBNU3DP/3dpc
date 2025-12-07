import { NextRequest, NextResponse } from 'next/server'
import { educationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Education } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 교육 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 교육을 가져옴
    let allEducations = await educationService.getAllEducations()

    // 예약 게시글 처리: 예약일이 지난 게시글은 자동으로 발행
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    allEducations = allEducations.map(education => {
      if (education.publishDate) {
        const publishDate = new Date(education.publishDate)
        publishDate.setHours(0, 0, 0, 0)

        if (publishDate <= today && education.publishStatus === 'draft') {
          return { ...education }
        }
      }
      return education
    })

    // 권한에 따라 필터링
    let filteredEducations: Education[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredEducations = allEducations.filter((education: Education) => {
        // published: 모두 볼 수 있음
        if (education.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (education.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (education.publishStatus === 'draft') {
          return education.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredEducations = allEducations.filter(
        (education: Education) => education.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredEducations
    })

  } catch (error) {
    console.error('Get education error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 교육 생성
export async function POST(request: NextRequest) {
  try {
    // 토큰 검증
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization required' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const data = await request.json()

    // 필수 필드 검증
    if (!data.title || !data.startDate || !data.endDate || !data.location) {
      return NextResponse.json(
        { error: 'Title, start date, end date, and location are required' },
        { status: 400 }
      )
    }

    // 날짜 검증
    if (new Date(data.startDate) > new Date(data.endDate)) {
      return NextResponse.json(
        { error: 'Start date must be before end date' },
        { status: 400 }
      )
    }

    // 수료 인원 검증
    if (data.completionCount && data.completionCount <= 0) {
      return NextResponse.json(
        { error: 'Completion count must be positive' },
        { status: 400 }
      )
    }

    const education = await educationService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Education created successfully',
      data: education
    })

  } catch (error) {
    console.error('Create education error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}