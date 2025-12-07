import { NextRequest, NextResponse } from 'next/server'
import { activityService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Activity } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 연구실 활동 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 토큰 확인 (선택적)
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')
    const decoded = token ? verifyToken(token) : null

    // 모든 활동을 가져온 후 권한에 따라 필터링
    const allActivities = await activityService.getAllActivities()

    let filteredActivities: Activity[]

    if (decoded) {
      // 인증된 사용자
      const userId = decoded.userId

      filteredActivities = allActivities.filter((activity: Activity) => {
        // published: 모두 볼 수 있음
        if (activity.publishStatus === 'published') {
          return true
        }
        // private: 로그인한 사용자만
        if (activity.publishStatus === 'private') {
          return true
        }
        // draft: 작성자 본인만
        if (activity.publishStatus === 'draft') {
          return activity.authorId === userId
        }
        return false
      })
    } else {
      // 비인증 사용자: published만
      filteredActivities = allActivities.filter(
        (activity: Activity) => activity.publishStatus === 'published'
      )
    }

    return NextResponse.json({
      success: true,
      data: filteredActivities
    })

  } catch (error) {
    console.error('Get activities error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 연구실 활동 생성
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
    if (!data.title || !data.activityDate || !data.location || !data.mainImageUrl) {
      return NextResponse.json(
        { error: 'Title, activity date, location, and main image are required' },
        { status: 400 }
      )
    }

    // 활동 날짜 검증
    if (data.activityDate) {
      const activityDate = new Date(data.activityDate)
      const now = new Date()

      if (activityDate > now) {
        return NextResponse.json(
          { error: 'Activity date cannot be in the future' },
          { status: 400 }
        )
      }
    }

    // 추가 이미지 개수 검증
    if (data.additionalImages && Array.isArray(data.additionalImages) && data.additionalImages.length > 5) {
      return NextResponse.json(
        { error: 'Maximum 5 additional images allowed' },
        { status: 400 }
      )
    }

    // 관련 기술 개수 검증
    if (data.relatedTechnologies && Array.isArray(data.relatedTechnologies) && data.relatedTechnologies.length > 20) {
      return NextResponse.json(
        { error: 'Maximum 20 related technologies allowed' },
        { status: 400 }
      )
    }

		const activity = await activityService.create(data, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Activity created successfully',
      data: activity
    })

  } catch (error) {
    console.error('Create activity error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
