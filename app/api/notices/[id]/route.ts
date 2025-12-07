import { NextRequest, NextResponse } from 'next/server'
import { noticeService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Notice } from '@/types'

// GET: 특정 공지사항 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // ID로 공지사항 조회
    const notice = await noticeService.getById(id)

    if (!notice) {
      return NextResponse.json(
        { error: 'Notice not found' },
        { status: 404 }
      )
    }

    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 권한 기반 접근 제어
    if (notice.publishStatus === 'private') {
      // private: 로그인한 사용자만 볼 수 있음
      if (!decoded) {
        return NextResponse.json(
          { error: 'Authentication required to view this notice' },
          { status: 401 }
        )
      }
    } else if (notice.publishStatus === 'draft') {
      // draft: 작성자 본인만 볼 수 있음
      if (!decoded || notice.authorId !== decoded.userId) {
        return NextResponse.json(
          { error: 'You do not have permission to view this notice' },
          { status: 403 }
        )
      }
    }
    // published: 누구나 볼 수 있음

    // 조회수 증가 (DB에 저장)
    const updatedNotice = await noticeService.incrementViewCount(id)

    return NextResponse.json({
      success: true,
      data: updatedNotice
    })

  } catch (error) {
    console.error('Get notice error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT: 공지사항 수정
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // 날짜 검증
    if (data.startDate && data.endDate && new Date(data.startDate) > new Date(data.endDate)) {
      return NextResponse.json(
        { error: 'Start date must be before end date' },
        { status: 400 }
      )
    }

    const { id } = await params
    const notice = await noticeService.update(id, data)

    return NextResponse.json({
      success: true,
      message: 'Notice updated successfully',
      data: notice
    })

  } catch (error) {
    console.error('Update notice error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE: 공지사항 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // 관리자 권한 확인
    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const { id } = await params
    await noticeService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Notice deleted successfully'
    })

  } catch (error) {
    console.error('Delete notice error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}