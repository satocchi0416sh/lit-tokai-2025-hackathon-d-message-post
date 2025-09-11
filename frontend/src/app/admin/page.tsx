'use client'

import { useState } from 'react'
import { TabType } from '@/types/common'
import MentorManagement from './components/MentorManagement'
import MessageManagement from './components/MessageManagement'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<TabType>('mentors')

  return (
    <div style={{ 
      minHeight: '100vh',
      backgroundColor: 'var(--background)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '700',
            color: 'var(--foreground)',
            marginBottom: '8px'
          }}>
            卒業メンター管理
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '16px' }}>
            卒業するメンターの情報を管理できます
          </p>
        </header>

        {/* タブ切り替え */}
        <div style={{ 
          marginBottom: '32px',
          borderBottom: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', gap: '0' }}>
            <button
              onClick={() => setActiveTab('mentors')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'mentors' ? '2px solid var(--primary)' : '2px solid transparent',
                color: activeTab === 'mentors' ? 'var(--primary)' : 'var(--muted)',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              メンター管理
            </button>
            <button
              onClick={() => setActiveTab('messages')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'messages' ? '2px solid var(--primary)' : '2px solid transparent',
                color: activeTab === 'messages' ? 'var(--primary)' : 'var(--muted)',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              メッセージ管理
            </button>
          </div>
        </div>

        {/* タブコンテンツ */}
        {activeTab === 'mentors' && <MentorManagement />}
        {activeTab === 'messages' && <MessageManagement />}
      </div>
    </div>
  )
}