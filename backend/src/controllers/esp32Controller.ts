import { Request, Response } from 'express'
import { asyncHandler } from '../middleware/asyncHandler'
import { ApiResponse } from '../types'
import { AppError } from '../middleware/errorHandler'
import { MessageService } from '../services/messageService'
import { AudioStreamingService } from '../services/audioStreamingService'
import * as path from 'path'
import * as fs from 'fs'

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

      // ESP32音声を5倍に増幅
      console.log('Amplifying ESP32 audio by 5x for better volume')
      const amplifiedWavBuffer = amplifyWavAudio(wavBuffer, 5.0)

      // Extract WAV metadata for accurate duration
      let duration = 1 // default duration
      try {
        const sampleRate = amplifiedWavBuffer.readUInt32LE(24)
        const bitsPerSample = amplifiedWavBuffer.readUInt16LE(34)
        const numChannels = amplifiedWavBuffer.readUInt16LE(22)
        const dataSize = amplifiedWavBuffer.length - 44
        const bytesPerSecond = sampleRate * numChannels * (bitsPerSample / 8)
        if (bytesPerSecond > 0) {
          duration = Math.ceil(dataSize / bytesPerSecond)
        }
        console.log(`WAV metadata: ${sampleRate}Hz, ${bitsPerSample}bit, ${numChannels}ch, duration=${duration}s`)
      } catch (e) {
        console.warn('Could not extract WAV metadata, using default duration')
      }

      // ファイル保存（増幅された音声データを保存）
      const timestamp = Date.now()
      const filename = `esp32_audio_amplified_${mentorIdNum}_${timestamp}.wav`
      const uploadsDir = path.join(__dirname, '../../uploads')

      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true })
      }

      const filePath = path.join(uploadsDir, filename)
      fs.writeFileSync(filePath, amplifiedWavBuffer)

      console.log(`ESP32 amplified audio saved: ${filename} (${amplifiedWavBuffer.length} bytes, 5x amplified)`)

      // Always try to save to DB
      let dbSaved = false
      let messageId = null
      
      try {
        const result = await messageService.startStreamingMessage(mentorIdNum)

        const message = await messageService.finalizeStreamingMessage(
          result.messageId,
          `/uploads/${filename}`,
          filename,
          amplifiedWavBuffer.length,
          duration
        )
        
        dbSaved = true
        messageId = message.id
        console.log(`ESP32 amplified upload saved to DB: messageId=${messageId}`)

      } catch (dbError) {
        console.error('Database save failed:', dbError)
        console.warn(`ESP32 amplified audio saved locally at ${filePath} but DB save failed`)
      }

      res.status(200).json({
        success: true,
        data: {
          messageId: messageId,
          filename: filename,
          fileSize: amplifiedWavBuffer.length,
          duration: duration,
          dbSaved: dbSaved,
          amplified: true,
          amplificationFactor: 5.0,
          message: dbSaved 
            ? 'Upload complete with 5x amplification and saved to database' 
            : 'Upload complete with 5x amplification (file saved, DB save failed)'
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
 * ESP32音声増幅ユーティリティ
 * WAVファイルの音量を指定倍率で増幅する
 */
function amplifyWavAudio(wavBuffer: Buffer, amplificationFactor: number = 5.0): Buffer {
  try {
    // WAVヘッダー情報を取得
    const bitsPerSample = wavBuffer.readUInt16LE(34)
    const numChannels = wavBuffer.readUInt16LE(22)
    const headerSize = 44
    
    // 音声データ部分のみを処理
    const audioData = wavBuffer.subarray(headerSize)
    const amplifiedData = Buffer.alloc(audioData.length)
    
    console.log(`Amplifying audio by ${amplificationFactor}x (${bitsPerSample}bit, ${numChannels}ch)`)
    
    if (bitsPerSample === 16) {
      // 16bit PCMの場合
      for (let i = 0; i < audioData.length; i += 2) {
        // Little-endianで16bit符号付き整数を読み取り
        const sample = audioData.readInt16LE(i)
        
        // 増幅処理
        let amplifiedSample = Math.round(sample * amplificationFactor)
        
        // クリッピング防止（-32768 ~ 32767の範囲に制限）
        amplifiedSample = Math.max(-32768, Math.min(32767, amplifiedSample))
        
        // 結果を書き込み
        amplifiedData.writeInt16LE(amplifiedSample, i)
      }
    } else if (bitsPerSample === 8) {
      // 8bit PCMの場合
      for (let i = 0; i < audioData.length; i++) {
        // 8bit無符号整数を読み取り（0-255 → -128~127に変換）
        const sample = audioData[i] - 128
        
        // 増幅処理
        let amplifiedSample = Math.round(sample * amplificationFactor)
        
        // クリッピング防止（-128 ~ 127の範囲に制限）
        amplifiedSample = Math.max(-128, Math.min(127, amplifiedSample))
        
        // 0-255の範囲に戻して書き込み
        amplifiedData[i] = amplifiedSample + 128
      }
    } else {
      console.warn(`Unsupported bit depth: ${bitsPerSample}bit, skipping amplification`)
      return wavBuffer // 対応していないビット深度の場合は元のバッファを返す
    }
    
    // ヘッダー + 増幅された音声データを結合
    const amplifiedWav = Buffer.concat([wavBuffer.subarray(0, headerSize), amplifiedData])
    
    console.log(`Audio amplification completed: ${audioData.length} bytes processed`)
    return amplifiedWav
    
  } catch (error) {
    console.error('Error during audio amplification:', error)
    console.warn('Returning original audio data due to amplification error')
    return wavBuffer // エラー時は元のバッファを返す
  }
}

/**
 * ストリーミング音声チャンクの増幅ユーティリティ
 * WebMや生の音声データを増幅する（簡易版）
 */
function amplifyStreamingChunk(audioBuffer: Buffer, amplificationFactor: number = 5.0): Buffer {
  try {
    // WebMやその他の形式の場合は、生の音声データとして16bit PCMと仮定して処理
    const amplifiedData = Buffer.alloc(audioBuffer.length)
    
    console.log(`Amplifying streaming chunk by ${amplificationFactor}x (${audioBuffer.length} bytes)`)
    
    // バッファが2の倍数でない場合は最後の1バイトをそのままコピー
    const processableLength = Math.floor(audioBuffer.length / 2) * 2
    
    for (let i = 0; i < processableLength; i += 2) {
      // 16bit符号付き整数として読み取り
      const sample = audioBuffer.readInt16LE(i)
      
      // 増幅処理
      let amplifiedSample = Math.round(sample * amplificationFactor)
      
      // クリッピング防止
      amplifiedSample = Math.max(-32768, Math.min(32767, amplifiedSample))
      
      // 結果を書き込み
      amplifiedData.writeInt16LE(amplifiedSample, i)
    }
    
    // 奇数バイトがある場合は最後の1バイトをそのままコピー
    if (audioBuffer.length > processableLength) {
      amplifiedData[processableLength] = audioBuffer[processableLength]
    }
    
    console.log(`Streaming chunk amplification completed: ${processableLength} bytes processed`)
    return amplifiedData
    
  } catch (error) {
    console.error('Error during streaming chunk amplification:', error)
    console.warn('Returning original chunk data due to amplification error')
    return audioBuffer
  }
}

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

      // ESP32ストリーミングチャンクを5倍に増幅
      console.log(`Amplifying ESP32 streaming chunk by 5x (${chunkBuffer.length} bytes)`)
      const amplifiedChunkBuffer = amplifyStreamingChunk(chunkBuffer, 5.0)

      audioStreamingService.addChunk(sessionId, amplifiedChunkBuffer)

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          chunkSize: chunkBuffer.length,
          amplifiedSize: amplifiedChunkBuffer.length,
          isLastChunk: isLastChunk,
          amplified: true,
          amplificationFactor: 5.0,
          message: isLastChunk ? 'Last chunk received and amplified' : 'Chunk received and amplified'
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
        console.log(`ESP32 amplified stream saved to DB: messageId=${messageId}, file=${fileInfo.filename}`)
        
      } catch (dbError) {
        console.error('Failed to save to database:', dbError)
        console.warn(`ESP32 amplified audio saved locally at ${fileInfo.filePath} but DB save failed`)
      }

      res.json({
        success: true,
        data: {
          sessionId: sessionId,
          messageId: messageId,
          fileInfo: fileInfo,
          dbSaved: dbSaved,
          amplified: true,
          amplificationFactor: 5.0,
          message: dbSaved 
            ? 'ESP32 streaming finalized with 5x amplification and saved to database' 
            : 'ESP32 streaming finalized with 5x amplification (file saved, DB save failed)'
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