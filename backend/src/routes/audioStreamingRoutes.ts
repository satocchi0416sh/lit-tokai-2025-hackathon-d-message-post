import { Router } from 'express'
import {
  startStreamingMessage,
  addStreamingChunk,
  finalizeStreamingMessage,
  cancelStreamingMessage,
  getStreamingStatus,
  getActiveStreamingSessions,
  streamingUploadMiddleware,
  // 後方互換性のため旧名も維持
  startAudioStream,
  receiveAudioChunk,
  completeAudioStream,
  cancelAudioStream,
  getStreamStatus,
  getActiveStreams
} from '../controllers/audioStreamingController'

const router = Router()

// ========== 新しいDB記録先行型API ==========

// POST /api/audio/messages/start-streaming - Start new streaming message
router.post('/messages/start-streaming', startStreamingMessage)

// PUT /api/audio/messages/:messageId/chunk - Add chunk to streaming message
router.put('/messages/:messageId/chunk', streamingUploadMiddleware, addStreamingChunk)

// PATCH /api/audio/messages/:messageId/finalize - Finalize streaming message
router.patch('/messages/:messageId/finalize', finalizeStreamingMessage)

// DELETE /api/audio/messages/:messageId/stream - Cancel streaming message
router.delete('/messages/:messageId/stream', cancelStreamingMessage)

// GET /api/audio/streaming/status/:sessionId - Get streaming status
router.get('/streaming/status/:sessionId', getStreamingStatus)

// GET /api/audio/streaming/active - Get active streaming sessions
router.get('/streaming/active', getActiveStreamingSessions)

// ========== 後方互換性のために旧APIも維持 ==========

// POST /api/audio/stream-start - Start new audio stream (deprecated)
router.post('/stream-start', startAudioStream)

// POST /api/audio/stream-chunk - Receive audio chunk (deprecated)
router.post('/stream-chunk', streamingUploadMiddleware, receiveAudioChunk)

// POST /api/audio/stream-complete - Complete audio stream (deprecated)
router.post('/stream-complete', completeAudioStream)

// POST /api/audio/stream-cancel - Cancel audio stream (deprecated)
router.post('/stream-cancel', cancelAudioStream)

// GET /api/audio/stream-status/:sessionId - Get stream status (deprecated)
router.get('/stream-status/:sessionId', getStreamStatus)

// GET /api/audio/active-streams - Get active streams (deprecated)
router.get('/active-streams', getActiveStreams)

export default router