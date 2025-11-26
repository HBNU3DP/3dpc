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
    // 모든 연구자료를 가져옴 (필터링은 프론트엔드에서 처리)
    const materials = await researchService.getAllResearch()

    return NextResponse.json({
      success: true,
      data: materials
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

