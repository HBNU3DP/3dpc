import { NextRequest, NextResponse } from 'next/server'
import { applicationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Application } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 산업별 적용 사례 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    let applications: Application[]

    if (decoded) {
      // 인증된 사용자: 본인 draft + 공개 게시물 + (관리자면 비공개 게시물)
      const isAdmin = decoded.role === 'admin'
      applications = await applicationService.getAllForUser(decoded.userId, isAdmin)
    } else {
      // 비인증 사용자: 공개 게시물만 조회
      applications = await applicationService.getAll()
    }

    return NextResponse.json({
      success: true,
      data: applications
    })

  } catch (error) {
    console.error('Get applications error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 적용 사례 생성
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

    const application = await applicationService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Application case created successfully',
      data: application
    })

  } catch (error) {
    console.error('Create application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}