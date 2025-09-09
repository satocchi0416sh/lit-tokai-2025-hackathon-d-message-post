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
          backgroundColor: messageCount > 0 ? '#f0f9ff' : '#f8fafc',
          borderRadius: '8px',
          border: `1px solid ${messageCount > 0 ? '#e0f2fe' : '#e2e8f0'}`
        }}>
          <div style={{ fontSize: '18px' }}>
            {messageCount > 0 ? '💌' : '📭'}
          </div>
          <span style={{
            fontSize: '14px',
            fontWeight: '500',
            color: messageCount > 0 ? '#0369a1' : '#64748b'
          }}>
            {messageCount || 0} 件のメッセージ
          </span>
        </div>
      </div>
    </Link>
  )
}