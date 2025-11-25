import { NextRequest, NextResponse } from 'next/server'
import { applicationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

// GET: 특정 적용 사례 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const application = await applicationService.getById(id)

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      )
    }

    // 권한 확인
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // draft는 작성자만, 비공개는 관리자만
    if (application.publishStatus === 'draft') {
      if (!decoded || decoded.userId !== application.authorId) {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        )
      }
    } else if (application.publishStatus === 'private') {
      if (!decoded || decoded.role !== 'admin') {
        return NextResponse.json(
          { error: 'Unauthorized' },
          { status: 403 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      data: application
    })

  } catch (error) {
    console.error('Get application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT: 적용 사례 수정
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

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

    // 기존 데이터 조회
    const existing = await applicationService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      )
    }

    // 권한 확인: 작성자 또는 관리자만 수정 가능
    if (existing.authorId !== decoded.userId && decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      )
    }

    const data = await request.json()

    // 필수 필드 검증
    if (!data.title || !data.partner || !data.imageUrl) {
      return NextResponse.json(
        { error: 'Title, partner, and image are required' },
        { status: 400 }
      )
    }

    // 키워드 검증
    if (!data.keywords || !Array.isArray(data.keywords) || data.keywords.length === 0) {
      return NextResponse.json(
        { error: 'Keywords are required and must be an array' },
        { status: 400 }
      )
    }

    const updated = await applicationService.update(id, data)

    return NextResponse.json({
      success: true,
      message: 'Application updated successfully',
      data: updated
    })

  } catch (error) {
    console.error('Update application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE: 적용 사례 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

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

    // 기존 데이터 조회
    const existing = await applicationService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Application not found' },
        { status: 404 }
      )
    }

    // 권한 확인: 작성자 또는 관리자만 삭제 가능
    if (existing.authorId !== decoded.userId && decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      )
    }

    await applicationService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Application deleted successfully'
    })

  } catch (error) {
    console.error('Delete application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

