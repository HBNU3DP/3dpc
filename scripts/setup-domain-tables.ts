import { config } from 'dotenv'
config({ path: '.env.local' })

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  CreateTableCommand,
  ListTablesCommand,
  UpdateTableCommand,
  ScalarAttributeType,
  KeyType,
  BillingMode,
  ProjectionType
} from '@aws-sdk/client-dynamodb'

const dynamoClient = new DynamoDBClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

async function createDomainTables() {
  console.log('도메인별 DynamoDB 테이블을 생성합니다...')

  const noticesTableParams = {
    TableName: 'Notices',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'CategoryIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'StatusIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const educationTableParams = {
    TableName: 'Education',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2SK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'CourseIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'DateIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI2SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  // 3. 산업별 적용 사례 테이블
  const applicationsTableParams = {
    TableName: 'Applications',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2SK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'IndustryIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'TechnologyIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI2SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const equipmentTableParams = {
    TableName: 'Equipment',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'CategoryIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'StatusIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const pressTableParams = {
    TableName: 'Press',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2SK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'MediaIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'PublishDateIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI2SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const activitiesTableParams = {
    TableName: 'Activities',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'ActivityDateIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'AuthorIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const researchTableParams = {
    TableName: 'ResearchMaterials',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2SK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'MaterialTypeIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'ResearchFieldIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI2SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const projectsTableParams = {
    TableName: 'Projects',
    KeySchema: [
      { AttributeName: 'PK', KeyType: KeyType.HASH },
      { AttributeName: 'SK', KeyType: KeyType.RANGE }
    ],
    AttributeDefinitions: [
      { AttributeName: 'PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1PK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI1SK', AttributeType: ScalarAttributeType.S },
      { AttributeName: 'GSI2PK', AttributeType: ScalarAttributeType.S }
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'FundingAgencyIndex',
        KeySchema: [
          { AttributeName: 'GSI1PK', KeyType: KeyType.HASH },
          { AttributeName: 'GSI1SK', KeyType: KeyType.RANGE }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      },
      {
        IndexName: 'StatusIndex',
        KeySchema: [
          { AttributeName: 'GSI2PK', KeyType: KeyType.HASH }
        ],
        Projection: { ProjectionType: ProjectionType.ALL },
        BillingMode: BillingMode.PAY_PER_REQUEST
      }
    ],
    BillingMode: BillingMode.PAY_PER_REQUEST
  }

  const tables = [
    { name: 'Notices', params: noticesTableParams },
    { name: 'Education', params: educationTableParams },
    { name: 'Applications', params: applicationsTableParams },
    { name: 'Equipment', params: equipmentTableParams },
    { name: 'Press', params: pressTableParams },
    { name: 'Activities', params: activitiesTableParams },
    { name: 'ResearchMaterials', params: researchTableParams },
    { name: 'Projects', params: projectsTableParams }
  ]

  try {
    const existingTables = await dynamoClient.send(new ListTablesCommand({}))
    console.log('기존 테이블 목록:', existingTables.TableNames)

    for (const table of tables) {
      if (existingTables.TableNames?.includes(table.name)) {
        console.log(`'${table.name}' 테이블이 이미 존재합니다`)
      } else {
        console.log(`'${table.name}' 테이블을 생성합니다...`)
        await dynamoClient.send(new CreateTableCommand(table.params))
        console.log(`'${table.name}' 테이블 생성이 완료되었습니다`)
      }
    }

    console.log('모든 도메인 테이블 준비가 완료되었습니다!')

  } catch (error: any) {
    console.error('테이블 생성 오류:', error.message)
    if (error.Code === 'ResourceInUseException') {
      console.log('일부 테이블이 이미 존재합니다')
    } else {
      throw error
    }
  }
}

createDomainTables().catch(console.error)
