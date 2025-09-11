import fs from 'fs'
import path from 'path'
import { AppError } from '../middleware/errorHandler'
import config from '../config'

interface AudioStream {
  mentorId: number
  sessionId: string
  chunks: Buffer[]
  metadata: {
    startTime: Date
    lastActivity: Date
    totalSize: number
    chunkCount: number
  }
}

export class AudioStreamingService {
  private activeStreams: Map<string, AudioStream> = new Map()
  private uploadDir: string
  private readonly MAX_STREAM_DURATION = 5 * 60 * 1000 // 5 minutes
  private readonly CLEANUP_INTERVAL = 60 * 1000 // 1 minute

  constructor() {
    this.uploadDir = path.join(__dirname, '../../uploads')
    this.ensureUploadDirectory()
    this.startCleanupTimer()
  }

  private ensureUploadDirectory(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true })
    }
  }

  private startCleanupTimer(): void {
    setInterval(() => {
      this.cleanupExpiredStreams()
    }, this.CLEANUP_INTERVAL)
  }

  private cleanupExpiredStreams(): void {
    const now = new Date()
    for (const [sessionId, stream] of this.activeStreams) {
      const timeSinceLastActivity = now.getTime() - stream.metadata.lastActivity.getTime()
      if (timeSinceLastActivity > this.MAX_STREAM_DURATION) {
        console.log(`Cleaning up expired stream: ${sessionId}`)
        this.activeStreams.delete(sessionId)
      }
    }
  }

  generateSessionId(mentorId: number): string {
    return `${mentorId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  startStream(mentorId: number): string {
    const sessionId = this.generateSessionId(mentorId)
    
    const stream: AudioStream = {
      mentorId,
      sessionId,
      chunks: [],
      metadata: {
        startTime: new Date(),
        lastActivity: new Date(),
        totalSize: 0,
        chunkCount: 0
      }
    }

    this.activeStreams.set(sessionId, stream)
    console.log(`Started audio stream: ${sessionId} for mentor: ${mentorId}`)
    
    return sessionId
  }

  addChunk(sessionId: string, chunkBuffer: Buffer, timestamp?: number): void {
    const stream = this.activeStreams.get(sessionId)
    
    if (!stream) {
      throw new AppError('Audio stream not found or expired', 404)
    }

    // Update stream metadata
    stream.chunks.push(chunkBuffer)
    stream.metadata.lastActivity = new Date()
    stream.metadata.totalSize += chunkBuffer.length
    stream.metadata.chunkCount += 1

    console.log(`Added chunk to stream ${sessionId}: ${chunkBuffer.length} bytes (total: ${stream.metadata.totalSize} bytes, chunks: ${stream.metadata.chunkCount})`)
  }

  async finalizeStream(sessionId: string): Promise<{
    filePath: string
    filename: string
    fileSize: number
    duration: number
    mentorId: number  // Add mentorId to return value
  }> {
    const stream = this.activeStreams.get(sessionId)
    
    if (!stream) {
      throw new AppError('Audio stream not found or expired', 404)
    }

    try {
      // Store mentorId before cleanup
      const mentorId = stream.mentorId
      
      // Generate filename with amplification indicator
      const timestamp = Date.now()
      const filename = `esp32_streaming_amplified_${stream.mentorId}_${timestamp}.webm`
      const filePath = path.join(this.uploadDir, filename)

      // Combine all chunks into single buffer (chunks are already amplified)
      const totalBuffer = Buffer.concat(stream.chunks)
      
      // Write to file
      await fs.promises.writeFile(filePath, totalBuffer)

      // Calculate duration (rough estimate based on timing)
      const duration = Math.ceil((stream.metadata.lastActivity.getTime() - stream.metadata.startTime.getTime()) / 1000)

      console.log(`Finalized amplified ESP32 stream ${sessionId}: ${filename} (${totalBuffer.length} bytes, ~${duration}s, 5x amplified)`)

      // Clean up stream from memory
      this.activeStreams.delete(sessionId)

      return {
        filePath: `/uploads/${filename}`,
        filename,
        fileSize: totalBuffer.length,
        duration,
        mentorId  // Return mentorId
      }

    } catch (error) {
      console.error(`Error finalizing stream ${sessionId}:`, error)
      this.activeStreams.delete(sessionId)
      throw new AppError('Failed to finalize audio stream', 500, error)
    }
  }

  getStreamInfo(sessionId: string): AudioStream | null {
    return this.activeStreams.get(sessionId) || null
  }

  cancelStream(sessionId: string): void {
    const stream = this.activeStreams.get(sessionId)
    if (stream) {
      console.log(`Cancelled stream: ${sessionId}`)
      this.activeStreams.delete(sessionId)
    }
  }

  getActiveStreamsCount(): number {
    return this.activeStreams.size
  }

  getActiveStreamIds(): string[] {
    return Array.from(this.activeStreams.keys())
  }
}