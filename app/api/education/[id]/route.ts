import { NextRequest, NextResponse } from 'next/server'
import { educationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

// GET: 특정 교육 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const education = await educationService.getById(id)

    if (!education) {
      return NextResponse.json(
        { error: 'Education not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: education
    })

  } catch (error) {
    console.error('Get education error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT: 교육 수정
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

    // 관리자만 수정 가능
    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      )
    }

    // 기존 데이터 조회
    const existing = await educationService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Education not found' },
        { status: 404 }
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

    const updated = await educationService.update(id, data)

    return NextResponse.json({
      success: true,
      message: 'Education updated successfully',
      data: updated
    })

  } catch (error) {
    console.error('Update education error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE: 교육 삭제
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

    // 관리자만 삭제 가능
    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      )
    }

    // 기존 데이터 조회
    const existing = await educationService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Education not found' },
        { status: 404 }
      )
    }

    await educationService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Education deleted successfully'
    })

  } catch (error) {
    console.error('Delete education error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

