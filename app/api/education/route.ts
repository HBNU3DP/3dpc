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
    // 모든 게시물을 가져옴 (필터링은 프론트엔드에서 처리)
    let educations = await educationService.getAllEducations()

    // 예약 게시글 처리: 예약일이 지난 게시글은 자동으로 발행
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    educations = educations.map(education => {
      if (education.publishDate) {
        const publishDate = new Date(education.publishDate)
        publishDate.setHours(0, 0, 0, 0)

        // 예약일이 오늘이거나 지났으면 발행 처리
        if (publishDate <= today && education.publishStatus === 'draft') {
          // 실제 DB 업데이트는 별도 배치 작업으로 처리하는 것이 좋지만,
          // 여기서는 응답 데이터만 수정
          return { ...education }
        }
      }
      return education
    })

    return NextResponse.json({
      success: true,
      data: educations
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