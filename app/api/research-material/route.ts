import { NextRequest, NextResponse } from 'next/server'
import { researchService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { ResearchMaterial } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 연구자료 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 연구자료를 가져옴
    const allMaterials = await researchService.getAllResearch()

    let filteredMaterials: ResearchMaterial[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredMaterials = allMaterials.filter((material: ResearchMaterial) => {
        // published: 모두 볼 수 있음
        if (material.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (material.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (material.publishStatus === 'draft') {
          return material.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredMaterials = allMaterials.filter(
        (material: ResearchMaterial) => material.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredMaterials
    })

  } catch (error) {
    console.error('Get research materials error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 연구자료 생성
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
    if (!data.title || !data.firstAuthor || !data.publication) {
      return NextResponse.json(
        { error: 'Title, firstAuthor, and publication are required' },
        { status: 400 }
      )
    }

    const material = await researchService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Research material created successfully',
      data: material
    })

  } catch (error) {
    console.error('Create research material error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

