'use client'

import { useMentors } from '@/hooks/useMentors'
import { useMessages } from '@/hooks/useMessages'
import StatCard from './StatCard'
import SimpleChart from './SimpleChart'
import { Users, UserCheck, MessageCircle, Clock, Activity } from 'lucide-react'

export default function Dashboard() {
  const { mentors } = useMentors()
  const { messages } = useMessages()

  // Real data only
  const mentorCount = Array.isArray(mentors) ? mentors.length : 0
  const messageCount = Array.isArray(messages) ? messages.length : 0
  const activeMentors = mentorCount // All mentors are considered active
  
  // Calculate average message duration from actual data
  const avgMessageLength = Array.isArray(messages) && messages.length > 0 
    ? Math.round(messages.reduce((sum, msg) => sum + (msg.duration || 0), 0) / messages.length)
    : 0

  // Real chart data based on actual messages
  const messageTimeData = Array.isArray(messages) ? 
    ['月', '火', '水', '木', '金', '土', '日'].map((day, index) => ({
      label: day,
      value: messages.filter(msg => {
        const date = new Date(msg.uploaded_at)
        return date.getDay() === index
      }).length,
      color: 'var(--primary)'
    })) : []

  // Real mentor distribution data
  const mentorDistributionData = mentorCount > 0 ? [
    { label: '登録済み', value: mentorCount, color: 'var(--success)' }
  ] : []

  return (
    <div style={{
      padding: '32px',
      maxWidth: '1200px',
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: 'var(--foreground)',
          marginBottom: '8px'
        }}>
          ダッシュボード
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'var(--muted)'
        }}>
          システム全体の統計情報とメトリクス
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        <StatCard
          title="総メンター数"
          value={mentorCount}
          icon={<Users size={20} />}
          color="primary"
        />
        
        <StatCard
          title="アクティブメンター"
          value={activeMentors}
          icon={<UserCheck size={20} />}
          color="success"
        />
        
        <StatCard
          title="総メッセージ数"
          value={messageCount}
          icon={<MessageCircle size={20} />}
          color="info"
        />
        
        <StatCard
          title="平均メッセージ長"
          value={avgMessageLength}
          icon={<Clock size={20} />}
          color="warning"
          formatter={(val) => val > 0 ? `${val}秒` : '未計測'}
        />
      </div>

      {/* Charts Section */}
      {(messageTimeData.length > 0 || mentorDistributionData.length > 0) && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px',
          marginBottom: '32px'
        }}>
          {messageTimeData.length > 0 && (
            <SimpleChart
              data={messageTimeData}
              type="bar"
              title="週間メッセージ投稿数"
              className="fade-in"
            />
          )}
          
          {mentorDistributionData.length > 0 && (
            <SimpleChart
              data={mentorDistributionData}
              type="doughnut"
              title="メンター登録状況"
              className="fade-in"
            />
          )}
        </div>
      )}

      {/* Recent Activity */}
      <div style={{
        backgroundColor: 'var(--card)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: 'var(--foreground)',
          marginBottom: '16px'
        }}>
          最新のアクティビティ
        </h3>
        
        {Array.isArray(messages) && messages.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.slice(0, 3).map((message) => (
              <div
                key={message.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: 'var(--secondary)',
                  borderRadius: '8px'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white'
                }}>
                  <Activity size={12} />
                </div>
                <span style={{ color: 'var(--foreground)', flex: 1 }}>
                  {message.mentor?.name || '匿名'} へのメッセージが投稿されました
                </span>
                <span style={{ color: 'var(--muted)', fontSize: '14px' }}>
                  {new Date(message.uploaded_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '80px',
            backgroundColor: 'var(--secondary)',
            borderRadius: '8px',
            color: 'var(--muted)'
          }}>
            まだアクティビティがありません
          </div>
        )}
      </div>
    </div>
  )
}