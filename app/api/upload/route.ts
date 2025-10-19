import { NextRequest, NextResponse } from 'next/server'
import { uploadFile, getUploadUrl } from '@/lib/s3'
import { verifyToken } from '@/lib/auth-middleware'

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

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      )
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      )
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, GIF, and WebP files are allowed' },
        { status: 400 }
      )
    }

    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 8)
    const extension = file.name.split('.').pop()
    const key = `uploads/${decoded.userId}/${timestamp}-${randomString}.${extension}`

    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await uploadFile(key, buffer, file.type)

    return NextResponse.json({
      success: true,
      message: 'File uploaded successfully',
      file: {
        url: result.location,
        key: result.key,
        size: file.size,
        type: file.type,
        name: file.name
      }
    })

  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const fileName = searchParams.get('fileName')
    const contentType = searchParams.get('contentType')

    if (!fileName || !contentType) {
      return NextResponse.json(
        { error: 'FileName and contentType are required' },
        { status: 400 }
      )
    }

    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 8)
    const extension = fileName.split('.').pop()
    const key = `uploads/${decoded.userId}/${timestamp}-${randomString}.${extension}`
    const result = await getUploadUrl(key, contentType)

    return NextResponse.json({
      success: true,
      uploadUrl: result.url,
      key: result.key,
      fileUrl: `https://${process.env.S3_BUCKET_NAME}.s3.amazonaws.com/${key}`
    })

  } catch (error) {
    console.error('Presigned URL error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}