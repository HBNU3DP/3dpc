import { NextRequest, NextResponse } from 'next/server'
import { equipmentService } from '@/lib/db-domain'
import { verifyToken, getTokenFromRequest } from '@/lib/auth-middleware'
import {
  EQUIPMENT_CATEGORY_ERROR_MESSAGE,
  isValidEquipmentCategory,
  normalizeEquipmentCategory
} from '@/shared/lib/equipment-category'

// GET: 특정 장비 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const equipment = await equipmentService.getById(id)

    if (!equipment) {
      return NextResponse.json(
        { error: 'Equipment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: equipment
    })

  } catch (error) {
    console.error('Get equipment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT: 장비 수정
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 토큰 검증
    const token = getTokenFromRequest(request)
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
    const existing = await equipmentService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Equipment not found' },
        { status: 404 }
      )
    }

    const data = await request.json()

    // 필수 필드 검증
    if (!data.name || !data.model || !data.manufacturer || !data.category || !data.imageUrl) {
      return NextResponse.json(
        { error: 'Name, model, manufacturer, category, and image are required' },
        { status: 400 }
      )
    }

    // 카테고리 검증
    if (!isValidEquipmentCategory(data.category)) {
      return NextResponse.json(
        { error: EQUIPMENT_CATEGORY_ERROR_MESSAGE },
        { status: 400 }
      )
    }
    data.category = normalizeEquipmentCategory(data.category)

    const updated = await equipmentService.update(id, data)

    return NextResponse.json({
      success: true,
      message: 'Equipment updated successfully',
      data: updated
    })

  } catch (error) {
    console.error('Update equipment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE: 장비 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // 토큰 검증
    const token = getTokenFromRequest(request)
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
    const existing = await equipmentService.getById(id)
    if (!existing) {
      return NextResponse.json(
        { error: 'Equipment not found' },
        { status: 404 }
      )
    }

    await equipmentService.delete(id)

    return NextResponse.json({
      success: true,
      message: 'Equipment deleted successfully'
    })

  } catch (error) {
    console.error('Delete equipment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
