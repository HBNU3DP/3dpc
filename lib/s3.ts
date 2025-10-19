import { s3Client, S3_BUCKET } from './aws'
import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

export async function uploadFile(
  key: string,
  body: Buffer | Uint8Array | Blob | string,
  contentType: string
) {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType,
  }

  try {
    const result = await s3Client.send(new PutObjectCommand(params))
    return {
      success: true,
      location: `https://${S3_BUCKET}.s3.amazonaws.com/${key}`,
      key,
      etag: result.ETag,
    }
  } catch (error) {
    console.error('S3 upload error:', error)
    throw error
  }
}

export async function getFile(key: string) {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
  }

  try {
    const result = await s3Client.send(new GetObjectCommand(params))
    return result
  } catch (error) {
    console.error('S3 get file error:', error)
    throw error
  }
}

export async function deleteFile(key: string) {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
  }

  try {
    await s3Client.send(new DeleteObjectCommand(params))
    return { success: true }
  } catch (error) {
    console.error('S3 delete file error:', error)
    throw error
  }
}

export async function listFiles(prefix?: string) {
  const params = {
    Bucket: S3_BUCKET,
    Prefix: prefix,
  }

  try {
    const result = await s3Client.send(new ListObjectsV2Command(params))
    return result.Contents || []
  } catch (error) {
    console.error('S3 list files error:', error)
    throw error
  }
}

export async function getUploadUrl(key: string, contentType: string, expiresIn = 3600) {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
    ContentType: contentType,
  }

  try {
    const url = await getSignedUrl(s3Client, new PutObjectCommand(params), { expiresIn })
    return { url, key }
  } catch (error) {
    console.error('S3 presigned URL error:', error)
    throw error
  }
}

export async function getDownloadUrl(key: string, expiresIn = 3600) {
  const params = {
    Bucket: S3_BUCKET,
    Key: key,
  }

  try {
    const url = await getSignedUrl(s3Client, new GetObjectCommand(params), { expiresIn })
    return { url }
  } catch (error) {
    console.error('S3 download URL error:', error)
    throw error
  }
}