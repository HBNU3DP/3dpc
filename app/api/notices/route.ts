import { NextRequest, NextResponse } from 'next/server'
import { noticeService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Notice } from '@/types'

// GET: 공지사항 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const status = searchParams.get('status') || 'published'
    const pinned = searchParams.get('pinned') === 'true'

    let notices: Notice[]

    if (pinned) {
      notices = await noticeService.getPinned()
    } else if (category) {
      notices = await noticeService.getByCategory(category, status)
    } else {
      notices = await noticeService.getByCategory(undefined, status)
    }

    return NextResponse.json({
      success: true,
      data: notices
    })

  } catch (error) {
    console.error('Get notices error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 공지사항 생성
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
    if (!data.title || !data.content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }

    // 날짜 검증
    if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
      return NextResponse.json(
        { error: 'Start date must be before end date' },
        { status: 400 }
      )
    }

    const notice = await noticeService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Notice created successfully',
      data: notice
    })

  } catch (error) {
    console.error('Create notice error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}