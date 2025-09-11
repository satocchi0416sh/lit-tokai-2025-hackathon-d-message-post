import { useState, useEffect } from 'react'
import { Mentor, MentorFormData } from '@/types/common'

interface MentorFormProps {
  editingMentor: Mentor | null
  onSubmit: (data: MentorFormData) => Promise<boolean>
  onCancel: () => void
  isLoading: boolean
}

export default function MentorForm({ 
  editingMentor, 
  onSubmit, 
  onCancel, 
  isLoading 
}: MentorFormProps) {
  const [formData, setFormData] = useState<MentorFormData>({
    name: '',
    course: '',
    photo_url: ''
  })

  useEffect(() => {
    if (editingMentor) {
      setFormData({
        name: editingMentor.name,
        course: editingMentor.course || '',
        photo_url: editingMentor.photo_url || ''
      })
    } else {
      setFormData({
        name: '',
        course: '',
        photo_url: ''
      })
    }
  }, [editingMentor])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const success = await onSubmit(formData)
    if (success) {
      setFormData({ name: '', course: '', photo_url: '' })
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div style={{
      backgroundColor: 'var(--card)',
      borderRadius: '12px',
      padding: '32px',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
      marginBottom: '32px',
      border: '1px solid var(--border)'
    }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: '600',
        color: 'var(--foreground)',
        marginBottom: '24px'
      }}>
        {editingMentor ? 'メンター情報を編集' : '新しいメンターを登録'}
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '20px' 
        }}>
          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '14px', 
              fontWeight: '500', 
              color: 'var(--foreground)', 
              marginBottom: '6px' 
            }}>
              名前 *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                opacity: isLoading ? 0.6 : 1
              }}
            />
          </div>

          <div>
            <label style={{ 
              display: 'block', 
              fontSize: '14px', 
              fontWeight: '500', 
              color: 'var(--foreground)', 
              marginBottom: '6px' 
            }}>
              コース
            </label>
            <input
              type="text"
              name="course"
              value={formData.course}
              onChange={handleInputChange}
              placeholder="例: Unityゲームプログラミングコース"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                opacity: isLoading ? 0.6 : 1
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '14px', 
              fontWeight: '500', 
              color: 'var(--foreground)', 
              marginBottom: '6px' 
            }}>
              写真URL
            </label>
            <input
              type="url"
              name="photo_url"
              value={formData.photo_url}
              onChange={handleInputChange}
              placeholder="https://example.com/photo.jpg"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                opacity: isLoading ? 0.6 : 1
              }}
            />
          </div>
        </div>

        <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: editingMentor ? '#f59e0b' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.6 : 1
            }}
          >
            {isLoading ? '処理中...' : (editingMentor ? '更新する' : '登録する')}
          </button>
          {editingMentor && (
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              style={{
                backgroundColor: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1
              }}
            >
              キャンセル
            </button>
          )}
        </div>
      </form>
    </div>
  )
}