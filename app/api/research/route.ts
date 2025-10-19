import { NextRequest, NextResponse } from 'next/server'
import { searchService } from '@/lib/db-domain'
import type { SearchFilters } from '@/types'

// GET: 통합 검색
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query) {
      return NextResponse.json(
        { error: 'Search query (q) is required' },
        { status: 400 }
      )
    }

    // 검색 필터 파라미터
    const filters: SearchFilters = {
      category: searchParams.get('category') || undefined,
      status: searchParams.get('status') || 'published',
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      author: searchParams.get('author') || undefined,
      tags: searchParams.get('tags') ? searchParams.get('tags')!.split(',') : undefined
    }

    const results = await searchService.searchAll(query, filters)

    return NextResponse.json({
      success: true,
      data: {
        query,
        filters,
        results,
        total: results.length
      }
    })

  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}