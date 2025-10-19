import { dynamoDb, TABLES } from './aws'
import {
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand,
  ScanCommand,
  QueryCommand
} from '@aws-sdk/lib-dynamodb'
import { ReturnValue } from '@aws-sdk/client-dynamodb'

export const userService = {
  async create(userData: any) {
    const params = {
      TableName: TABLES.USERS,
      Item: {
        ...userData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }
    return await dynamoDb.send(new PutCommand(params))
  },

  async getByEmail(email: string) {
    const params = {
      TableName: TABLES.USERS,
      FilterExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email,
      },
    }
    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items?.[0]
  },

  async getById(userId: string) {
    const params = {
      TableName: TABLES.USERS,
      Key: { userId },
    }
    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item
  },

  async getAll() {
    const params = {
      TableName: TABLES.USERS,
    }
    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items
  },
}

export const postService = {
  async create(postData: any) {
    const params = {
      TableName: TABLES.POSTS,
      Item: {
        ...postData,
        postId: postData.postId || require('uuid').v4(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        viewCount: 0,
      },
    }
    return await dynamoDb.send(new PutCommand(params))
  },

  async getById(postId: string) {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId },
    }
    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item
  },

  async getByCategory(category: string, status: string = 'published') {
    const params = {
      TableName: TABLES.POSTS,
      IndexName: 'CategoryIndex',
      KeyConditionExpression: 'category = :category AND status = :status',
      ExpressionAttributeValues: {
        ':category': category,
        ':status': status,
      },
      ScanIndexForward: false,
    }
    const result = await dynamoDb.send(new QueryCommand(params))
    return result.Items
  },

  async getAll() {
    const params = {
      TableName: TABLES.POSTS,
    }
    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items
  },

  async update(postId: string, updateData: any) {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId },
      UpdateExpression: 'set #title = :title, #content = :content, #status = :status, #updatedAt = :updatedAt',
      ExpressionAttributeNames: {
        '#title': 'title',
        '#content': 'content',
        '#status': 'status',
        '#updatedAt': 'updatedAt',
      },
      ExpressionAttributeValues: {
        ':title': updateData.title,
        ':content': updateData.content,
        ':status': updateData.status,
        ':updatedAt': new Date().toISOString(),
      },
      ReturnValues: ReturnValue.ALL_NEW,
    }
    return await dynamoDb.send(new UpdateCommand(params))
  },

  async delete(postId: string) {
    const params = {
      TableName: TABLES.POSTS,
      Key: { postId },
    }
    return await dynamoDb.send(new DeleteCommand(params))
  },
}

export const configService = {
  async set(key: string, value: string, description?: string) {
    const params = {
      TableName: TABLES.CONFIG,
      Item: {
        configKey: key,
        configValue: value,
        description: description || '',
        updatedAt: new Date().toISOString(),
      },
    }
    return await dynamoDb.send(new PutCommand(params))
  },

  async get(key: string) {
    const params = {
      TableName: TABLES.CONFIG,
      Key: { configKey: key },
    }
    const result = await dynamoDb.send(new GetCommand(params))
    return result.Item
  },

  async getAll() {
    const params = {
      TableName: TABLES.CONFIG,
    }
    const result = await dynamoDb.send(new ScanCommand(params))
    return result.Items
  },
}