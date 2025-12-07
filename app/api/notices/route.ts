import { NextRequest, NextResponse } from 'next/server'
import { noticeService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Notice } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 공지사항 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 공지사항을 가져온 후 권한에 따라 필터링
    const allNotices = await noticeService.getAllNotices()

    let filteredNotices: Notice[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredNotices = allNotices.filter((notice: Notice) => {
        // published: 모두 볼 수 있음
        if (notice.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (notice.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (notice.publishStatus === 'draft') {
          return notice.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만 + 게시 기간 필터링
      const now = new Date()
      now.setHours(0, 0, 0, 0)

      filteredNotices = allNotices.filter((notice: Notice) => {
        // published 상태만 허용
        if (notice.publishStatus !== 'published') {
          return false
        }

        // 게시 기간이 설정된 경우 날짜 체크
        if (notice.startDate && notice.endDate) {
          const startDate = new Date(notice.startDate)
          const endDate = new Date(notice.endDate)
          startDate.setHours(0, 0, 0, 0)
          endDate.setHours(23, 59, 59, 999)

          // 현재 날짜가 게시 기간 범위 밖이면 제외
          if (now < startDate || now > endDate) {
            return false
          }
        }

        return true
      })
    }

    return NextResponse.json({
      success: true,
      data: filteredNotices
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