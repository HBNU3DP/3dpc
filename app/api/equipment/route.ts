import { NextRequest, NextResponse } from 'next/server'
import { equipmentService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Equipment } from '@/types'

// GET: 장비 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const statistics = searchParams.get('statistics') === 'true'

    if (statistics) {
      // 통계 정보 반환
      const stats = await equipmentService.getStatistics()
      return NextResponse.json({
        success: true,
        data: stats
      })
    }

    let equipment: Equipment[]

    if (category) {
      equipment = await equipmentService.getByCategory(category)
    } else {
      equipment = await equipmentService.getAll()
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

// POST: 새 장비 등록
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
    if (!data.name || !data.model || !data.manufacturer || !data.category || !data.imageUrl) {
      return NextResponse.json(
        { error: 'Name, model, manufacturer, category, and image are required' },
        { status: 400 }
      )
    }

    // 스펙션 검증
    if (!data.specifications || !data.specifications.technology || !data.specifications.size) {
      return NextResponse.json(
        { error: 'Specifications with technology and size are required' },
        { status: 400 }
      )
    }

    // 연락처 검증
    if (data.managerPhone && !/^\\d{3}-\\d{3,4}-\\d{4}$/.test(data.managerPhone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Use XXX-XXXX-XXXX' },
        { status: 400 }
      )
    }

    // 구입 연도 검증
    const currentYear = new Date().getFullYear()
    if (data.purchaseYear && (data.purchaseYear < 1990 || data.purchaseYear > currentYear)) {
      return NextResponse.json(
        { error: `Purchase year must be between 1990 and ${currentYear}` },
        { status: 400 }
      )
    }

    const equipment = await equipmentService.create(data)

    return NextResponse.json({
      success: true,
      message: 'Equipment registered successfully',
      data: equipment
    })

  } catch (error) {
    console.error('Create equipment error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}