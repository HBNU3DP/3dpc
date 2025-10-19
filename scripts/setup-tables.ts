import { config } from 'dotenv'
config({ path: '.env.local' })

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  CreateTableCommand,
  ListTablesCommand,
  UpdateTableCommand,
  ScalarAttributeType,
  KeyType,
  BillingMode
} from '@aws-sdk/client-dynamodb'

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

async function createTables() {
  console.log('DynamoDB 테이블을 생성합니다...')

  // Users 테이블
  const usersTableParams = {
    TableName: 'Users',
    KeySchema: [
      { AttributeName: 'userId', KeyType: KeyType.HASH }
    ],
    AttributeDefinitions: [
      { AttributeName: 'userId', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'email', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'EmailIndex',
        KeySchema: [{ AttributeName: 'email', KeyType: KeyType.HASH }],
        Projection: { ProjectionType: 'ALL' },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  // Posts 테이블
  const postsTableParams = {
    TableName: 'Posts',
    KeySchema: [
      { AttributeName: 'postId', KeyType: KeyType.HASH }
    ],
    AttributeDefinitions: [
      { AttributeName: 'postId', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'category', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'status', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'authorId', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'CategoryIndex',
        KeySchema: [
          { AttributeName: 'category', KeyType: KeyType.HASH },
          { AttributeName: 'status', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: 'ALL' },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'AuthorIndex',
        KeySchema: [{ AttributeName: 'authorId', KeyType: KeyType.HASH }],
        Projection: { ProjectionType: 'ALL' },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  // Config 테이블
  const configTableParams = {
    TableName: 'Config',
    KeySchema: [
      { AttributeName: 'configKey', KeyType: KeyType.HASH }
    ],
    AttributeDefinitions: [
      { AttributeName: 'configKey', AttributeType: ScalarAttributeType.S }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  try {
    // 기존 테이블 확인
    const existingTables = await dynamoClient.send(new ListTablesCommand({}))
    console.log('📋 Existing tables:', existingTables.TableNames)

    const tables = [
      { name: 'Users', params: usersTableParams },
      { name: 'Posts', params: postsTableParams },
      { name: 'Config', params: configTableParams }
    ]

    for (const table of tables) {
      if (existingTables.TableNames?.includes(table.name)) {
        console.log(`'${table.name}' 테이블이 이미 존재합니다`)
      } else {
        console.log(`'${table.name}' 테이블을 생성합니다...`)
        await dynamoClient.send(new CreateTableCommand(table.params))
        console.log(`'${table.name}' 테이블 생성이 완료되었습니다`)
      }
    }

    console.log('모든 테이블 준비가 완료되었습니다!')

  } catch (error: any) {
    console.error('테이블 생성 오류:', error.message)
    if (error.Code === 'ResourceInUseException') {
      console.log('일부 테이블이 이미 존재합니다')
    } else {
      throw error
    }
  }
}

// 실행
createTables().catch(console.error)