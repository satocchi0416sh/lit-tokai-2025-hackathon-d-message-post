'use client'

import Link from 'next/link'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useMentorsList } from '@/hooks/useMentorsList'

export default function Home() {
  const { mentors, messageCounts, loading } = useMentorsList()

  if (loading) {
    return <LoadingSpinner message="メンター情報を読み込み中..." />
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--paper-texture)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Paper board background with cork texture */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 25% 25%, rgba(212, 165, 116, 0.1) 1px, transparent 1px),
          radial-gradient(circle at 75% 75%, rgba(139, 115, 85, 0.08) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px, 60px 60px',
        opacity: 0.4
      }} />

      {/* Decorative corner flowers */}
      <div className="decorative-flower" style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        fontSize: '60px',
        opacity: 0.15,
        transform: 'rotate(15deg)',
        animation: 'flowerPetalDrift 8s ease-in-out infinite'
      }}>🌸</div>
      <div className="decorative-flower" style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        fontSize: '50px',
        opacity: 0.12,
        transform: 'rotate(-20deg)',
        animation: 'flowerPetalDrift 10s ease-in-out infinite 2s'
      }}>🌺</div>

      {/* Main graduation board container */}
      <div className="main-board" style={{
        maxWidth: '1400px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 5,
        backgroundColor: 'var(--background)',
        borderRadius: '20px',
        boxShadow: 'inset 0 0 50px rgba(139, 115, 85, 0.1), 0 8px 32px rgba(0, 0, 0, 0.12)',
        border: '8px solid #d4a574',
        minHeight: 'calc(100vh - 40px)',
        padding: '40px'
      }}>
        {/* Central graduation message */}
        <div style={{
          textAlign: 'center',
          marginBottom: '60px',
          position: 'relative'
        }}>
          {/* Decorative ribbon */}
          <div className="ribbon" style={{
            position: 'absolute',
            top: '-20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '200px',
            height: '40px',
            backgroundColor: '#d4a574',
            borderRadius: '20px',
            opacity: 0.9,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
            zIndex: 10
          }}>
            <span style={{
              color: 'white',
              fontSize: '14px',
              fontWeight: 'bold'
            }}>HTTP POST</span>
          </div>

          {/* Central congratulations message */}
          <div className="central-message" style={{
            marginTop: '40px',
            padding: '30px',
            backgroundColor: 'var(--card)',
            borderRadius: '20px',
            border: '3px dashed var(--primary)',
            boxShadow: '0 8px 24px rgba(139, 115, 85, 0.15)',
            maxWidth: '600px',
            margin: '40px auto 0',
            transform: 'rotate(-1deg)',
            animation: 'handWrittenAppear 1s ease-out'
          }}>
            <h1 className="congratulations-text congratulations-title" style={{
              color: 'var(--foreground)',
              fontSize: '36px',
              fontWeight: '700',
              marginBottom: '16px',
              letterSpacing: '-0.02em',
              transform: 'rotate(0.5deg)'
            }}>
              🎓 卒業おめでとうございます！ 🎓
            </h1>
            <p className="handwritten-text message-subtitle" style={{
              color: 'var(--muted)',
              fontSize: '18px',
              margin: '0',
              lineHeight: '1.8'
            }}>
              「声」で届く心のこもったメッセージをお聴きください
            </p>
          </div>

          {/* Admin link as paper note */}
          <Link
            href="/admin"
            className="admin-button"
            style={{
              display: 'inline-block',
              marginTop: '30px',
              padding: '12px 24px',
              backgroundColor: '#fff3cd',
              border: '2px solid #ffc107',
              borderRadius: '8px',
              textDecoration: 'none',
              color: '#856404',
              fontSize: '14px',
              fontWeight: 'bold',
              transform: 'rotate(2deg)',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'rotate(2deg) translateY(-3px) scale(1.05)'
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'rotate(2deg) translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)'
            }}
          >
            📝 管理画面
          </Link>
          <Link
            href="/send"
            className="send-button"
            style={{
              display: 'inline-block',
              marginTop: '30px',
              padding: '12px 24px',
              backgroundColor: '#fff3cd',
              border: '2px solid #ffc107',
              borderRadius: '8px',
              textDecoration: 'none',
              color: '#856404',
              fontSize: '14px',
              fontWeight: 'bold',
              transform: 'rotate(2deg)',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'rotate(2deg) translateY(-3px) scale(1.05)'
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'rotate(2deg) translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)'
            }}
          >
            📝 送る画面
          </Link>
        </div>

        {mentors.length === 0 ? (
          <div className="empty-state-container" style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: 'var(--card)',
            borderRadius: '20px',
            border: '2px dashed var(--border)',
            margin: '40px auto',
            maxWidth: '500px',
            transform: 'rotate(-0.5deg)'
          }}>
            <div style={{ fontSize: '80px', marginBottom: '20px', opacity: 0.3 }}>📝</div>
            <h3 className="empty-state-title" style={{
              color: 'var(--foreground)',
              fontSize: '24px',
              marginBottom: '12px',
              transform: 'rotate(0.3deg)'
            }}>
              まだメンターが登録されていません
            </h3>
            <p className="empty-state-text" style={{
              color: 'var(--muted)',
              fontSize: '16px',
              margin: 0,
              transform: 'rotate(-0.2deg)'
            }}>
              管理画面から卒業メンターを登録してください
            </p>
          </div>
        ) : (
          <div className="mentor-grid" style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '30px',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: '20px'
          }}>
            {mentors.map((mentor, index) => {
              const cardColors = ['var(--card-pink)', 'var(--card-blue)', 'var(--card-mint)', 'var(--card-lavender)', 'var(--card-peach)'];
              const rotations = ['-3deg', '2deg', '-1deg', '3deg', '-2deg', '1deg'];
              const cardColor = cardColors[index % cardColors.length];
              const rotation = rotations[index % rotations.length];

              return (
                <div
                  key={mentor.id}
                  className="message-stick mentor-card-wrapper"
                  style={{
                    '--rotation': rotation,
                    animation: `handWrittenAppear 0.8s ease-out ${index * 0.2}s both`,
                    zIndex: 2
                  } as React.CSSProperties}
                >
                  <Link href={`/mentors/${mentor.id}`} style={{ textDecoration: 'none' }}>
                    <div className="mentor-card" style={{
                      backgroundColor: cardColor,
                      borderRadius: '16px',
                      padding: '24px',
                      width: '280px',
                      minHeight: '160px',
                      border: '3px solid rgba(139, 115, 85, 0.2)',
                      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                      cursor: 'pointer',
                      position: 'relative',
                      transform: `rotate(${rotation})`,
                      transition: 'all 0.3s ease'
                    }}>
                      {/* Paper tape decoration */}
                      <div style={{
                        position: 'absolute',
                        top: '-8px',
                        left: '20px',
                        width: '50px',
                        height: '16px',
                        backgroundColor: 'rgba(255, 255, 255, 0.7)',
                        borderRadius: '2px',
                        transform: 'rotate(-10deg)',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                      }} />

                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{
                          width: '50px',
                          height: '50px',
                          borderRadius: '50%',
                          backgroundColor: mentor.photo_url ? 'transparent' : 'rgba(255, 255, 255, 0.5)',
                          backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          fontWeight: '600',
                          color: 'var(--foreground)',
                          marginRight: '12px',
                          border: '2px solid rgba(255, 255, 255, 0.8)'
                        }}>
                          {!mentor.photo_url && mentor.name.charAt(0)}
                        </div>

                        <div style={{ flex: 1 }}>
                          <h3 style={{
                            fontSize: '18px',
                            fontWeight: '700',
                            color: 'var(--foreground)',
                            marginBottom: '4px',
                            lineHeight: '1.2',
                            transform: 'rotate(-0.5deg)'
                          }} className="handwritten-text">
                            {mentor.name}へ
                          </h3>

                          {mentor.course && (
                            <div style={{
                              fontSize: '12px',
                              color: 'var(--muted)',
                              transform: 'rotate(0.3deg)'
                            }}>
                              {mentor.course}
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 12px',
                        backgroundColor: 'rgba(255, 255, 255, 0.6)',
                        borderRadius: '20px',
                        border: `1px solid rgba(139, 115, 85, 0.3)`,
                        transform: 'rotate(0.5deg)'
                      }}>
                        <div style={{ fontSize: '16px' }}>
                          {messageCounts[mentor.id] > 0 ? '💌' : '📪'}
                        </div>
                        <span style={{
                          fontSize: '13px',
                          fontWeight: '600',
                          color: messageCounts[mentor.id] > 0 ? 'var(--foreground)' : 'var(--muted)'
                        }} className="handwritten-text">
                          {messageCounts[mentor.id] || 0} 件のメッセージ
                        </span>
                      </div>

                      {/* Decorative sticker elements */}
                      <div style={{
                        position: 'absolute',
                        bottom: '12px',
                        right: '12px',
                        fontSize: '20px',
                        opacity: 0.4,
                        transform: 'rotate(15deg)'
                      }}>
                        {index % 2 === 0 ? '⭐' : '🌸'}
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Mobile responsive styles */
        @media (max-width: 768px) {
          /* Hide decorative elements */
          .decorative-flower {
            display: none !important;
          }
          
          /* Main board container */
          .main-board {
            padding: 20px !important;
            border-width: 4px !important;
            margin: 10px !important;
          }
          
          /* Ribbon */
          .ribbon {
            width: 150px !important;
            height: 35px !important;
            font-size: 12px !important;
          }
          
          /* Central message */
          .central-message {
            padding: 20px !important;
            margin: 30px auto 0 !important;
            transform: none !important;
          }
          
          .congratulations-title {
            font-size: 24px !important;
            transform: none !important;
          }
          
          .message-subtitle {
            font-size: 14px !important;
            line-height: 1.6 !important;
          }
          
          /* Admin button */
          .admin-button {
            transform: none !important;
            margin-top: 20px !important;
            padding: 10px 20px !important;
            font-size: 13px !important;
          }
          
          /* Mentor cards grid */
          .mentor-grid {
            gap: 15px !important;
            padding: 10px !important;
          }
          
          .mentor-card-wrapper {
            width: 100% !important;
            max-width: 320px !important;
          }
          
          .mentor-card {
            width: 100% !important;
            transform: none !important;
            margin: 0 !important;
            min-height: 140px !important;
          }
          
          .mentor-card:hover {
            transform: translateY(-2px) !important;
          }
          
          /* Mentor name */
          .mentor-card h3 {
            font-size: 16px !important;
          }
          
          /* Empty state */
          .empty-state-container {
            transform: none !important;
            padding: 40px 15px !important;
            margin: 20px auto !important;
          }
          
          .empty-state-title {
            font-size: 20px !important;
            transform: none !important;
          }
          
          .empty-state-text {
            font-size: 14px !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  )
}