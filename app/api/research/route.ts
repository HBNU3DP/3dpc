import { NextRequest, NextResponse } from 'next/server'
import { researchService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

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

// POST: 연구자료 생성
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

    const body = await request.json()

    // 필수 필드 검증
    if (!body.title || !body.materialType || !body.firstAuthor || !body.publishedDate || !body.publication || !body.summary) {
      return NextResponse.json(
        { error: 'Title, materialType, firstAuthor, publishedDate, publication, and summary are required' },
        { status: 400 }
      )
    }

    // 연구자료 생성
    const research = await researchService.create({
      title: body.title,
      materialType: body.materialType,
      firstAuthor: body.firstAuthor,
      coAuthors: body.coAuthors || [],
      publishedDate: body.publishedDate,
      publication: body.publication,
      summary: body.summary,
      contents: body.contents,
      doi: body.doi,
      issn: body.issn,
      pageCount: body.pageCount,
      fileUrl: body.fileUrl,
      publishStatus: body.publishStatus || 'published',
      relatedProject: body.relatedProject,
      fundingAgency: body.fundingAgency,
      resourceLink: body.resourceLink,
      additionalNotes: body.additionalNotes
    }, decoded.userId)

    return NextResponse.json({
      success: true,
      data: research
    }, { status: 201 })

  } catch (error) {
    console.error('Create research error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}