import { useState } from 'react'
import axios from 'axios'
import AudioStreamingRecorder from './AudioStreamingRecorder'

interface AudioUploadFormProps {
  mentorId: string
  apiUrl: string
  onSuccess: () => void
  onCancel: () => void
}

export default function AudioUploadForm({ 
  mentorId, 
  apiUrl, 
  onSuccess, 
  onCancel 
}: AudioUploadFormProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadMethod, setUploadMethod] = useState<'file' | 'streaming'>('streaming')

  const handleAudioUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // 音声ファイルかチェック
    if (!file.type.startsWith('audio/')) {
      alert('音声ファイルを選択してください')
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('audio', file)
    formData.append('mentor_id', mentorId)

    try {
      await axios.post(`${apiUrl}/api/messages`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      alert('音声メッセージをアップロードしました')
      onSuccess()
    } catch (error) {
      console.error('Error uploading audio:', error)
      alert('アップロードに失敗しました')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div style={{
      backgroundColor: 'var(--secondary)',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '24px'
    }}>
      <h3 style={{ 
        fontSize: '18px', 
        fontWeight: '600', 
        color: 'var(--foreground)', 
        margin: '0 0 16px 0' 
      }}>
        音声メッセージを送る
      </h3>

      {/* Upload method selector */}
      <div style={{ 
        marginBottom: '20px',
        display: 'flex',
        gap: '12px',
        padding: '4px',
        backgroundColor: 'var(--accent)',
        borderRadius: '8px'
      }}>
        <button
          onClick={() => setUploadMethod('streaming')}
          style={{
            flex: 1,
            padding: '8px 16px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            backgroundColor: uploadMethod === 'streaming' ? 'var(--card)' : 'transparent',
            color: uploadMethod === 'streaming' ? 'var(--foreground)' : 'var(--muted)',
            boxShadow: uploadMethod === 'streaming' ? '0 1px 2px rgba(0, 0, 0, 0.05)' : 'none'
          }}
        >
          🎤 リアルタイム録音
        </button>
        <button
          onClick={() => setUploadMethod('file')}
          style={{
            flex: 1,
            padding: '8px 16px',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer',
            backgroundColor: uploadMethod === 'file' ? 'var(--card)' : 'transparent',
            color: uploadMethod === 'file' ? 'var(--foreground)' : 'var(--muted)',
            boxShadow: uploadMethod === 'file' ? '0 1px 2px rgba(0, 0, 0, 0.05)' : 'none'
          }}
        >
          📁 ファイル選択
        </button>
      </div>

      {uploadMethod === 'streaming' ? (
        <AudioStreamingRecorder
          mentorId={mentorId}
          apiUrl={apiUrl}
          onUploadComplete={() => {
            alert('音声メッセージを送信しました')
            onSuccess()
          }}
          onError={(error) => {
            console.error('Streaming error:', error)
            alert('録音に失敗しました: ' + error.message)
          }}
          disabled={uploading}
        />
      ) : (
        <div>
          <input
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            disabled={uploading}
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: 'var(--card)',
              color: 'var(--foreground)',
              cursor: uploading ? 'not-allowed' : 'pointer'
            }}
          />
          
          {uploading && (
            <div style={{ 
              marginTop: '12px', 
              color: '#059669', 
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{ 
                width: '16px', 
                height: '16px', 
                border: '2px solid #059669', 
                borderTop: '2px solid transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              アップロード中...
            </div>
          )}
          
          <div style={{ 
            marginTop: '12px', 
            fontSize: '12px', 
            color: 'var(--muted)' 
          }}>
            対応形式: MP3, WAV, OGG, M4A など（最大10MB）
          </div>
        </div>
      )}
      
      <button
        onClick={onCancel}
        disabled={uploading}
        style={{
          marginTop: '16px',
          backgroundColor: 'transparent',
          color: 'var(--muted)',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          padding: '8px 16px',
          fontSize: '12px',
          cursor: uploading ? 'not-allowed' : 'pointer',
          opacity: uploading ? 0.6 : 1
        }}
      >
        キャンセル
      </button>
    </div>
  )
}