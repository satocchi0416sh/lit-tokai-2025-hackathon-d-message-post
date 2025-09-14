import { useState, useEffect } from 'react'
import { Message } from '@/types/common'

interface AudioPlayerProps {
  message: Message
  apiUrl: string
}

export default function AudioPlayer({ message, apiUrl }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null)
  const [durationSource, setDurationSource] = useState<'metadata' | 'database' | 'none'>('none')
  const [audioError, setAudioError] = useState<string | null>(null)

  useEffect(() => {
    // Handle different types of audio file paths
    let audioUrl: string
    if (message.audio_file_path.startsWith('http://') || message.audio_file_path.startsWith('https://')) {
      // Minio presigned URL - use as-is
      audioUrl = message.audio_file_path
    } else {
      // Legacy file path - construct URL with API base
      audioUrl = `${apiUrl}${message.audio_file_path}`
    }

    const audioElement = new Audio(audioUrl)
    setAudio(audioElement)
    setAudioError(null)

    // Use database duration as fallback
    const fallbackDuration = message.duration || 0

    audioElement.addEventListener('loadedmetadata', () => {
      const metadataDuration = audioElement.duration

      if (metadataDuration && !isNaN(metadataDuration) && isFinite(metadataDuration)) {
        // Use metadata duration if valid
        setDuration(metadataDuration)
        setDurationSource('metadata')
      } else if (fallbackDuration > 0) {
        // Use database duration as fallback
        setDuration(fallbackDuration)
        setDurationSource('database')
        console.log(`Using database duration for ${message.original_filename}: ${fallbackDuration}s`)
      } else {
        // No valid duration available
        setDuration(0)
        setDurationSource('none')
        console.warn(`No valid duration available for ${message.original_filename}`)
      }
    })

    audioElement.addEventListener('error', (e) => {
      console.error(`Audio loading error for ${message.original_filename}:`, e)
      setAudioError('音声ファイルの読み込みに失敗しました')
      setIsPlaying(false)
    })

    // Additional fallback: if loadedmetadata doesn't fire or gives invalid duration
    audioElement.addEventListener('canplay', () => {
      if (duration === 0 && fallbackDuration > 0) {
        setDuration(fallbackDuration)
        setDurationSource('database')
      }
    })

    audioElement.addEventListener('timeupdate', () => {
      setCurrentTime(audioElement.currentTime)

      // Update duration if we get valid info during playback
      const realDuration = audioElement.duration
      if (durationSource !== 'metadata' && realDuration && !isNaN(realDuration) && isFinite(realDuration)) {
        setDuration(realDuration)
        setDurationSource('metadata')
      }
    })

    audioElement.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })

    // Set initial fallback duration if available
    if (fallbackDuration > 0) {
      setDuration(fallbackDuration)
      setDurationSource('database')
    }

    return () => {
      audioElement.pause()
      audioElement.remove()
    }
  }, [message, apiUrl])

  const togglePlay = () => {
    if (!audio || audioError) return

    if (isPlaying) {
      audio.pause()
    } else {
      audio.play().catch((error) => {
        console.error('Audio play error:', error)
        setAudioError('音声の再生に失敗しました')
        setIsPlaying(false)
      })
    }
    setIsPlaying(!isPlaying)
  }

  const formatTime = (time: number) => {
    if (!time || isNaN(time) || !isFinite(time)) {
      return '0:00'
    }
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audio || duration === 0 || audioError) return

    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const newTime = (clickX / rect.width) * duration

    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  if (audioError) {
    return (
      <div style={{
        backgroundColor: 'var(--card)',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '16px',
        border: '1px solid var(--border)',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            ⚠
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, color: 'var(--foreground)', fontSize: '14px' }}>
              {audioError}
            </p>
            <p style={{ margin: 0, color: 'var(--muted-foreground)', fontSize: '12px' }}>
              ファイル: {message.original_filename || 'Unknown'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      backgroundColor: 'var(--card)',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '16px',
      border: '1px solid var(--border)',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
        <button
          onClick={togglePlay}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: 'var(--primary)',
            color: 'var(--primary-foreground)',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary)'
          }}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>

        <div style={{ flex: 1 }}>
          <div style={{
            backgroundColor: 'var(--secondary)',
            height: '8px',
            borderRadius: '4px',
            position: 'relative',
            cursor: duration > 0 ? 'pointer' : 'default'
          }}
            onClick={handleSeek}
          >
            <div style={{
              backgroundColor: 'var(--primary)',
              height: '100%',
              borderRadius: '4px',
              width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%',
              transition: 'width 0.1s ease'
            }} />
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: 'var(--muted)',
            marginTop: '8px',
            fontWeight: '500'
          }}>
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {message.sender_info && (
          <span style={{
            fontSize: '14px',
            color: 'var(--foreground)',
            fontWeight: '500'
          }}>
            from {message.sender_info}
          </span>
        )}
        <span style={{
          fontSize: '12px',
          color: 'var(--muted)'
        }}>
          {message.recorded_at && new Date(message.recorded_at).toLocaleString('ja-JP')}
        </span>
      </div>
    </div>
  )
}