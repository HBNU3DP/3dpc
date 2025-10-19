import { NextRequest, NextResponse } from 'next/server'
import { activityService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Activity } from '@/types'

// GET: 연구실 활동 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'published'
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    let activities: Activity[]

    if (startDate && endDate) {
      activities = await activityService.getByDateRange(startDate, endDate)
    } else {
      activities = await activityService.getAll(status)
    }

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