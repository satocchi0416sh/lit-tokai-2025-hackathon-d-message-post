import * as Minio from 'minio'
import { Readable } from 'stream'

export class MinioService {
  private client: Minio.Client
  private bucketName: string
  private initialized: boolean = false
  private initPromise: Promise<void> | null = null

  constructor() {
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: false,
      accessKey: process.env.MINIO_ACCESS_KEY || 'minio',
      secretKey: process.env.MINIO_SECRET_KEY || 'minio123',
    })
    
    this.bucketName = process.env.MINIO_BUCKET || 'audio-files'
    this.initPromise = this.initializeBucket()
  }

  private async initializeBucket(): Promise<void> {
    if (this.initialized) return
    
    try {
      console.log(`Initializing Minio bucket: ${this.bucketName}`)
      const exists = await this.client.bucketExists(this.bucketName)
      if (!exists) {
        await this.client.makeBucket(this.bucketName, 'us-east-1')
        console.log(`Created bucket: ${this.bucketName}`)
      } else {
        console.log(`Bucket exists: ${this.bucketName}`)
      }
      this.initialized = true
    } catch (error) {
      console.error('Error initializing Minio bucket:', error)
      throw error
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.initialized && this.initPromise) {
      await this.initPromise
    }
  }

  async uploadBuffer(
    objectName: string, 
    buffer: Buffer, 
    contentType: string = 'application/octet-stream'
  ): Promise<string> {
    await this.ensureInitialized()
    
    try {
      const stream = Readable.from(buffer)
      
      await this.client.putObject(
        this.bucketName,
        objectName,
        stream,
        buffer.length,
        {
          'Content-Type': contentType,
        }
      )

      console.log(`Uploaded object: ${objectName} (${buffer.length} bytes)`)
      return objectName
    } catch (error) {
      console.error(`Error uploading object ${objectName}:`, error)
      throw error
    }
  }

  async getFileUrl(objectName: string, expiry: number = 24 * 60 * 60): Promise<string> {
    await this.ensureInitialized()
    
    try {
      const url = await this.client.presignedGetObject(this.bucketName, objectName, expiry)
      
      // Replace Docker internal hostname with localhost for frontend access
      const publicUrl = url.replace('http://minio:9000', 'http://localhost:9000')
      
      return publicUrl
    } catch (error) {
      console.error(`Error generating URL for object ${objectName}:`, error)
      throw error
    }
  }

  async deleteFile(objectName: string): Promise<void> {
    await this.ensureInitialized()
    
    try {
      await this.client.removeObject(this.bucketName, objectName)
      console.log(`Deleted object: ${objectName}`)
    } catch (error) {
      console.error(`Error deleting object ${objectName}:`, error)
      throw error
    }
  }

  async getFileInfo(objectName: string): Promise<Minio.BucketItemStat> {
    await this.ensureInitialized()
    
    try {
      const stat = await this.client.statObject(this.bucketName, objectName)
      return stat
    } catch (error) {
      console.error(`Error getting info for object ${objectName}:`, error)
      throw error
    }
  }
}

export const minioService = new MinioService()