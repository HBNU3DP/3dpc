import { NextRequest, NextResponse } from 'next/server'
import { pressService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Press } from '@/types'

// GET: 언론보도 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const media = searchParams.get('media')
    const status = searchParams.get('status') || 'published'

    let press: Press[]

    if (media) {
      press = await pressService.getByMedia(media)
    } else {
      press = await pressService.getAll(status)
    }

    return NextResponse.json({
      success: true,
      data: press
    })

  } catch (error) {
    console.error('Get press error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 언론보도 생성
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
    if (!data.title || !data.mediaName || !data.sourceUrl || !data.summary) {
      return NextResponse.json(
        { error: 'Title, media name, source URL, and summary are required' },
        { status: 400 }
      )
    }

    // URL 검증
    try {
      new URL(data.sourceUrl)
    } catch {
      return NextResponse.json(
        { error: 'Invalid source URL format' },
        { status: 400 }
      )
    }

    // 발행일 검증
    if (data.publishDate) {
      const publishDate = new Date(data.publishDate)
      const now = new Date()

      // 미래 날짜는 예약 발행
      if (publishDate > now) {
        data.scheduledPublishDate = data.publishDate
      }
    }

    // 요약 길이 검증
    if (data.summary.length > 500) {
      return NextResponse.json(
        { error: 'Summary must be 500 characters or less' },
        { status: 400 }
      )
    }

    const press = await pressService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Press release created successfully',
      data: press
    })

  } catch (error) {
    console.error('Create press error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}