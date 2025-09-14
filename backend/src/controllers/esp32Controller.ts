import { Request, Response } from 'express'
import { asyncHandler } from '../middleware/asyncHandler'
import { ApiResponse } from '../types'
import { AppError } from '../middleware/errorHandler'
import { MessageService } from '../services/messageService'
import { AudioStreamingService } from '../services/audioStreamingService'

const messageService = new MessageService()
const audioStreamingService = new AudioStreamingService()

/**
 * POST /api/audio/esp32/upload
 * ESP32からWAVファイルを直接バイナリとして受信
 */
export const uploadWavDirect = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const mentorId = req.query.mentor_id || req.headers['x-mentor-id'] || '1'

    const mentorIdNum = parseInt(mentorId as string)
    if (isNaN(mentorIdNum) || mentorIdNum <= 0) {
      throw new AppError('Invalid Mentor ID', 400)
    }

    if (!req.body || req.body.length === 0) {
      throw new AppError('No audio data received', 400)
    }

    try {
      const wavBuffer: Buffer = req.body

      // WAVファイル検証
      if (wavBuffer.length < 44) {
        throw new AppError('Invalid WAV file: too small', 400)
      }

      const riffHeader = wavBuffer.subarray(0, 4).toString('ascii')
      const waveFormat = wavBuffer.subarray(8, 12).toString('ascii')

      if (riffHeader !== 'RIFF' || waveFormat !== 'WAVE') {
        throw new AppError('Invalid WAV file format', 400)
      }

      // Extract WAV metadata for accurate duration
      let duration = 1 // default duration
      try {
        const sampleRate = wavBuffer.readUInt32LE(24)
        const bitsPerSample = wavBuffer.readUInt16LE(34)
        const numChannels = wavBuffer.readUInt16LE(22)
        const dataSize = wavBuffer.length - 44
        const bytesPerSecond = sampleRate * numChannels * (bitsPerSample / 8)
        if (bytesPerSecond > 0) {
          duration = Math.ceil(dataSize / bytesPerSecond)
        }
        console.log(`WAV metadata: ${sampleRate}Hz, ${bitsPerSample}bit, ${numChannels}ch, duration=${duration}s`)
      } catch (e) {
        console.warn('Could not extract WAV metadata, using default duration')
      }

      // MinioにアップロードするためのファイルメタデータGENERATION
      const timestamp = Date.now()
      const filename = `esp32_audio_${mentorIdNum}_${timestamp}.wav`

      // Upload to Minio instead of local filesystem
      const { minioService } = await import('../services/minioService')
      await minioService.uploadBuffer(filename, wavBuffer, 'audio/wav')

      // Generate presigned URL for file access
      const fileUrl = await minioService.getFileUrl(filename)

      console.log(`ESP32 audio uploaded to Minio: ${filename} (${wavBuffer.length} bytes)`)

      // Always try to save to DB
      let dbSaved = false
      let messageId = null
      
      try {
        const result = await messageService.startStreamingMessage(mentorIdNum)

        const message = await messageService.finalizeStreamingMessage(
          result.messageId,
          fileUrl,
          filename,
          wavBuffer.length,
          duration
        )
        
        dbSaved = true
        messageId = message.id
        console.log(`ESP32 direct upload saved to DB: messageId=${messageId}`)

      } catch (dbError) {
        console.error('Database save failed:', dbError)
        console.warn(`ESP32 audio uploaded to Minio at ${fileUrl} but DB save failed`)
      }

      res.status(200).json({
        success: true,
        data: {
          messageId: messageId,
          filename: filename,
          fileSize: wavBuffer.length,
          duration: duration,
          dbSaved: dbSaved,
          message: dbSaved 
            ? 'Upload complete and saved to database' 
            : 'Upload complete (file saved, DB save failed)'
        }
      })

    } catch (error) {
      console.error('Error handling ESP32 upload:', error)
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError('Failed to process audio upload', 500, error)
    }
  }
)


/**
 * POST /api/audio/esp32/stream/start
 * ESP32ストリーミング開始
 */
