import { Router } from 'express'
import { 
  uploadWavDirect,
  startEsp32Stream,
  uploadEsp32StreamChunk,
  finalizeEsp32Stream,
  cancelEsp32Stream,
  getEsp32StreamStatus
} from '../controllers/esp32Controller'

const router = Router()

// ========== ESP32 直接アップロード ==========
// POST /api/audio/esp32/upload
// Content-Type: audio/wav
// Body: WAVファイルの生バイナリ
router.post('/esp32/upload', uploadWavDirect)

// ========== ESP32 ストリーミングアップロード ==========
// POST /api/audio/esp32/stream/start - ストリーミング開始
router.post('/esp32/stream/start', startEsp32Stream)

// POST /api/audio/esp32/stream/chunk/:sessionId - チャンク送信
router.post('/esp32/stream/chunk/:sessionId', uploadEsp32StreamChunk)

// POST /api/audio/esp32/stream/finalize/:sessionId - ストリーミング完了
router.post('/esp32/stream/finalize/:sessionId', finalizeEsp32Stream)

// DELETE /api/audio/esp32/stream/cancel/:sessionId - ストリーミングキャンセル
router.delete('/esp32/stream/cancel/:sessionId', cancelEsp32Stream)

// GET /api/audio/esp32/stream/status/:sessionId - ステータス確認
router.get('/esp32/stream/status/:sessionId', getEsp32StreamStatus)

export default router