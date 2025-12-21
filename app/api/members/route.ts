import { NextRequest, NextResponse } from 'next/server'
import { memberService } from '@/lib/db-domain'
import { verifyToken } from '@/lib/auth-middleware'

export async function GET(request: NextRequest) {
  try {
    const members = await memberService.getAll()
    return NextResponse.json(members)
  } catch (error) {
    console.error('Members GET error:', error)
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

    const body = await request.json()
    
    if (!body.name || !body.category) {
        return NextResponse.json(
            { error: 'Name and category are required' },
            { status: 400 }
        )
    }

    const member = await memberService.create(body)

    return NextResponse.json(member)
  } catch (error) {
    console.error('Member POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
