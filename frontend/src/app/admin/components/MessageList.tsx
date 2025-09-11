import { Message } from '@/types/common'

interface MessageListProps {
  messages: Message[]
  isLoading: boolean
  onDelete: (messageId: number, originalFilename: string) => Promise<boolean>
}

export default function MessageList({ 
  messages, 
  isLoading, 
  onDelete 
}: MessageListProps) {
  if (isLoading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
        読み込み中...
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
        メッセージがありません
      </div>
    )
  }

  return (
    <div style={{ padding: '0' }}>
      {messages.map((message, index) => (
        <div
          key={message.id}
          style={{
            padding: '20px 24px',
            borderBottom: index === messages.length - 1 ? 'none' : '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              marginBottom: '8px' 
            }}>
              <h3 style={{ 
                fontSize: '16px', 
                fontWeight: '600', 
                color: 'var(--foreground)',
                margin: 0
              }}>
                {message.original_filename || 'Unknown file'}
              </h3>
              {message.mentor && (
                <span style={{
                  backgroundColor: '#dbeafe',
                  color: 'var(--primary)',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '500'
                }}>
                  {message.mentor.name}
                </span>
              )}
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '16px', 
              color: 'var(--muted)', 
              fontSize: '14px' 
            }}>
              <span>
                {new Date(message.uploaded_at).toLocaleDateString('ja-JP', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              <span>
                {message.file_size ? (message.file_size / 1024 / 1024).toFixed(1) : '0'}MB
              </span>
              {message.mentor?.course && (
                <span>
                  {message.mentor.course}
                </span>
              )}
            </div>
            
            <div style={{ marginTop: '8px' }}>
              <audio 
                controls 
                preload="none"
                style={{
                  width: '300px',
                  height: '32px'
                }}
              >
                <source src={`http://localhost:3001${message.audio_file_path}`} />
                お使いのブラウザは音声の再生をサポートしていません。
              </audio>
            </div>
          </div>
          
          <button
            onClick={() => onDelete(message.id, message.original_filename || 'Unknown file')}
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
      ))}
    </div>
  )
}