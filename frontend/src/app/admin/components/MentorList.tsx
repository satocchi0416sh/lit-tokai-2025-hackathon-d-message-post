import { Mentor } from '@/types/common'

interface MentorListProps {
  mentors: Mentor[]
  isLoading: boolean
  onEdit: (mentor: Mentor) => void
  onDelete: (mentorId: number, mentorName: string) => Promise<boolean>
}

export default function MentorList({ 
  mentors, 
  isLoading, 
  onEdit, 
  onDelete 
}: MentorListProps) {
  if (isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
        読み込み中...
      </div>
    )
  }

  // Ensure mentors is an array
  if (!Array.isArray(mentors)) {
    console.error('MentorList: mentors prop is not an array:', mentors)
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#dc2626' }}>
        データの読み込みエラーが発生しました
      </div>
    )
  }

  if (mentors.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
        まだメンターが登録されていません
      </div>
    )
  }

  return (
    <div style={{ padding: '0' }}>
      {mentors.map((mentor, index) => (
        <div
          key={mentor.id}
          style={{
            padding: '20px 24px',
            borderBottom: index === mentors.length - 1 ? 'none' : '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '8px',
            backgroundColor: mentor.photo_url ? 'transparent' : 'var(--secondary)',
            backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: '600',
            color: 'var(--muted)'
          }}>
            {!mentor.photo_url && mentor.name.charAt(0)}
          </div>
          
          <div style={{ flex: 1 }}>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              color: 'var(--foreground)',
              margin: '0 0 4px 0'
            }}>
              {mentor.name}
            </h3>
            <div style={{ fontSize: '14px', color: 'var(--muted)' }}>
              {mentor.course && <span>{mentor.course}</span>}
              <span style={{ marginLeft: '12px', fontSize: '12px', color: '#059669' }}>
                2026年卒業予定
              </span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => onEdit(mentor)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#f59e0b',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#d97706'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f59e0b'}
            >
              編集
            </button>
            <button
              onClick={() => onDelete(mentor.id, mentor.name)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                fontWeight: '500',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
            >
              削除
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}