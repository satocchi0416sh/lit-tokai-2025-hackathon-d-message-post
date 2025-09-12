'use client'

import Sidebar from './components/Sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ 
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: 'var(--background)'
    }}>
      <Sidebar />
      
      <main style={{ 
        flex: 1,
        backgroundColor: 'var(--background)',
        overflow: 'auto'
      }}>
        {children}
      </main>
    </div>
  )
}