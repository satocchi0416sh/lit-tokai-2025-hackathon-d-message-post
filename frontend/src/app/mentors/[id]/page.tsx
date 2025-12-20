'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import ErrorMessage from '@/components/ui/ErrorMessage'
import EmptyState from '@/components/EmptyState'
import AudioPlayer from '@/components/AudioPlayer'
import AudioUploadForm from '@/components/AudioUploadForm'
import { useMentorDetail } from '@/hooks/useMentorDetail'

export default function MentorDetail() {
  const params = useParams()
  const router = useRouter()
  const [showUploadForm, setShowUploadForm] = useState(false)

  const { mentor, messages, loading, apiUrl, refetch } = useMentorDetail(params?.id as string)

  if (loading) {
    return <LoadingSpinner message="メンター情報を読み込み中..." />
  }

  if (!mentor) {
    return (
      <ErrorMessage
        message="メンターが見つかりません"
        onRetry={() => router.push('/')}
      />
    )
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--paper-texture)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Scrapbook paper background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          radial-gradient(circle at 30% 40%, rgba(212, 165, 116, 0.08) 2px, transparent 2px),
          radial-gradient(circle at 70% 80%, rgba(139, 115, 85, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px, 40px 40px',
        opacity: 0.3
      }} />

      {/* Decorative photo album corners */}
      <div className="decorative-corner" style={{
        position: 'absolute',
        top: '30px',
        right: '30px',
        fontSize: '40px',
        opacity: 0.1,
        transform: 'rotate(20deg)'
      }}>🎓</div>
      <div className="decorative-corner" style={{
        position: 'absolute',
        bottom: '30px',
        left: '30px',
        fontSize: '35px',
        opacity: 0.1,
        transform: 'rotate(-15deg)'
      }}>📸</div>

      {/* Main scrapbook page */}
      <div className="scrapbook-container" style={{
        maxWidth: '900px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 1,
        backgroundColor: 'var(--background)',
        borderRadius: '20px',
        boxShadow: 'inset 0 0 50px rgba(139, 115, 85, 0.08), 0 12px 40px rgba(0, 0, 0, 0.15)',
        border: '6px solid #d4a574',
        minHeight: 'calc(100vh - 40px)',
        padding: '30px',
        transform: 'rotate(-0.5deg)'
      }}>
        {/* Back button as sticky note */}
        <div className="back-button" style={{
          backgroundColor: '#fff3cd',
          border: '2px solid #ffc107',
          borderRadius: '8px',
          padding: '8px 16px',
          marginBottom: '24px',
          display: 'inline-block',
          transform: 'rotate(1deg)',
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          cursor: 'pointer'
        }}
          onClick={() => router.push('/')}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'rotate(1deg) translateY(-2px) scale(1.05)'
            e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.15)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'rotate(1deg) translateY(0) scale(1)'
            e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)'
          }}
        >
          <span style={{
            fontSize: '14px',
            fontWeight: 'bold',
            color: '#856404'
          }} className="handwritten-text">
            ← 寄せ書きボードに戻る
          </span>
        </div>

        {/* Photo album style mentor profile */}
        <div className="mentor-profile" style={{
          backgroundColor: 'var(--card)',
          borderRadius: '20px',
          padding: '40px',
          marginBottom: '32px',
          border: '4px solid rgba(212, 165, 116, 0.3)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
          animation: 'handWrittenAppear 0.8s ease-out',
          position: 'relative',
          transform: 'rotate(0.5deg)'
        }}>
          {/* Photo corner decorations */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            width: '20px',
            height: '20px',
            borderTop: '3px solid rgba(139, 115, 85, 0.3)',
            borderLeft: '3px solid rgba(139, 115, 85, 0.3)'
          }} />
          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '20px',
            height: '20px',
            borderTop: '3px solid rgba(139, 115, 85, 0.3)',
            borderRight: '3px solid rgba(139, 115, 85, 0.3)'
          }} />

          <div className="mentor-profile-content" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '30px'
          }}>
            {/* Polaroid-style photo */}
            <div style={{
              backgroundColor: 'white',
              padding: '8px 8px 20px 8px',
              borderRadius: '8px',
              boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
              transform: 'rotate(-3deg)',
              border: '1px solid #e5e5e5'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '4px',
                backgroundColor: mentor.photo_url ? 'transparent' : 'var(--card-pink)',
                backgroundImage: mentor.photo_url ? `url(${mentor.photo_url})` : 'none',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: '600',
                color: 'var(--foreground)'
              }}>
                {!mentor.photo_url && mentor.name.charAt(0)}
              </div>
            </div>

            <div className="mentor-info" style={{ 
              flex: 1
            }}>
              <h1 className="handwritten-text mentor-name" style={{
                fontSize: '28px',
                fontWeight: '700',
                color: 'var(--foreground)',
                marginBottom: '12px',
                lineHeight: '1.2',
                transform: 'rotate(-0.5deg)'
              }}>
                {mentor.name}
              </h1>

              <div style={{
                fontSize: '16px',
                color: 'var(--muted)',
                transform: 'rotate(0.3deg)'
              }} className="handwritten-text">
                {mentor.course && <div style={{ marginBottom: '4px' }}>{mentor.course}</div>}
                <div style={{
                  color: 'var(--primary)',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  backgroundColor: 'rgba(212, 165, 116, 0.2)',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  display: 'inline-block'
                }}>
                  🎓 2026年卒業予定
                </div>
              </div>
            </div>
          </div>

          {/* Handwritten congratulations message */}
          <div className="congratulations-box" style={{
            marginTop: '20px',
            padding: '16px',
            backgroundColor: 'rgba(212, 165, 116, 0.1)',
            borderRadius: '12px',
            border: '2px dashed rgba(212, 165, 116, 0.4)',
            transform: 'rotate(-0.3deg)',
            textAlign: 'center'
          }}>
            <p style={{
              color: 'var(--foreground)',
              fontSize: '18px',
              margin: 0,
              fontWeight: '600'
            }} className="handwritten-text congratulations-text">
              ✨ ご卒業おめでとうございます ✨
            </p>
          </div>
        </div>

        {/* Message collection section */}
        <div style={{
          backgroundColor: 'var(--card)',
          borderRadius: '20px',
          padding: '32px',
          border: '4px solid rgba(212, 165, 116, 0.3)',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
          animation: 'handWrittenAppear 1s ease-out 0.3s both',
          position: 'relative',
          transform: 'rotate(-0.3deg)'
        }}>
          {/* Scrapbook binding holes */}
          <div style={{
            position: 'absolute',
            left: '20px',
            top: '50px',
            bottom: '50px',
            width: '3px',
            backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 10px, rgba(212, 165, 116, 0.3) 10px, rgba(212, 165, 116, 0.3) 20px)'
          }} />

          <div className="messages-header" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '28px',
            paddingLeft: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                fontSize: '32px',
                animation: 'congratulationsSparkle 1.5s ease-out 1s both'
              }}>💌</div>
              <h2 className="handwritten-text messages-title" style={{
                fontSize: '26px',
                fontWeight: '700',
                color: 'var(--foreground)',
                margin: 0,
                transform: 'rotate(0.5deg)'
              }}>
                みんなからのメッセージ ({messages.length}件)
              </h2>
            </div>

            {/* Sticker-style upload button */}
            <div
              onClick={() => setShowUploadForm(!showUploadForm)}
              style={{
                backgroundColor: 'var(--card-mint)',
                border: '3px solid rgba(34, 197, 94, 0.4)',
                borderRadius: '16px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                transform: 'rotate(2deg)',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
                color: 'var(--foreground)'
              }}
              className="upload-button handwritten-text"
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'rotate(2deg) translateY(-2px) scale(1.05)'
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'rotate(2deg) translateY(0) scale(1)'
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)'
              }}
            >
              🎤 メッセージを送る
            </div>
          </div>

          {showUploadForm && (
            <AudioUploadForm
              mentorId={params?.id as string}
              apiUrl={apiUrl}
              onSuccess={() => {
                setShowUploadForm(false)
                refetch()
              }}
              onCancel={() => setShowUploadForm(false)}
            />
          )}

          {messages.length === 0 ? (
            <div className="empty-state" style={{
              textAlign: 'center',
              padding: '60px 20px',
              backgroundColor: 'rgba(245, 241, 232, 0.5)',
              borderRadius: '20px',
              border: '2px dashed rgba(212, 165, 116, 0.4)',
              margin: '20px',
              transform: 'rotate(0.5deg)'
            }}>
              <div style={{
                fontSize: '80px',
                marginBottom: '20px',
                opacity: 0.4,
                animation: 'float 3s ease-in-out infinite'
              }}>📮</div>
              <h3 style={{
                color: 'var(--foreground)',
                fontSize: '24px',
                marginBottom: '12px',
                transform: 'rotate(-0.3deg)'
              }} className="handwritten-text">
                まだメッセージが届いていません
              </h3>
              <p style={{
                color: 'var(--muted)',
                fontSize: '16px',
                margin: 0,
                transform: 'rotate(0.2deg)'
              }} className="handwritten-text">
                現役メンターからの心温まるメッセージを<br />
                お待ちください 💌
              </p>
            </div>
          ) : (
            <div className="message-container" style={{ paddingLeft: '20px' }}>
              {messages.map((message, index) => {
                const messageColors = ['var(--card-pink)', 'var(--card-blue)', 'var(--card-mint)', 'var(--card-lavender)', 'var(--card-peach)'];
                const rotations = ['-1deg', '1deg', '-0.5deg', '0.8deg', '-1.2deg'];
                const messageColor = messageColors[index % messageColors.length];
                const rotation = rotations[index % rotations.length];

                return (
                  <div
                    key={message.id}
                    style={{
                      '--rotation': rotation,
                      animation: `handWrittenAppear 0.6s ease-out ${index * 0.15}s both`,
                      marginBottom: '20px'
                    } as React.CSSProperties}
                    className="message-stick"
                  >
                    <div className="message-card" style={{
                      backgroundColor: messageColor,
                      borderRadius: '16px',
                      padding: '20px',
                      border: '3px solid rgba(139, 115, 85, 0.2)',
                      boxShadow: '0 6px 12px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                      transform: `rotate(${rotation})`,
                      position: 'relative',
                      transition: 'all 0.3s ease'
                    }}>
                      {/* Paper tape decoration */}
                      <div style={{
                        position: 'absolute',
                        top: '-6px',
                        left: '30px',
                        width: '40px',
                        height: '12px',
                        backgroundColor: 'rgba(255, 255, 255, 0.8)',
                        borderRadius: '2px',
                        transform: 'rotate(-8deg)',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                      }} />

                      <AudioPlayer
                        message={message}
                        apiUrl={apiUrl}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style jsx global>{`
        @keyframes sakuraFloat {
          0%, 100% { 
            transform: translateY(0px) rotate(0deg); 
            opacity: 0.05;
          }
          50% { 
            transform: translateY(-15px) rotate(10deg); 
            opacity: 0.08;
          }
        }
        
        @keyframes slideInFromTop {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideInFromBottom {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes messageCardSlide {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        /* Mobile responsive styles */
        @media (max-width: 768px) {
          /* Hide decorative elements on mobile */
          .decorative-corner {
            display: none !important;
          }
          
          /* Adjust main container */
          .scrapbook-container {
            padding: 15px !important;
            transform: none !important;
            border-width: 3px !important;
            margin: 10px !important;
          }
          
          /* Profile section */
          .mentor-profile {
            padding: 20px !important;
          }
          
          .mentor-profile-content {
            flex-direction: column !important;
            gap: 15px !important;
            text-align: center !important;
          }
          
          .mentor-name {
            font-size: 22px !important;
            transform: none !important;
          }
          
          .mentor-info {
            text-align: center !important;
          }
          
          /* Messages section */
          .messages-header {
            flex-direction: column !important;
            gap: 15px !important;
            padding-left: 10px !important;
            align-items: center !important;
          }
          
          .messages-title {
            font-size: 20px !important;
            transform: none !important;
            text-align: center !important;
          }
          
          .upload-button {
            width: 100% !important;
            max-width: 250px !important;
            transform: none !important;
          }
          
          /* Message cards */
          .message-container {
            padding-left: 10px !important;
            padding-right: 10px !important;
          }
          
          .message-card {
            transform: none !important;
            margin: 10px 0 !important;
          }
          
          /* Empty state */
          .empty-state {
            padding: 30px 15px !important;
            margin: 10px !important;
          }
          
          /* Back button */
          .back-button {
            transform: none !important;
            width: calc(100% - 20px) !important;
            text-align: center !important;
          }
          
          /* Congratulations message */
          .congratulations-box {
            transform: none !important;
            margin-top: 15px !important;
            padding: 12px !important;
            font-size: 16px !important;
          }
        }
      `}</style>
    </div>
  )
}