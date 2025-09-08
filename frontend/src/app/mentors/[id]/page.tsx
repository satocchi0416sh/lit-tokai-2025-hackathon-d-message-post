'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import axios from 'axios'

interface Mentor {
  id: number
  name: string
  photo_url?: string
  department?: string
  graduation_year?: string
}

interface Message {
  id: number
  mentor_id: number
  audio_file_path: string
  original_filename?: string
  duration?: number
  recorded_at: string
  uploaded_at: string
  sender_info?: string
}

const AudioPlayer = ({ message, apiUrl }: { message: Message; apiUrl: string }) => {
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
          {new Date(message.recorded_at).toLocaleString('ja-JP')}
        </span>
      </div>
    </div>
  )
}

export default function MentorDetail() {
  const params = useParams()
  const router = useRouter()
  const [mentor, setMentor] = useState<Mentor | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  useEffect(() => {
    if (params?.id) {
      fetchMentorData(params.id as string)
    }
  }, [params?.id])

  const fetchMentorData = async (mentorId: string) => {
    try {
      const [mentorResponse, messagesResponse] = await Promise.all([
        axios.get(`${API_URL}/api/mentors`),
        axios.get(`${API_URL}/api/mentors/${mentorId}/messages`)
      ])
      
      const foundMentor = mentorResponse.data.find((m: Mentor) => m.id === parseInt(mentorId))
      if (!foundMentor) {
        throw new Error('Mentor not found')
      }
      
      setMentor(foundMentor)
      setMessages(messagesResponse.data.sort((a: Message, b: Message) => 
        new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime()
      ))
    } catch (error) {
      console.error('Error fetching mentor data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{ color: '#64748b', fontSize: '18px' }}>読み込み中...</div>
      </div>
    )
  }

  if (!mentor) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f8fafc'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>😕</div>
          <h2 style={{ color: '#1e293b', fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
            メンターが見つかりません
          </h2>
          <button
            onClick={() => router.push('/')}
            style={{
              color: '#6366f1',
              fontSize: '14px',
              textDecoration: 'none',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            ← トップページに戻る
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <button
          onClick={() => router.push('/')}
          style={{
            backgroundColor: 'white',
            border: '1px solid #e2e8f0',
            color: '#64748b',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: 'pointer',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8fafc'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'white'
          }}
        >
          ← 戻る
        </button>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '40px',
          marginBottom: '32px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '16px',
              backgroundColor: mentor.photo_url ? 'transparent' : '#f1f5f9',
              backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              fontWeight: '600',
              color: '#64748b'
            }}>
              {!mentor.photo_url && mentor.name.charAt(0)}
            </div>
            
            <div style={{ flex: 1 }}>
              <h1 style={{ 
                fontSize: '32px', 
                fontWeight: '700',
                color: '#1e293b',
                marginBottom: '8px',
                lineHeight: '1.2'
              }}>
                {mentor.name}さんへのメッセージ
              </h1>
              
              <div style={{ fontSize: '16px', color: '#64748b' }}>
                {mentor.department && <div>{mentor.department}</div>}
                {mentor.graduation_year && (
                  <div>{mentor.graduation_year}年卒業</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          padding: '32px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ fontSize: '24px' }}>💌</div>
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: '600',
              color: '#1e293b',
              margin: 0
            }}>
              受け取ったメッセージ ({messages.length}件)
            </h2>
          </div>

          {messages.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#64748b'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                まだメッセージはありません
              </h3>
              <p style={{ fontSize: '14px' }}>
                現役メンターからのメッセージをお待ちください
              </p>
            </div>
          ) : (
            <div>
              {messages.map((message) => (
                <AudioPlayer 
                  key={message.id} 
                  message={message} 
                  apiUrl={API_URL}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}