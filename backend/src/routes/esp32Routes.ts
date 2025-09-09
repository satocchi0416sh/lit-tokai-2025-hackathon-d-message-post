import { Router } from 'express'
import { uploadWavDirect, uploadWavStream } from '../controllers/esp32Controller'

const router = Router()

// ESP32からの直接WAVバイナリアップロード
// POST /api/audio/esp32/upload
// Content-Type: audio/wav
// Body: WAVファイルの生バイナリ
router.post('/esp32/upload', uploadWavDirect)

// ESP32からのストリーミングアップロード（チャンク送信対応）
// POST /api/audio/esp32/stream
router.post('/esp32/stream', uploadWavStream)

export default router