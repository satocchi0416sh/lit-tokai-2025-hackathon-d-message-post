import { useState } from 'react'
import { useMentors } from '@/hooks/useMentors'
import { Mentor, MentorFormData } from '@/types/common'
import MentorForm from './MentorForm'
import MentorList from './MentorList'

export default function MentorManagement() {
  const [showForm, setShowForm] = useState(false)
  const {
    mentors,
    editingMentor,
    setEditingMentor,
    loading,
    createMentor,
    updateMentor,
    deleteMentor
  } = useMentors()

  const handleFormSubmit = async (formData: MentorFormData) => {
    const success = editingMentor 
      ? await updateMentor(editingMentor.id, formData)
      : await createMentor(formData)
    
    if (success) {
      setEditingMentor(null)
      setShowForm(false)
    }
    return success
  }

  const handleEdit = (mentor: Mentor) => {
    setEditingMentor(mentor)
    setShowForm(true)
  }

  const handleCancel = () => {
    setEditingMentor(null)
    setShowForm(false)
  }

  const handleNewMentor = () => {
    setEditingMentor(null)
    setShowForm(true)
  }

  return (
    <>
      <div style={{ marginBottom: '32px' }}>
        <button
          onClick={() => {
            if (showForm && editingMentor) {
              handleCancel()
            } else {
              setShowForm(!showForm)
              if (!showForm) handleNewMentor()
            }
          }}
          style={{
            backgroundColor: showForm ? '#ef4444' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          {showForm ? '✕ キャンセル' : '＋ 新規登録'}
        </button>
      </div>

      {showForm && (
        <MentorForm
          editingMentor={editingMentor}
          onSubmit={handleFormSubmit}
          onCancel={handleCancel}
          isLoading={loading}
        />
      )}

      <div style={{
        backgroundColor: 'var(--card)',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
        border: '1px solid var(--border)'
      }}>
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ 
            fontSize: '20px', 
            fontWeight: '600',
            color: 'var(--foreground)',
            margin: 0
          }}>
            登録済みメンター ({Array.isArray(mentors) ? mentors.length : 0}名)
          </h2>
        </div>

        <MentorList
          mentors={Array.isArray(mentors) ? mentors : []}
          isLoading={loading}
          onEdit={handleEdit}
          onDelete={deleteMentor}
        />
      </div>
    </>
  )
}