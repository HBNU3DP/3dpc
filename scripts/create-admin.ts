import { config } from 'dotenv'
config({ path: '.env.local' })

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb'
import bcrypt from 'bcryptjs'
import { v4 as uuidv4 } from 'uuid'

// DynamoDB 클라이언트 설정
const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

const dynamoDb = DynamoDBDocumentClient.from(dynamoClient)

const TABLES = {
  USERS: 'Users',
  POSTS: 'Posts',
  CONFIG: 'Config',
} as const

async function createSuperAdmin() {
  const adminUser = {
    userId: uuidv4(),
    email: 'admin@3dpc.com',
    password: await bcrypt.hash('admin123!', 12),
    name: 'Super Admin',
    role: 'admin',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  try {
    await dynamoDb.send(new PutCommand({
      TableName: TABLES.USERS,
      Item: adminUser,
      ConditionExpression: 'attribute_not_exists(userId)'
    }))

    console.log('최고 관리자 계정 생성이 완료되었습니다')
    console.log('이메일: admin@3dpc.com')
    console.log('비밀번호: admin123!')
    console.log('첫 로그인 후 비밀번호를 변경해주세요')

  } catch (error: any) {
    if (error.name === 'ConditionalCheckFailedException') {
      console.log('관리자 계정이 이미 존재합니다')
    } else {
      console.error('관리자 생성 오류:', error)
    }
  }
}

// 실행
createSuperAdmin()