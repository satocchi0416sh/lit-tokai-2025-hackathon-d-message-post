import { Request, Response } from 'express'
import { AudioStreamingService } from '../services/messageService'
import { ApiResponse } from '../types'
import { asyncHandler } from '../middleware/asyncHandler'
import { AppError } from '../middleware/errorHandler'
import multer from 'multer'

const audioStreamingService = new AudioStreamingService()

// Multer configuration for streaming chunks
const streamingUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB per chunk
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('audio/') || file.fieldname === 'audioChunk') {
      cb(null, true)
    } else {
      cb(new AppError('Only audio chunks are allowed', 400))
    }
  }
})

/**
 * POST /api/messages/start-streaming
 * ストリーミング録音を開始してDBエントリを作成
 */
export const startStreamingMessage = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { mentorId } = req.body

    if (!mentorId) {
      throw new AppError('Mentor ID is required', 400)
    }

    const result = await audioStreamingService.startStream(parseInt(mentorId))

    res.json({
      success: true,
      data: {
        messageId: result.messageId,
        sessionId: result.sessionId,
        mentorId: parseInt(mentorId),
        message: 'Streaming message started'
      }
    })
  }
)

/**
 * PUT /api/messages/:messageId/chunk
 * ストリーミングメッセージにチャンクを追加
 */
export const addStreamingChunk = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { messageId } = req.params
    const { sessionId, timestamp } = req.body
    const file = req.file

    if (!file) {
      throw new AppError('Audio chunk is required', 400)
    }

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    if (!messageId) {
      throw new AppError('Message ID is required', 400)
    }

    try {
      await audioStreamingService.addChunk(
        sessionId,
        file.buffer,
        timestamp ? parseInt(timestamp) : undefined
      )

      res.json({
        success: true,
        data: {
          messageId: parseInt(messageId),
          sessionId,
          chunkSize: file.buffer.length,
          timestamp: timestamp ? parseInt(timestamp) : Date.now(),
          message: 'Chunk added successfully'
        }
      })

    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError('Failed to add audio chunk', 500, error)
    }
  }
)

/**
 * PATCH /api/messages/:messageId/finalize
 * ストリーミングを完了してファイルを確定
 */
export const finalizeStreamingMessage = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { messageId } = req.params
    const { sessionId, clientRecordingDuration } = req.body

    if (!messageId) {
      throw new AppError('Message ID is required', 400)
    }

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    try {
      // クライアントから送られてきたdurationを事前に検証
      if (clientRecordingDuration !== undefined && clientRecordingDuration < 1) {
        throw new AppError(
          `音声ファイルは1秒以上である必要があります。現在の長さ: ${clientRecordingDuration}秒`,
          400
        )
      }

      const fileInfo = await audioStreamingService.finalizeStream(sessionId, clientRecordingDuration)
      
      // サーバー側で計算されたdurationも検証
      if (fileInfo.duration < 1) {
        throw new AppError(
          `音声ファイルは1秒以上である必要があります。検出された長さ: ${fileInfo.duration}秒`,
          400
        )
      }

      res.json({
        success: true,
        data: {
          messageId: parseInt(messageId),
          sessionId,
          fileInfo,
          message: 'Streaming message finalized successfully'
        }
      })

    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError('Failed to finalize streaming message', 500, error)
    }
  }
)

/**
 * DELETE /api/messages/:messageId/stream
 * ストリーミングをキャンセル
 */
export const cancelStreamingMessage = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { messageId } = req.params
    const { sessionId } = req.body

    if (!messageId) {
      throw new AppError('Message ID is required', 400)
    }

    if (!sessionId) {
      throw new AppError('Session ID is required', 400)
    }

    await audioStreamingService.cancelStream(sessionId)

    res.json({
      success: true,
      data: {
        messageId: parseInt(messageId),
        sessionId,
        message: 'Streaming message cancelled'
      }
    })
  }
)

/**
 * GET /api/messages/streaming/status/:sessionId
 * ストリーミング状況を取得
 */
export const getStreamingStatus = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const { sessionId } = req.params

    const streamInfo = audioStreamingService.getStreamInfo(sessionId)

    if (!streamInfo) {
      throw new AppError('Streaming session not found', 404)
    }

    res.json({
      success: true,
      data: {
        sessionId,
        messageId: streamInfo.messageId,
        mentorId: streamInfo.mentorId,
        startTime: streamInfo.metadata.startTime,
        lastActivity: streamInfo.metadata.lastActivity,
        totalSize: streamInfo.metadata.totalSize,
        chunkCount: streamInfo.metadata.chunkCount
      }
    })
  }
)

/**
 * GET /api/messages/streaming/active
 * アクティブなストリーミングセッション一覧を取得
 */
export const getActiveStreamingSessions = asyncHandler(
  async (_req: Request, res: Response<ApiResponse<any>>) => {
    const activeStreamIds = audioStreamingService.getActiveStreamIds()
    const activeStreamsCount = audioStreamingService.getActiveStreamsCount()

    res.json({
      success: true,
      data: {
        activeStreamsCount,
        activeStreamIds,
        sessions: activeStreamIds.map(sessionId => {
          const info = audioStreamingService.getStreamInfo(sessionId)
          return info ? {
            sessionId,
            messageId: info.messageId,
            mentorId: info.mentorId,
            startTime: info.metadata.startTime,
            lastActivity: info.metadata.lastActivity,
            totalSize: info.metadata.totalSize,
            chunkCount: info.metadata.chunkCount
          } : null
        }).filter(Boolean)
      }
    })
  }
)

// Export multer middleware
export const streamingUploadMiddleware = streamingUpload.single('audioChunk')

// 後方互換性のために旧API名も維持
export const startAudioStream = startStreamingMessage
export const receiveAudioChunk = addStreamingChunk
export const completeAudioStream = finalizeStreamingMessage
export const cancelAudioStream = cancelStreamingMessage
export const getStreamStatus = getStreamingStatus
export const getActiveStreams = getActiveStreamingSessions