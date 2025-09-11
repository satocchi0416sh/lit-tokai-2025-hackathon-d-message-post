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
      backgroundColor: 'var(--card)',
      borderRadius: '12px',
      padding: '60px 20px',
      border: '1px solid var(--border)',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{ 
        color: 'var(--foreground)', 
        fontSize: '18px', 
        fontWeight: '600', 
        marginBottom: '8px' 
      }}>
        {title}
      </h3>
      <p style={{ color: 'var(--muted)', fontSize: '14px' }}>
        {description}
      </p>
    </div>
  )
}