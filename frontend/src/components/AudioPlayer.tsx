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

  useEffect(() => {
    const audioElement = new Audio(`${apiUrl}${message.audio_file_path}`)
    setAudio(audioElement)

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
    if (!audio) return

    if (isPlaying) {
      audio.pause()
    } else {
      audio.play()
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
    if (!audio || duration === 0) return

    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const newTime = (clickX / rect.width) * duration

    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  return (
    <div style={{
      backgroundColor: 'transparent',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '0',
      border: 'none',
      position: 'relative',
      overflow: 'hidden'
    }}
    className="handwritten-text"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
        <button
          onClick={togglePlay}
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            border: '3px solid rgba(139, 115, 85, 0.3)',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            color: 'var(--foreground)',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
            transform: 'rotate(-2deg)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--primary)'
            e.currentTarget.style.color = 'white'
            e.currentTarget.style.transform = 'rotate(-2deg) scale(1.1)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)'
            e.currentTarget.style.color = 'var(--foreground)'
            e.currentTarget.style.transform = 'rotate(-2deg) scale(1)'
          }}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>

        <div style={{ flex: 1, transform: 'rotate(0.5deg)' }}>
          <div style={{
            backgroundColor: 'rgba(139, 115, 85, 0.2)',
            height: '10px',
            borderRadius: '20px',
            position: 'relative',
            cursor: duration > 0 ? 'pointer' : 'default',
            border: '2px solid rgba(255, 255, 255, 0.5)',
            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1)'
          }}
            onClick={handleSeek}
          >
            <div style={{
              backgroundColor: 'var(--primary)',
              height: '100%',
              borderRadius: '20px',
              width: duration > 0 ? `${(currentTime / duration) * 100}%` : '0%',
              transition: 'width 0.1s ease',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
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

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        transform: 'rotate(-0.3deg)'
      }}>
        {message.sender_info && (
          <span style={{
            fontSize: '14px',
            color: 'var(--foreground)',
            fontWeight: '600',
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
            padding: '4px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(139, 115, 85, 0.2)'
          }} className="handwritten-text">
            from {message.sender_info}
          </span>
        )}
        <span style={{
          fontSize: '11px',
          color: 'var(--muted)',
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
          padding: '2px 8px',
          borderRadius: '8px',
          transform: 'rotate(1deg)'
        }} className="handwritten-text">
          {message.recorded_at && new Date(message.recorded_at).toLocaleString('ja-JP')}
        </span>
      </div>
    </div>
  )
}