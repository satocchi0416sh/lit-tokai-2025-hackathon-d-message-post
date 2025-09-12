import Link from 'next/link'
import { Mentor } from '@/types/common'

interface MentorCardProps {
  mentor: Mentor
  messageCount: number
}

export default function MentorCard({ mentor, messageCount }: MentorCardProps) {
  return (
    <Link href={`/mentors/${mentor.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        backgroundColor: 'var(--card)',
        borderRadius: '20px',
        padding: '28px',
        border: '1px solid var(--border)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        transition: 'all 0.3s ease',
        cursor: 'pointer',
        height: 'fit-content',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)'
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)'
      }}
      >
        {/* Subtle corner decoration */}
        <div style={{
          position: 'absolute',
          top: '-10px',
          right: '-10px',
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: messageCount > 0 ? 'linear-gradient(135deg, #ff69b4, #ff1493)' : 'var(--muted)',
          opacity: 0.1,
          pointerEvents: 'none'
        }} />
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '12px',
            backgroundColor: mentor.photo_url ? 'transparent' : 'var(--secondary)',
            backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            fontWeight: '600',
            color: 'var(--muted)',
            marginRight: '16px'
          }}>
            {!mentor.photo_url && mentor.name.charAt(0)}
          </div>
          
          <div style={{ flex: 1 }}>
            <h3 style={{ 
              fontSize: '20px', 
              fontWeight: '600',
              color: 'var(--foreground)',
              marginBottom: '4px',
              lineHeight: '1.2'
            }}>
              {mentor.name}
            </h3>
            
            <div style={{ fontSize: '14px', color: 'var(--muted)' }}>
              {mentor.course && <div>{mentor.course}</div>}
              <div style={{ color: '#059669', fontSize: '12px', marginTop: '2px' }}>2026年卒業予定</div>
            </div>
          </div>
        </div>
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 16px',
          backgroundColor: messageCount > 0 ? 'var(--accent)' : 'var(--secondary)',
          borderRadius: '8px',
          border: `1px solid var(--border)`
        }}>
          <div style={{ fontSize: '18px' }}>
            {messageCount > 0 ? '💌' : '📭'}
          </div>
          <span style={{
            fontSize: '14px',
            fontWeight: '500',
            color: messageCount > 0 ? 'var(--primary)' : 'var(--muted)'
          }}>
            {messageCount || 0} 件のメッセージ
          </span>
        </div>
      </div>
    </Link>
  )
}