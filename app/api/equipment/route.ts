import { NextRequest, NextResponse } from 'next/server'
import { equipmentService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Equipment } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 장비 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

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

    // 모든 장비를 가져온 후 권한에 따라 필터링
    let allEquipment: Equipment[]

    if (category) {
      allEquipment = await equipmentService.getByCategory(category)
    } else {
      allEquipment = await equipmentService.getAll()
    }

    let filteredEquipment: Equipment[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredEquipment = allEquipment.filter((equipment: Equipment) => {
        // published: 모두 볼 수 있음
        if (equipment.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (equipment.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (equipment.publishStatus === 'draft') {
          return equipment.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredEquipment = allEquipment.filter(
        (equipment: Equipment) => equipment.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredEquipment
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

    // 카테고리 검증
    const validCategories = ['PBF', 'DED', 'PLASTIC', '설계/해석', '시험평가']
    if (!validCategories.includes(data.category)) {
      return NextResponse.json(
        { error: `Invalid category. Must be one of: ${validCategories.join(', ')}` },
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

    // 연락처 검증 (010-0000-0000, 02-0000-0000 등)
    if (data.managerPhone && !/^0\d{1,2}-\d{3,4}-\d{4}$/.test(data.managerPhone)) {
      return NextResponse.json(
        { error: 'Invalid phone number format. Use 010-1234-5678 or 02-1234-5678' },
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

    console.log('Creating equipment with data:', JSON.stringify(data, null, 2))
    const equipment = await equipmentService.create(data)
    console.log('Equipment created successfully:', equipment.id)

    return NextResponse.json({
      success: true,
      message: 'Equipment registered successfully',
      data: equipment
    })

  } catch (error) {
    console.error('Create equipment error:', error)
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}