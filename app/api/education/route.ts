import { NextRequest, NextResponse } from 'next/server'
import { educationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Education } from '@/types'

// GET: 교육 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'published'
    const featured = searchParams.get('featured') === 'true'

    let educations: Education[]

    if (featured) {
      educations = await educationService.getFeatured()
    } else {
      educations = await educationService.getAll(status)
    }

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