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

  useEffect(() => {
    const audioElement = new Audio(`${apiUrl}${message.audio_file_path}`)
    setAudio(audioElement)

    audioElement.addEventListener('loadedmetadata', () => {
      setDuration(audioElement.duration)
    })

    audioElement.addEventListener('timeupdate', () => {
      setCurrentTime(audioElement.currentTime)
    })

    audioElement.addEventListener('ended', () => {
      setIsPlaying(false)
      setCurrentTime(0)
    })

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
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audio) return
    
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const newTime = (clickX / rect.width) * duration
    
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '16px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
        <button
          onClick={togglePlay}
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            border: 'none',
            backgroundColor: '#3b82f6',
            color: 'white',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#2563eb'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#3b82f6'
          }}
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>

        <div style={{ flex: 1 }}>
          <div style={{
            backgroundColor: '#f1f5f9',
            height: '8px',
            borderRadius: '4px',
            position: 'relative',
            cursor: 'pointer'
          }}
          onClick={handleSeek}
          >
            <div style={{
              backgroundColor: '#3b82f6',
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
            color: '#64748b',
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
            color: '#374151',
            fontWeight: '500'
          }}>
            from {message.sender_info}
          </span>
        )}
        <span style={{
          fontSize: '12px',
          color: '#64748b'
        }}>
          {message.recorded_at && new Date(message.recorded_at).toLocaleString('ja-JP')}
        </span>
      </div>
    </div>
  )
}