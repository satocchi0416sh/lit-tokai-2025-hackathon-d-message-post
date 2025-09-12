'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BarChart3, Users, MessageCircle, GraduationCap, User } from 'lucide-react'

export default function Sidebar() {
  return (
    <aside style={{
      width: '280px',
      minHeight: '100vh',
      backgroundColor: 'var(--card)',
      borderRight: '1px solid var(--border)',
      padding: '24px 0',
      position: 'sticky',
      top: 0
    }}>
      {/* Logo/Header */}
      <div style={{
        padding: '0 24px 32px 24px',
        borderBottom: '1px solid var(--border)',
        marginBottom: '24px'
      }}>
        <div style={{
          background: 'var(--gradient-primary)',
          color: 'white',
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '12px'
        }}>
          <GraduationCap size={20} />
        </div>
        <h2 style={{
          fontSize: '18px',
          fontWeight: '700',
          color: 'var(--foreground)',
          margin: '0 0 4px 0'
        }}>
          管理パネル
        </h2>
        <p style={{
          fontSize: '14px',
          color: 'var(--muted)',
          margin: 0
        }}>
          卒業メンター管理システム
        </p>
      </div>

      {/* Navigation Menu */}
      <nav style={{ padding: '0 12px' }}>
        <SidebarLink
          href="/admin"
          icon={<BarChart3 size={18} />}
          label="ダッシュボード"
        />
        <SidebarLink
          href="/admin/mentors"
          icon={<Users size={18} />}
          label="メンター管理"
        />
        <SidebarLink
          href="/admin/messages"
          icon={<MessageCircle size={18} />}
          label="メッセージ管理"
        />
      </nav>

      {/* Bottom Section */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '24px',
        right: '24px',
        padding: '16px',
        backgroundColor: 'var(--secondary)',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '8px'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'var(--gradient-info)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <User size={16} />
          </div>
          <div>
            <div style={{
              fontSize: '14px',
              fontWeight: '600',
              color: 'var(--foreground)'
            }}>
              管理者
            </div>
            <div style={{
              fontSize: '12px',
              color: 'var(--muted)'
            }}>
              admin@example.com
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

interface SidebarLinkProps {
  href: string
  icon: React.ReactNode
  label: string
}

function SidebarLink({ href, icon, label }: SidebarLinkProps) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <Link
      href={href}
      className="slide-in-left"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        padding: '12px 16px',
        margin: '2px 0',
        backgroundColor: isActive ? 'var(--accent)' : 'transparent',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: isActive ? '600' : '500',
        color: isActive ? 'var(--primary)' : 'var(--foreground)',
        textDecoration: 'none',
        transition: 'all 0.2s ease'
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'var(--secondary)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'transparent'
        }
      }}
    >
{icon}
      {label}
    </Link>
  )
}