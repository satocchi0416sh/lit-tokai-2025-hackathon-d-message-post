'use client'

import { useEffect, useState } from 'react'

import React from 'react'

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  color?: 'primary' | 'success' | 'warning' | 'info'
  formatter?: (value: number) => string
}

export default function StatCard({ 
  title, 
  value, 
  icon, 
  trend, 
  color = 'primary',
  formatter = (val) => val.toLocaleString()
}: StatCardProps) {
  const [animatedValue, setAnimatedValue] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
    const duration = 1000
    const steps = 30
    const increment = value / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        current = value
        clearInterval(timer)
      }
      setAnimatedValue(Math.floor(current))
    }, duration / steps)

    return () => clearInterval(timer)
  }, [value])

  const colorVariants = {
    primary: {
      background: 'var(--gradient-primary)',
      textColor: 'var(--primary)',
      bgColor: 'var(--accent)'
    },
    success: {
      background: 'var(--gradient-success)',
      textColor: 'var(--success)',
      bgColor: '#f0fdf4'
    },
    warning: {
      background: 'var(--gradient-warning)',
      textColor: 'var(--warning)',
      bgColor: '#fffbeb'
    },
    info: {
      background: 'var(--gradient-info)',
      textColor: 'var(--info)',
      bgColor: '#eff6ff'
    }
  }

  return (
    <div 
      className={`card-hover ${isVisible ? 'fade-in' : ''}`}
      style={{
        backgroundColor: 'var(--card)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        top: '-20px',
        right: '-20px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: colorVariants[color].background,
        opacity: 0.1,
        zIndex: 0
      }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: colorVariants[color].background,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {icon}
          </div>
          
          {trend && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '14px',
              fontWeight: '600',
              color: trend.isPositive ? 'var(--success)' : 'var(--error)'
            }}>
              <span>{trend.isPositive ? '↗️' : '↘️'}</span>
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>

        {/* Value */}
        <div className="count-up" style={{
          fontSize: '32px',
          fontWeight: '700',
          color: 'var(--foreground)',
          marginBottom: '4px',
          lineHeight: 1.2
        }}>
          {formatter(animatedValue)}
        </div>

        {/* Title */}
        <div style={{
          fontSize: '14px',
          color: 'var(--muted)',
          fontWeight: '500'
        }}>
          {title}
        </div>

        {/* Trend description */}
        {trend && (
          <div style={{
            fontSize: '12px',
            color: 'var(--muted)',
            marginTop: '8px'
          }}>
            前月比 {trend.isPositive ? '増加' : '減少'}
          </div>
        )}
      </div>
    </div>
  )
}