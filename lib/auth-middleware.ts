import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

export interface DecodedToken {
  userId: string
  email: string
  role: string
  iat: number
  exp: number
}

export function verifyToken(token: string): DecodedToken | null {
  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as DecodedToken
    return decoded
  } catch (error) {
    console.error('Token verification error:', error)
    return null
  }
}

/**
 * Request에서 토큰을 추출하는 헬퍼 함수
 * 1. Authorization 헤더에서 확인
 * 2. HttpOnly 쿠키에서 확인
 */
export function getTokenFromRequest(request: NextRequest): string | null {
  // 1. Authorization 헤더에서 확인
  let token = request.headers.get('Authorization')?.replace('Bearer ', '')
  if (token === 'null' || token === 'undefined') token = undefined
  
  // 2. 쿠키에서 확인 (HttpOnly Cookie 지원)
  if (!token) {
    token = request.cookies.get('token')?.value
  }
  
  return token || null
}

export function withAuth(handler: (req: any, context: any) => Promise<Response>) {
  return async (req: Request, context: any) => {
    let token = req.headers.get('Authorization')?.replace('Bearer ', '')
    if (token === 'null' || token === 'undefined') token = undefined;

    // 쿠키에서 토큰 확인 (HttpOnly Cookie 지원)
    if (!token && (req as any).cookies) {
       const cookieToken = (req as any).cookies.get('token')
       token = cookieToken?.value || cookieToken
    }

    if (!token) {
      return new Response(JSON.stringify({ error: 'Authorization required' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    ;(req as any).user = decoded

    return handler(req, context)
  }
}

export function requireAdmin(handler: (req: any, context: any) => Promise<Response>) {
  return withAuth(async (req: any, context: any) => {
    if (req.user.role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    return handler(req, context)
  })
}