/**
 * WAVファイルのメタデータから長さ（秒）を取得
 */
export function getWavDuration(buffer: Buffer): number {
  if (buffer.length < 44) {
    return 0
  }

  try {
    const sampleRate = buffer.readUInt32LE(24)
    const bitsPerSample = buffer.readUInt16LE(34)
    const numChannels = buffer.readUInt16LE(22)
    const dataSize = buffer.length - 44
    const bytesPerSecond = sampleRate * numChannels * (bitsPerSample / 8)
    
    if (bytesPerSecond > 0) {
      return Math.ceil(dataSize / bytesPerSecond)
    }
  } catch (e) {
    console.warn('Could not extract WAV metadata:', e)
  }
  
  return 0
}

import { AppError } from '../middleware/errorHandler'

/**
 * 音声ファイルの長さが1秒以上であることを検証
 * @param duration 音声ファイルの長さ（秒）
 * @param source 検証のソース（エラーメッセージ用）
 * @throws AppError 1秒未満の場合
 */
export function validateAudioDuration(duration: number, source: string = 'audio file'): void {
  if (!duration || duration < 1) {
    throw new AppError(
      `音声ファイルは1秒以上である必要があります。現在の長さ: ${duration}秒`,
      400
    )
  }
}

/**
 * バッファから音声ファイルの長さを推定
 * WAVファイルの場合は正確な長さを取得、その他の場合はファイルサイズから推定
 */
export function estimateAudioDuration(buffer: Buffer, mimeType?: string): number {
  // WAVファイルの場合はメタデータから正確な長さを取得
  if (mimeType?.includes('wav') || buffer.subarray(0, 4).toString('ascii') === 'RIFF') {
    const duration = getWavDuration(buffer)
    if (duration > 0) {
      return duration
    }
  }

  // その他のフォーマットの場合は、ファイルサイズから大まかに推定
  // 一般的な音声フォーマットの平均ビットレートを想定
  // WebM: 約160kbps, MP3: 約128kbps, OGG: 約128kbps
  const estimatedBitrate = 128000 // 128kbps
  const estimatedBytesPerSecond = estimatedBitrate / 8 // 16000 bytes/sec
  const estimatedDuration = Math.ceil(buffer.length / estimatedBytesPerSecond)
  
  return Math.max(1, estimatedDuration) // 最低1秒
}

