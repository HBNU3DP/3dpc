import { NextRequest, NextResponse } from 'next/server'
import { pressService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Press } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 언론보도 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 언론보도를 가져온 후 권한에 따라 필터링
    const allPress = await pressService.getAllPress()

    let filteredPress: Press[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredPress = allPress.filter((press: Press) => {
        // published: 모두 볼 수 있음
        if (press.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (press.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (press.publishStatus === 'draft') {
          return press.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredPress = allPress.filter(
        (press: Press) => press.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredPress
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

    // 임시저장이 아닌 경우에만 필수 필드 검증
    if (data.publishStatus !== 'draft') {
      if (!data.title || !data.mediaName || !data.sourceUrl) {
        return NextResponse.json(
          { error: 'Title, media name, and source URL are required' },
          { status: 400 }
        )
      }

      // URL 검증
      if (data.sourceUrl) {
        try {
          new URL(data.sourceUrl)
        } catch {
          return NextResponse.json(
            { error: 'Invalid source URL format' },
            { status: 400 }
          )
        }
      }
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