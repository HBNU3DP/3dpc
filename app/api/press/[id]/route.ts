import { NextRequest, NextResponse } from 'next/server'
import { pressService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

// GET: 특정 보도자료 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const press = await pressService.getById(id)

    if (!press) {
      return NextResponse.json(
        { error: 'Press not found' },
        { status: 404 }
      )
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

// DELETE: 보도자료 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 토큰 검증
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const decoded = verifyToken(token)

    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // 보도자료 존재 확인
    const press = await pressService.getById(id)
    if (!press) {
      return NextResponse.json(
        { error: 'Press not found' },
        { status: 404 }
      )
    }

    // 삭제 실행
    await pressService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Press deleted successfully'
    })

  } catch (error) {
    console.error('Delete press error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

