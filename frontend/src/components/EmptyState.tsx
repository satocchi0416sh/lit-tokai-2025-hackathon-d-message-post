interface EmptyStateProps {
  icon?: string
  title: string
  description: string
}

export default function EmptyState({ 
  icon = "📝", 
  title, 
  description 
}: EmptyStateProps) {
  return (
    <div style={{ 
      textAlign: 'center',
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '60px 20px',
      border: '1px solid #e2e8f0',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{ 
        color: '#1e293b', 
        fontSize: '18px', 
        fontWeight: '600', 
        marginBottom: '8px' 
      }}>
        {title}
      </h3>
      <p style={{ color: '#64748b', fontSize: '14px' }}>
        {description}
      </p>
    </div>
  )
}