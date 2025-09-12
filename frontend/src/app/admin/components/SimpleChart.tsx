'use client'

import { useEffect, useState } from 'react'

interface ChartData {
  label: string
  value: number
  color: string
}

interface SimpleChartProps {
  data: ChartData[]
  type: 'bar' | 'doughnut'
  title: string
  className?: string
}

export default function SimpleChart({ data, type, title, className }: SimpleChartProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className={className} style={{
        backgroundColor: 'var(--card)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        minHeight: '300px'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          color: 'var(--foreground)',
          marginBottom: '24px'
        }}>
          {title}
        </h3>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '200px',
          backgroundColor: 'var(--secondary)',
          borderRadius: '8px',
          color: 'var(--muted)',
          fontSize: '14px'
        }}>
          データがありません
        </div>
      </div>
    )
  }

  if (type === 'doughnut') {
    return <DoughnutChart data={data} title={title} isVisible={isVisible} className={className} />
  }

  return <BarChart data={data} title={title} isVisible={isVisible} className={className} />
}

function DoughnutChart({ data, title, isVisible, className }: { 
  data: ChartData[]
  title: string
  isVisible: boolean
  className?: string 
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let currentAngle = 0

  return (
    <div className={className} style={{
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
        marginBottom: '24px',
        textAlign: 'center'
      }}>
        {title}
      </h3>
      
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
        justifyContent: 'center'
      }}>
        {/* Chart */}
        <div style={{ position: 'relative' }}>
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle
              cx="80"
              cy="80"
              r="60"
              fill="none"
              stroke="var(--border)"
              strokeWidth="20"
            />
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100
              const angle = (percentage / 100) * 360
              const startAngle = currentAngle
              currentAngle += angle

              const x1 = 80 + 60 * Math.cos((startAngle - 90) * Math.PI / 180)
              const y1 = 80 + 60 * Math.sin((startAngle - 90) * Math.PI / 180)
              const x2 = 80 + 60 * Math.cos((startAngle + angle - 90) * Math.PI / 180)
              const y2 = 80 + 60 * Math.sin((startAngle + angle - 90) * Math.PI / 180)
              
              const largeArcFlag = angle > 180 ? 1 : 0

              return (
                <path
                  key={index}
                  d={`M 80 80 L ${x1} ${y1} A 60 60 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                  fill={item.color}
                  opacity={isVisible ? 0.8 : 0}
                  style={{
                    transition: `opacity 0.6s ease ${index * 0.1}s`,
                    cursor: 'pointer'
                  }}
                />
              )
            })}
            
            {/* Center hole */}
            <circle cx="80" cy="80" r="30" fill="var(--card)" />
            
            {/* Center text */}
            <text
              x="80"
              y="76"
              textAnchor="middle"
              style={{
                fontSize: '14px',
                fontWeight: '600',
                fill: 'var(--foreground)'
              }}
            >
              合計
            </text>
            <text
              x="80"
              y="90"
              textAnchor="middle"
              style={{
                fontSize: '18px',
                fontWeight: '700',
                fill: 'var(--foreground)'
              }}
            >
              {total}
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.map((item, index) => (
            <div
              key={index}
              className="fade-in"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                animationDelay: `${index * 0.1}s`
              }}
            >
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: item.color
              }} />
              <span style={{
                fontSize: '14px',
                color: 'var(--foreground)',
                fontWeight: '500'
              }}>
                {item.label}
              </span>
              <span style={{
                fontSize: '14px',
                color: 'var(--muted)',
                marginLeft: 'auto'
              }}>
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function BarChart({ data, title, isVisible, className }: { 
  data: ChartData[]
  title: string
  isVisible: boolean
  className?: string 
}) {
  const maxValue = Math.max(...data.map(item => item.value))

  return (
    <div className={className} style={{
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
        marginBottom: '24px'
      }}>
        {title}
      </h3>
      
      <div style={{
        display: 'flex',
        alignItems: 'end',
        gap: '16px',
        height: '200px',
        padding: '20px 0'
      }}>
        {data.map((item, index) => {
          const height = (item.value / maxValue) * 160
          
          return (
            <div
              key={index}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
                gap: '8px'
              }}
            >
              {/* Bar */}
              <div style={{
                width: '100%',
                maxWidth: '40px',
                height: `${isVisible ? height : 0}px`,
                backgroundColor: item.color,
                borderRadius: '4px 4px 0 0',
                transition: `height 0.8s ease ${index * 0.1}s`,
                position: 'relative',
                display: 'flex',
                alignItems: 'end',
                justifyContent: 'center',
                paddingBottom: '8px'
              }}>
                {/* Value label */}
                <span style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'white',
                  opacity: isVisible ? 1 : 0,
                  transition: `opacity 0.3s ease ${index * 0.1 + 0.5}s`
                }}>
                  {item.value}
                </span>
              </div>
              
              {/* Label */}
              <span style={{
                fontSize: '12px',
                color: 'var(--muted)',
                textAlign: 'center',
                fontWeight: '500'
              }}>
                {item.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}