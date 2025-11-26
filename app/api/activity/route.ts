import { NextRequest, NextResponse } from 'next/server'
import { activityService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Activity } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

// GET: 활동 목록 조회
export async function GET(request: NextRequest) {
  try {
    // 모든 활동을 가져옴 (필터링은 프론트엔드에서 처리)
    const activities = await activityService.getAllActivities()

    return NextResponse.json({
      success: true,
      data: activities
    })
  } catch (error) {
    console.error('Get activities error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST: 새 활동 등록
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
    if (!data.title || !data.author || !data.activityDate || !data.location || !data.mainImageUrl) {
      return NextResponse.json(
        { error: 'Title, author, activityDate, location, and mainImageUrl are required' },
        { status: 400 }
      )
    }

    console.log('Creating activity with data:', JSON.stringify(data, null, 2))
		const activity = await activityService.create(data, decoded.userId)
    console.log('Activity created successfully:', activity.id)

    return NextResponse.json({
      success: true,
      message: 'Activity registered successfully',
      data: activity
    })

  } catch (error) {
    console.error('Create activity error:', error)
    console.error('Error details:', error instanceof Error ? error.message : 'Unknown error')
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack')
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
