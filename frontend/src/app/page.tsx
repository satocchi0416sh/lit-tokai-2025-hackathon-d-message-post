'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import Link from 'next/link'

interface Mentor {
  id: number
  name: string
  photo_url?: string
  department?: string
  graduation_year?: string
  created_at: string
}

interface Message {
  id: number
  mentor_id: number
  audio_file_path: string
  uploaded_at: string
}

export default function Home() {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [messageCounts, setMessageCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  useEffect(() => {
    fetchMentors()
  }, [])

  const fetchMentors = async () => {
    try {
      const mentorsResponse = await axios.get(`${API_URL}/api/mentors`)
      const mentorsData = mentorsResponse.data
      
      // 各メンターのメッセージ数を取得
      const counts: Record<number, number> = {}
      await Promise.all(
        mentorsData.map(async (mentor: Mentor) => {
          try {
            const messagesResponse = await axios.get(`${API_URL}/api/mentors/${mentor.id}/messages`)
            counts[mentor.id] = messagesResponse.data.length
          } catch {
            counts[mentor.id] = 0
          }
        })
      )
      
      setMentors(mentorsData)
      setMessageCounts(counts)
    } catch (error) {
      console.error('Error fetching mentors:', error)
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
        <div style={{ 
          color: '#64748b', 
          fontSize: '18px'
        }}>
          読み込み中...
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
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{ 
            color: '#1e293b', 
            fontSize: '42px', 
            fontWeight: '700',
            marginBottom: '16px',
            letterSpacing: '-0.02em'
          }}>
            卒業メンターへのメッセージ
          </h1>
          <p style={{ 
            color: '#64748b', 
            fontSize: '18px',
            maxWidth: '600px',
            margin: '0 auto 40px',
            lineHeight: '1.6'
          }}>
            お世話になった卒業予定のメンターに届いたメッセージを聞いてみましょう
          </p>
          
          <Link 
            href="/admin" 
            style={{ 
              display: 'inline-block',
              color: '#6366f1', 
              fontSize: '14px',
              textDecoration: 'none',
              padding: '8px 16px',
              border: '1px solid #e0e7ff',
              borderRadius: '6px',
              backgroundColor: '#f8fafc',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e0e7ff'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fafc'
            }}
          >
            管理画面へ →
          </Link>
        </header>

        {mentors.length === 0 ? (
          <div style={{ 
            textAlign: 'center',
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '60px 20px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
            <h3 style={{ color: '#1e293b', fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
              まだメンターが登録されていません
            </h3>
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              管理画面から卒業メンターを登録してください
            </p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {mentors.map((mentor) => (
              <Link key={mentor.id} href={`/mentors/${mentor.id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '28px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  height: 'fit-content'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 4px 12px 0 rgba(0, 0, 0, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
                }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '12px',
                      backgroundColor: mentor.photo_url ? 'transparent' : '#f1f5f9',
                      backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      fontWeight: '600',
                      color: '#64748b',
                      marginRight: '16px'
                    }}>
                      {!mentor.photo_url && mentor.name.charAt(0)}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <h3 style={{ 
                        fontSize: '20px', 
                        fontWeight: '600',
                        color: '#1e293b',
                        marginBottom: '4px',
                        lineHeight: '1.2'
                      }}>
                        {mentor.name}
                      </h3>
                      
                      <div style={{ fontSize: '14px', color: '#64748b' }}>
                        {mentor.department && <div>{mentor.department}</div>}
                        {mentor.graduation_year && (
                          <div>{mentor.graduation_year}年卒業</div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    backgroundColor: messageCounts[mentor.id] > 0 ? '#f0f9ff' : '#f8fafc',
                    borderRadius: '8px',
                    border: `1px solid ${messageCounts[mentor.id] > 0 ? '#e0f2fe' : '#e2e8f0'}`
                  }}>
                    <div style={{ fontSize: '18px' }}>
                      {messageCounts[mentor.id] > 0 ? '💌' : '📭'}
                    </div>
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: messageCounts[mentor.id] > 0 ? '#0369a1' : '#64748b'
                    }}>
                      {messageCounts[mentor.id] || 0} 件のメッセージ
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}