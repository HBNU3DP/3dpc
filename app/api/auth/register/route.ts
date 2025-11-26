import { NextRequest, NextResponse } from 'next/server'
import { userService } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const { id, password, name, email } = await request.json()

    // 필수 필드 검증
    if (!id || !password || !name || !email) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // 비밀번호 길이 검증
    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // 기존 사용자 확인 (ID)
    const existingUserById = await userService.getById(id)
    if (existingUserById) {
      return NextResponse.json(
        { error: 'User ID already exists' },
        { status: 409 }
      )
    }

    // 기존 사용자 확인 (Email)
    const existingUserByEmail = await userService.getByEmail(email)
    if (existingUserByEmail) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 409 }
      )
    }

    // 비밀번호 해시
    const hashedPassword = await bcrypt.hash(password, 12)

    // 새 사용자 생성
    const newUser = {
      userId: id,
      email,
      password: hashedPassword,
      name,
      role: 'admin', // 모든 사용자는 admin 역할
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    await userService.create(newUser)

    return NextResponse.json({
      success: true,
      message: 'User registered successfully'
    })

  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

