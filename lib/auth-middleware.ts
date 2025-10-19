import jwt from 'jsonwebtoken'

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

export function withAuth(handler: (req: any, context: any) => Promise<Response>) {
  return async (req: Request, context: any) => {
    const token = req.headers.get('Authorization')?.replace('Bearer ', '')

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