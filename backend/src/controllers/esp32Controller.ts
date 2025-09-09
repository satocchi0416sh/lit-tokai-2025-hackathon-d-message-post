import { Request, Response } from 'express'
import { asyncHandler } from '../middleware/asyncHandler'
import { ApiResponse } from '../types'
import { AppError } from '../middleware/errorHandler'
import { MessageService } from '../services/messageService'
import * as path from 'path'
import * as fs from 'fs'

const messageService = new MessageService()

/**
 * POST /upload
 * ESP32からWAVファイルを直接バイナリとして受信
 * Content-Type: audio/wav
 * Body: WAVファイルの生バイナリ
 */
export const uploadWavDirect = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    // メンターIDはクエリパラメータまたはヘッダーから取得
    const mentorId = req.query.mentor_id || req.headers['x-mentor-id'] || '1'

    if (!mentorId) {
      throw new AppError('Mentor ID is required', 400)
    }

    // リクエストボディが空でないことを確認
    if (!req.body || req.body.length === 0) {
      throw new AppError('No audio data received', 400)
    }

    try {
      // WAVバイナリデータを取得
      const wavBuffer: Buffer = req.body

      // WAVファイルのヘッダーを検証（オプション）
      if (wavBuffer.length < 44) {
        throw new AppError('Invalid WAV file: too small', 400)
      }

      // WAVファイルのマジックナンバーをチェック
      const riffHeader = wavBuffer.subarray(0, 4).toString('ascii')
      const waveFormat = wavBuffer.subarray(8, 12).toString('ascii')

      if (riffHeader !== 'RIFF' || waveFormat !== 'WAVE') {
        throw new AppError('Invalid WAV file format', 400)
      }

      // ファイル名を生成
      const timestamp = Date.now()
      const filename = `esp32_audio_${mentorId}_${timestamp}.wav`
      const uploadsDir = path.join(__dirname, '../../uploads')

      // uploadsディレクトリが存在することを確認
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true })
      }

      const filePath = path.join(uploadsDir, filename)

      // ファイルを保存
      fs.writeFileSync(filePath, wavBuffer)

      console.log(`ESP32 audio saved: ${filename} (${wavBuffer.length} bytes)`)

      // データベースにメッセージを記録
      const result = await messageService.startStreamingMessage(parseInt(mentorId as string))

      // WAVファイルの duration を計算（簡易版）
      // WAV: 44.1kHz, 16bit, mono = 88,200 bytes/sec
      const duration = Math.max(1, Math.round((wavBuffer.length - 44) / 88200))

      // ストリーミングメッセージを完了状態に更新
      const message = await messageService.finalizeStreamingMessage(
        result.messageId,
        `/uploads/${filename}`,
        filename,
        wavBuffer.length,
        duration
      )

      // レスポンスを返す
      res.status(200).json({
        success: true,
        data: {
          messageId: message.id,
          filename: filename,
          fileSize: wavBuffer.length,
          duration: duration,
          message: 'Upload complete'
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
 * POST /upload/stream
 * ESP32からのストリーミングアップロード（チャンク送信対応）
 */
export const uploadWavStream = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const mentorId = req.query.mentor_id || req.headers['x-mentor-id']
    const sessionId = req.headers['x-session-id'] as string
    const isLastChunk = req.headers['x-last-chunk'] === 'true'

    if (!mentorId) {
      throw new AppError('Mentor ID is required', 400)
    }

    if (!sessionId) {
      throw new AppError('Session ID is required for streaming', 400)
    }

    // チャンクデータを処理
    const chunkBuffer: Buffer = req.body

    // TODO: チャンクを一時ファイルまたはメモリに蓄積
    // TODO: isLastChunkがtrueの場合、全チャンクを結合してファイル化

    res.status(200).json({
      success: true,
      data: {
        sessionId: sessionId,
        chunkSize: chunkBuffer.length,
        isLastChunk: isLastChunk,
        message: isLastChunk ? 'Upload complete' : 'Chunk received'
      }
    })
  }
)