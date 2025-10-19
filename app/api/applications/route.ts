import { NextRequest, NextResponse } from 'next/server'
import { applicationService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Application } from '@/types'

// GET: 산업별 적용 사례 목록 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const industry = searchParams.get('industry')
    const technology = searchParams.get('technology')

    let applications: Application[]

    if (industry) {
      applications = await applicationService.getByIndustry(industry)
    } else if (technology) {
      applications = await applicationService.getByTechnology(technology)
    } else {
      // 모든 사례 조회
      applications = await applicationService.getByIndustry('항공우주')
      applications.push(...await applicationService.getByIndustry('자동차'))
      applications.push(...await applicationService.getByIndustry('의료/바이오'))
      applications.push(...await applicationService.getByIndustry('소비재'))
      applications.push(...await applicationService.getByIndustry('에너지'))
      applications.push(...await applicationService.getByIndustry('전자/반도체'))
    }

    // 중복 제거
    const uniqueApplications = applications.filter((app, index, self) =>
      index === self.findIndex(t => t.id === app.id)
    )

    return NextResponse.json({
      success: true,
      data: uniqueApplications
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
    if (!data.title || !data.industryField || !data.partner || !data.imageUrl) {
      return NextResponse.json(
        { error: 'Title, industry field, partner, and image are required' },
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