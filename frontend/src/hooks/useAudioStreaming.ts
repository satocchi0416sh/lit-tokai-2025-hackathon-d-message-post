import { useState, useRef, useCallback } from 'react'

interface AudioStreamingOptions {
  mentorId: string
  apiUrl: string
  onError?: (error: Error) => void
  onUploadComplete?: () => void
  onUploadProgress?: (progress: number) => void
}

interface AudioStreamingState {
  isRecording: boolean
  isUploading: boolean
  error: string | null
}

export const useAudioStreaming = (options: AudioStreamingOptions) => {
  const [state, setState] = useState<AudioStreamingState>({
    isRecording: false,
    isUploading: false,
    error: null
  })

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const sessionIdRef = useRef<string | null>(null)
  const messageIdRef = useRef<number | null>(null)
  const recordingStartTimeRef = useRef<number | null>(null)

  const startStreamSession = useCallback(async () => {
    try {
      // 新しいDB記録先行型API
      const response = await fetch(`${options.apiUrl}/api/audio/messages/start-streaming`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mentorId: options.mentorId
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      sessionIdRef.current = result.data.sessionId
      messageIdRef.current = result.data.messageId
      return { sessionId: result.data.sessionId, messageId: result.data.messageId }

    } catch (error) {
      console.error('Error starting stream session:', error)
      throw error
    }
  }, [options.apiUrl, options.mentorId])

  const sendAudioChunk = useCallback(async (chunk: Blob) => {
    if (!chunk || chunk.size === 0 || !sessionIdRef.current || !messageIdRef.current) return

    try {
      // Create abort controller for this chunk upload
      const controller = new AbortController()
      abortControllerRef.current = controller

      const formData = new FormData()
      formData.append('audioChunk', chunk)
      formData.append('sessionId', sessionIdRef.current)
      formData.append('timestamp', Date.now().toString())

      // 新しいRESTful API
      const response = await fetch(`${options.apiUrl}/api/audio/messages/${messageIdRef.current}/chunk`, {
        method: 'PUT',
        body: formData,
        signal: controller.signal
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('Chunk sent:', result.data)

      // 進捗報告
      options.onUploadProgress?.(result.data.chunkSize || 0)

    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error sending audio chunk:', error)
        setState(prev => ({ ...prev, error: error.message }))
        options.onError?.(error)
      }
    }
  }, [options])

  const finalizeUpload = useCallback(async () => {
    if (!sessionIdRef.current || !messageIdRef.current) {
      throw new Error('No active streaming session')
    }

    try {
      // Calculate precise client recording duration
      const clientRecordingDuration = recordingStartTimeRef.current 
        ? (Date.now() - recordingStartTimeRef.current) / 1000
        : undefined

      // 新しいRESTful API
      const response = await fetch(`${options.apiUrl}/api/audio/messages/${messageIdRef.current}/finalize`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          clientRecordingDuration
        })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      
      setState(prev => ({ ...prev, isUploading: false }))
      options.onUploadComplete?.()
      
      // リセット
      sessionIdRef.current = null
      messageIdRef.current = null
      recordingStartTimeRef.current = null
      
      return result

    } catch (error) {
      setState(prev => ({ 
        ...prev, 
        isUploading: false, 
        error: (error as Error).message 
      }))
      options.onError?.(error as Error)
    }
  }, [options])

  const startRecording = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, error: null, isRecording: true }))

      // Record precise start time for client duration calculation
      recordingStartTimeRef.current = Date.now()

      // Start streaming session
      await startStreamSession()

      // Get audio stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      })
      
      streamRef.current = stream
      audioChunksRef.current = []

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })
      
      mediaRecorderRef.current = mediaRecorder

      // Handle data available
      mediaRecorder.addEventListener('dataavailable', (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
          
          // Send chunk immediately for streaming
          sendAudioChunk(event.data)
        }
      })

      // Start recording with time slices (every 100ms for real-time streaming)
      mediaRecorder.start(100)

    } catch (error) {
      setState(prev => ({ ...prev, error: (error as Error).message, isRecording: false }))
      recordingStartTimeRef.current = null
      options.onError?.(error as Error)
    }
  }, [options, startStreamSession, sendAudioChunk])

  const stopRecording = useCallback(async () => {
    if (mediaRecorderRef.current && state.isRecording) {
      setState(prev => ({ ...prev, isRecording: false, isUploading: true }))
      
      mediaRecorderRef.current.stop()
      
      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }

      // Finalize the streaming upload
      await finalizeUpload()
    }
  }, [state.isRecording, finalizeUpload])

  const cancelRecording = useCallback(async () => {
    if (mediaRecorderRef.current && state.isRecording) {
      mediaRecorderRef.current.stop()
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      // 新しいキャンセルAPI
      if (sessionIdRef.current && messageIdRef.current) {
        try {
          await fetch(`${options.apiUrl}/api/audio/messages/${messageIdRef.current}/stream`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              sessionId: sessionIdRef.current
            })
          })
        } catch (error) {
          console.error('Error cancelling stream:', error)
        }
      }
      
      // リセット
      audioChunksRef.current = []
      sessionIdRef.current = null
      messageIdRef.current = null
      recordingStartTimeRef.current = null
      setState(prev => ({ ...prev, isRecording: false, isUploading: false, error: null }))
    }
  }, [state.isRecording, options.apiUrl])

  return {
    ...state,
    startRecording,
    stopRecording,
    cancelRecording,
    isSupported: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
  }
}