import { useState } from 'react'
import axios from 'axios'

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
      backgroundColor: '#f8fafc',
      border: '1px solid #e2e8f0',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '24px'
    }}>
      <h3 style={{ 
        fontSize: '18px', 
        fontWeight: '600', 
        color: '#1e293b', 
        margin: '0 0 16px 0' 
      }}>
        音声メッセージをアップロード
      </h3>
      
      <input
        type="file"
        accept="audio/*"
        onChange={handleAudioUpload}
        disabled={uploading}
        style={{
          width: '100%',
          padding: '12px',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          fontSize: '14px',
          backgroundColor: 'white',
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
        color: '#64748b' 
      }}>
        対応形式: MP3, WAV, OGG, M4A など（最大10MB）
      </div>
      
      <button
        onClick={onCancel}
        disabled={uploading}
        style={{
          marginTop: '16px',
          backgroundColor: 'transparent',
          color: '#64748b',
          border: '1px solid #d1d5db',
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