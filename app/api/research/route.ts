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

    // 공통 필수 필드 검증
    if (!body.title || !body.materialType || !body.publishedDate || !body.summary) {
      return NextResponse.json(
        { error: 'Title, materialType, publishedDate, and summary are required' },
        { status: 400 }
      )
    }

    // 자료 유형에 따른 필수 필드 검증
    if (body.materialType === '특허') {
      // 특허: 출원인(applicant) 필수
      if (!body.applicant) {
        return NextResponse.json(
          { error: 'Applicant is required for patents' },
          { status: 400 }
        )
      }
    } else {
      // 논문: 주저자(firstAuthor), 발행처(publication) 필수
      if (!body.firstAuthor || !body.publication) {
        return NextResponse.json(
          { error: 'FirstAuthor and publication are required for papers' },
          { status: 400 }
        )
      }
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