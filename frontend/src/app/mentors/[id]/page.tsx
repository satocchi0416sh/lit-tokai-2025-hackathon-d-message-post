'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ErrorMessage from '@/components/ui/ErrorMessage'
import EmptyState from '@/components/EmptyState'
import AudioPlayer from '@/components/AudioPlayer'
import AudioUploadForm from '@/components/AudioUploadForm'
import { useMentorDetail } from '@/hooks/useMentorDetail'

export default function MentorDetail() {
  const params = useParams()
  const router = useRouter()
  const [showUploadForm, setShowUploadForm] = useState(false)
  
  const { mentor, messages, loading, apiUrl, refetch } = useMentorDetail(params?.id as string)

  if (loading) {
    return <LoadingSpinner message="メンター情報を読み込み中..." />
  }

  if (!mentor) {
    return (
      <ErrorMessage
        message="メンターが見つかりません"
        onRetry={() => router.push('/')}
      />
    )
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: 'var(--background)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <button
          onClick={() => router.push('/')}
          style={{
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border)',
            color: 'var(--muted)',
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
            e.currentTarget.style.backgroundColor = 'var(--secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--card)'
          }}
        >
          ← 戻る
        </button>

        <div style={{
          backgroundColor: 'var(--card)',
          borderRadius: '16px',
          padding: '40px',
          marginBottom: '32px',
          border: '1px solid var(--border)',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '16px',
              backgroundColor: mentor.photo_url ? 'transparent' : 'var(--secondary)',
              backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
              fontWeight: '600',
              color: 'var(--muted)'
            }}>
              {!mentor.photo_url && mentor.name.charAt(0)}
            </div>
            
            <div style={{ flex: 1 }}>
              <h1 style={{ 
                fontSize: '32px', 
                fontWeight: '700',
                color: 'var(--foreground)',
                marginBottom: '8px',
                lineHeight: '1.2'
              }}>
                {mentor.name}さんへのメッセージ
              </h1>
              
              <div style={{ fontSize: '16px', color: 'var(--muted)' }}>
                {mentor.course && <div>{mentor.course}</div>}
                <div style={{ color: '#059669', fontSize: '14px', marginTop: '4px' }}>2026年卒業予定</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: 'var(--card)',
          borderRadius: '16px',
          padding: '32px',
          border: '1px solid var(--border)',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '24px' }}>💌</div>
              <h2 style={{ 
                fontSize: '24px', 
                fontWeight: '600',
                color: 'var(--foreground)',
                margin: 0
              }}>
                受け取ったメッセージ ({messages.length}件)
              </h2>
            </div>
            
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              style={{
                backgroundColor: '#059669',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '10px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#047857'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#059669'}
            >
              🎤 メッセージを送る
            </button>
          </div>

          {showUploadForm && (
            <AudioUploadForm
              mentorId={params?.id as string}
              apiUrl={apiUrl}
              onSuccess={() => {
                setShowUploadForm(false)
                refetch()
              }}
              onCancel={() => setShowUploadForm(false)}
            />
          )}

          {messages.length === 0 ? (
            <EmptyState
              icon="📭"
              title="まだメッセージはありません"
              description="現役メンターからのメッセージをお待ちください"
            />
          ) : (
            <div>
              {messages.map((message) => (
                <AudioPlayer 
                  key={message.id} 
                  message={message} 
                  apiUrl={apiUrl}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}