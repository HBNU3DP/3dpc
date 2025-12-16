import { NextRequest, NextResponse } from 'next/server'
import { awardService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

// GET: 수상 내역 상세 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const award = await awardService.getById(id)
    
    if (!award) {
      return NextResponse.json(
        { error: 'Award not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: award
    })
  } catch (error) {
    console.error('Get award detail error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT: 수상 내역 수정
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

    const data = await request.json()

    const award = await awardService.update(id, data)

    return NextResponse.json({
      success: true,
      message: 'Award updated successfully',
      data: award
    })

  } catch (error) {
    console.error('Update award error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE: 수상 내역 삭제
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

    await awardService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Award deleted successfully'
    })

  } catch (error) {
    console.error('Delete award error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
