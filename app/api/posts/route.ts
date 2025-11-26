import { NextRequest, NextResponse } from 'next/server'
import { postService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'
import type { Post } from '@/types'

// 동적 렌더링 강제 (캐싱 방지)
export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const category = searchParams.get('category')
    const status = searchParams.get('status') || 'published'

    let posts: Post[]

    if (type) {
      posts = await postService.getByType(type, status)
    } else if (category) {
      posts = await postService.getByCategory(category, status)
    } else {
      posts = await postService.getAll()
    }

    return NextResponse.json({
      success: true,
      data: posts,
      totalCount: posts.length
    })

  } catch (error) {
    console.error('Get posts error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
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

    const postData = await request.json()

    if (!postData.title || !postData.content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      )
    }
    if (postData.type === 'notice' && !postData.category) {
      return NextResponse.json(
        { error: 'Category is required for notices' },
        { status: 400 }
      )
    }

    if (postData.type === 'education' && (!postData.startDate || !postData.endDate || !postData.location)) {
      return NextResponse.json(
        { error: 'Start date, end date, and location are required for education' },
        { status: 400 }
      )
    }

    if (postData.type === 'application' && (!postData.industryField || !postData.partner)) {
      return NextResponse.json(
        { error: 'Industry field and partner are required for applications' },
        { status: 400 }
      )
    }

    if (postData.type === 'press' && (!postData.mediaName || !postData.sourceUrl || !postData.summary)) {
      return NextResponse.json(
        { error: 'Media name, source URL, and summary are required for press releases' },
        { status: 400 }
      )
    }

    if (postData.type === 'activity' && (!postData.activityDate || !postData.location || !postData.mainImageUrl)) {
      return NextResponse.json(
        { error: 'Activity date, location, and main image are required for activities' },
        { status: 400 }
      )
    }

    if (postData.type === 'research' && (!postData.materialType || !postData.firstAuthor || !postData.publication)) {
      return NextResponse.json(
        { error: 'Material type, first author, and publication are required for research materials' },
        { status: 400 }
      )
    }

    if (postData.type === 'project' && (!postData.fundingAgency || !postData.startYear || !postData.endYear)) {
      return NextResponse.json(
        { error: 'Funding agency and date range are required for projects' },
        { status: 400 }
      )
    }

    postData.status = postData.status || 'draft'
    postData.authorId = decoded.userId

    const result = await postService.create(postData, decoded.userId)

    return NextResponse.json({
      success: true,
      message: 'Post created successfully',
      data: result
    })

  } catch (error) {
    console.error('Create post error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}