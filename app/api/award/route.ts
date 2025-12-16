import { NextRequest, NextResponse } from 'next/server'
import { awardService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Award } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 수상 내역 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 수상 내역을 가져온 후 권한에 따라 필터링
    const allAwards = await awardService.getAllAwards()

    let filteredAwards: Award[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredAwards = allAwards.filter((award: Award) => {
        // published: 모두 볼 수 있음
        if (award.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (award.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (award.publishStatus === 'draft') {
          return award.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredAwards = allAwards.filter(
        (award: Award) => award.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredAwards
    })
  } catch (error) {
    console.error('Get awards error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 수상 내역 등록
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
    if (!data.title || !data.awardDate || !data.organization || !data.recipient) {
      return NextResponse.json(
        { error: 'Title, awardDate, organization, and recipient are required' },
        { status: 400 }
      )
    }

    console.log('Creating award with data:', JSON.stringify(data, null, 2))
    const award = await awardService.create(data, decoded.userId)
    console.log('Award created successfully:', award.id)

    return NextResponse.json({
      success: true,
      message: 'Award registered successfully',
      data: award
    })

  } catch (error) {
    console.error('Create award error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
