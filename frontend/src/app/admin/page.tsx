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
      backgroundColor: '#f8fafc',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '700',
            color: '#1e293b',
            marginBottom: '8px'
          }}>
            卒業メンター管理
          </h1>
          <p style={{ color: '#64748b', fontSize: '16px' }}>
            卒業するメンターの情報を管理できます
          </p>
        </header>

        {/* タブ切り替え */}
        <div style={{ 
          marginBottom: '32px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', gap: '0' }}>
            <button
              onClick={() => setActiveTab('mentors')}
              style={{
                padding: '12px 24px',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: activeTab === 'mentors' ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === 'mentors' ? '#3b82f6' : '#64748b',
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
                borderBottom: activeTab === 'messages' ? '2px solid #3b82f6' : '2px solid transparent',
                color: activeTab === 'messages' ? '#3b82f6' : '#64748b',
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