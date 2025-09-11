'use client'

import Link from 'next/link'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import MentorCard from '@/components/MentorCard'
import EmptyState from '@/components/EmptyState'
import { useMentorsList } from '@/hooks/useMentorsList'

export default function Home() {
  const { mentors, messageCounts, loading } = useMentorsList()

  if (loading) {
    return <LoadingSpinner message="メンター情報を読み込み中..." />
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: 'var(--background)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{ 
            color: 'var(--foreground)', 
            fontSize: '42px', 
            fontWeight: '700',
            marginBottom: '16px',
            letterSpacing: '-0.02em'
          }}>
            卒業メンターへのメッセージ
          </h1>
          <p style={{ 
            color: 'var(--muted)', 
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
              color: 'var(--primary)', 
              fontSize: '14px',
              textDecoration: 'none',
              padding: '8px 16px',
              border: '1px solid var(--accent)',
              borderRadius: '6px',
              backgroundColor: 'var(--secondary)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--accent)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--secondary)'
            }}
          >
            管理画面へ →
          </Link>
        </header>

        {mentors.length === 0 ? (
          <EmptyState
            title="まだメンターが登録されていません"
            description="管理画面から卒業メンターを登録してください"
          />
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {mentors.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                messageCount={messageCounts[mentor.id] || 0}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}