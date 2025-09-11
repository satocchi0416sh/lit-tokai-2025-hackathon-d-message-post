import { useMessages } from '@/hooks/useMessages'
import MessageList from './MessageList'

export default function MessageManagement() {
  const { messages, loading, deleteMessage } = useMessages()

  return (
    <div style={{
      backgroundColor: 'var(--card)',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      border: '1px solid var(--border)'
    }}>
      <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ 
          fontSize: '20px', 
          fontWeight: '600',
          color: 'var(--foreground)',
          margin: 0
        }}>
          メッセージ一覧 ({Array.isArray(messages) ? messages.length : 0}件)
        </h2>
      </div>

      <MessageList
        messages={Array.isArray(messages) ? messages : []}
        isLoading={loading}
        onDelete={deleteMessage}
      />
    </div>
  )
}