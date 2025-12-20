'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ErrorMessage from '@/components/ui/ErrorMessage'
import AudioUploadForm from '@/components/AudioUploadForm'
import { useMentorsList } from '@/hooks/useMentorsList'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function SendPage() {
  const router = useRouter()
  const { mentors, loading } = useMentorsList()
  const [selectedMentorId, setSelectedMentorId] = useState<string>('')

  if (loading) {
    return <LoadingSpinner message="メンター情報を読み込み中..." />
  }

  if (mentors.length === 0) {
    return (
      <ErrorMessage
        message="メンターが登録されていません"
        onRetry={() => router.push('/')}
      />
    )
  }

  const selectedMentor = mentors.find(m => m.id.toString() === selectedMentorId)

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--paper-texture)',
      padding: '20px',
      position: 'relative'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        backgroundColor: 'var(--background)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        border: '4px solid rgba(212, 165, 116, 0.3)'
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: 'var(--foreground)',
          marginBottom: '32px',
          textAlign: 'center'
        }}>
          🎤 音声メッセージを送る
        </h1>

        <div className="send-container" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '32px',
          alignItems: 'flex-start'
        }}>
          {/* 左側: メンター選択 */}
          <div>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: 'var(--foreground)',
              marginBottom: '20px',
              paddingBottom: '12px',
              borderBottom: '2px solid var(--border)'
            }}>
              📋 メンターを選択
            </h2>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              maxHeight: '600px',
              overflowY: 'auto',
              paddingRight: '8px'
            }}>
              {mentors.map((mentor) => {
                const isSelected = selectedMentorId === mentor.id.toString()
                return (
                  <button
                    key={mentor.id}
                    onClick={() => setSelectedMentorId(mentor.id.toString())}
                    style={{
                      padding: '16px 20px',
                      backgroundColor: isSelected ? 'var(--accent)' : 'var(--card)',
                      border: isSelected ? '3px solid var(--primary)' : '2px solid var(--border)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                      boxShadow: isSelected ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = 'var(--accent)'
                        e.currentTarget.style.transform = 'translateY(-2px) scale(1.01)'
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.backgroundColor = 'var(--card)'
                        e.currentTarget.style.transform = 'scale(1)'
                        e.currentTarget.style.boxShadow = 'none'
                      }
                    }}
                  >
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      backgroundColor: mentor.photo_url ? 'transparent' : 'var(--card-pink)',
                      backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      fontWeight: '600',
                      color: 'var(--foreground)',
                      border: '2px solid var(--border)'
                    }}>
                      {!mentor.photo_url && mentor.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: 'var(--foreground)',
                        marginBottom: '4px'
                      }}>
                        {mentor.name}
                      </div>
                      {mentor.course && (
                        <div style={{
                          fontSize: '14px',
                          color: 'var(--muted)'
                        }}>
                          {mentor.course}
                        </div>
                      )}
                    </div>
                    {isSelected && (
                      <div style={{
                        fontSize: '24px',
                        color: 'var(--primary)'
                      }}>✓</div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 右側: 録音フォーム */}
          <div>
            <h2 style={{
              fontSize: '20px',
              fontWeight: '600',
              color: 'var(--foreground)',
              marginBottom: '20px',
              paddingBottom: '12px',
              borderBottom: '2px solid var(--border)'
            }}>
              🎤 録音・送信
            </h2>

            {selectedMentor ? (
              <div>
                <div style={{
                  marginBottom: '24px',
                  padding: '16px',
                  backgroundColor: 'var(--accent)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    backgroundColor: selectedMentor.photo_url ? 'transparent' : 'var(--card-pink)',
                    backgroundImage: selectedMentor.photo_url ? `url(${selectedMentor.photo_url})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    fontWeight: '600',
                    color: 'var(--foreground)',
                    border: '2px solid var(--border)'
                  }}>
                    {!selectedMentor.photo_url && selectedMentor.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      color: 'var(--foreground)'
                    }}>
                      {selectedMentor.name} さんへ
                    </div>
                    {selectedMentor.course && (
                      <div style={{
                        fontSize: '14px',
                        color: 'var(--muted)'
                      }}>
                        {selectedMentor.course}
                      </div>
                    )}
                  </div>
                </div>

                <AudioUploadForm
                  mentorId={selectedMentorId}
                  apiUrl={API_URL}
                  onSuccess={() => {
                    alert('音声メッセージを送信しました')
                    // メンター選択は維持する（別のメッセージを送れるように）
                  }}
                  onCancel={() => {
                    // キャンセル時もメンター選択は維持
                  }}
                />
              </div>
            ) : (
              <div style={{
                padding: '60px 20px',
                textAlign: 'center',
                backgroundColor: 'var(--card)',
                borderRadius: '12px',
                border: '2px dashed var(--border)'
              }}>
                <div style={{
                  fontSize: '48px',
                  marginBottom: '16px',
                  opacity: 0.3
                }}>👈</div>
                <p style={{
                  fontSize: '16px',
                  color: 'var(--muted)',
                  margin: 0
                }}>
                  左側からメンターを選択してください
                </p>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => router.push('/')}
          style={{
            marginTop: '24px',
            width: '100%',
            padding: '12px',
            backgroundColor: 'transparent',
            color: 'var(--muted)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--accent)'
            e.currentTarget.style.color = 'var(--foreground)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
            e.currentTarget.style.color = 'var(--muted)'
          }}
        >
          ← ホームに戻る
        </button>
      </div>

      <style>{`
        /* Mobile responsive styles */
        @media (max-width: 768px) {
          .send-container {
            grid-template-columns: 1fr !important;
            gap: 24px !important;
          }
        }
      `}</style>
    </div>
  )
}