export const startEsp32Stream = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const mentorId = req.query.mentor_id || req.headers['x-mentor-id']

    if (!mentorId) {
      throw new AppError('Mentor ID is required', 400)
    }

    try {
      const sessionId = audioStreamingService.startStream(parseInt(mentorId as string))

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          mentorId: parseInt(mentorId as string),
          message: 'ESP32 streaming session started'
        }
      })
    } catch (error) {
      console.error('Error starting ESP32 stream:', error)
      throw new AppError('Failed to start streaming session', 500, error)
    }
  }
)

/**
 * POST /api/audio/esp32/stream/chunk/:sessionId
 * ESP32ストリーミングチャンク受信
 */
export const uploadEsp32StreamChunk = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { sessionId } = req.params
    const isLastChunk = req.headers['x-last-chunk'] === 'true'

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    if (!req.body || req.body.length === 0) {
      throw new AppError('No chunk data received', 400)
    }

    try {
      const chunkBuffer: Buffer = req.body

      audioStreamingService.addChunk(sessionId, chunkBuffer)

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          chunkSize: chunkBuffer.length,
          isLastChunk: isLastChunk,
          message: isLastChunk ? 'Last chunk received' : 'Chunk received'
        }
      })
    } catch (error) {
      console.error('Error processing ESP32 chunk:', error)
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError('Failed to process chunk', 500, error)
    }
  }
)

/**
 * POST /api/audio/esp32/stream/finalize/:sessionId
 * ESP32ストリーミング完了
 */
export const finalizeEsp32Stream = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { sessionId } = req.params

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    try {
      // Finalize stream and get file info with mentorId
      const fileInfo = await audioStreamingService.finalizeStream(sessionId)

      // Always try to save to DB
      let dbSaved = false
      let messageId = null
      
      try {
        // Create new DB entry
        const result = await messageService.startStreamingMessage(fileInfo.mentorId)
        
        // Finalize with file information
        const message = await messageService.finalizeStreamingMessage(
          result.messageId,
          fileInfo.filePath,
          fileInfo.filename,
          fileInfo.fileSize,
          fileInfo.duration
        )
        
        dbSaved = true
        messageId = message.id
        console.log(`ESP32 stream saved to DB: messageId=${messageId}, file=${fileInfo.filename}`)
        
      } catch (dbError) {
        console.error('Failed to save to database:', dbError)
        console.warn(`ESP32 audio saved locally at ${fileInfo.filePath} but DB save failed`)
      }

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          messageId: messageId,
          fileInfo: fileInfo,
          dbSaved: dbSaved,
          message: dbSaved 
            ? 'ESP32 streaming finalized and saved to database' 
            : 'ESP32 streaming finalized (file saved, DB save failed)'
        }
      })
    } catch (error) {
      console.error('Error finalizing ESP32 stream:', error)
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError('Failed to finalize stream', 500, error)
    }
  }
)

/**
 * DELETE /api/audio/esp32/stream/cancel/:sessionId
 * ESP32ストリーミングキャンセル
 */
export const cancelEsp32Stream = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { sessionId } = req.params

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    try {
      audioStreamingService.cancelStream(sessionId)

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          message: 'ESP32 streaming cancelled'
        }
      })
    } catch (error) {
      console.error('Error cancelling ESP32 stream:', error)
      throw new AppError('Failed to cancel stream', 500, error)
    }
  }
)

/**
 * GET /api/audio/esp32/stream/status/:sessionId
 * ESP32ストリーミング状態確認
 */
export const getEsp32StreamStatus = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { sessionId } = req.params

    const streamInfo = audioStreamingService.getStreamInfo(sessionId)

    if (!streamInfo) {
      throw new AppError('Stream not found', 404)
    }

    res.json({
      success: true,
      data: {
        sessionId: sessionId,
        mentorId: streamInfo.mentorId,
        startTime: streamInfo.metadata.startTime,
        lastActivity: streamInfo.metadata.lastActivity,
        totalSize: streamInfo.metadata.totalSize,
        chunkCount: streamInfo.metadata.chunkCount,
        status: 'active'
      }
    })
  }
)