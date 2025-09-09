import { useState, useEffect } from 'react'
import axios from 'axios'
import { Mentor, MentorFormData } from '@/types/common'
import { useAPI } from './useAPI'

export const useMentors = () => {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null)
  const { apiCall, loading, API_URL } = useAPI()

  const fetchMentors = async () => {
    await apiCall(
      () => axios.get(`${API_URL}/api/mentors`),
      (response) => {
        console.log('Mentors API response:', response.data)
        // Handle both direct array and nested data structure
        const mentorsData = Array.isArray(response.data) 
          ? response.data 
          : response.data?.data || []
        setMentors(mentorsData)
      },
      (error) => {
        console.error('Error fetching mentors:', error)
        setMentors([]) // Set empty array on error
      }
    )
  }

  const createMentor = async (data: MentorFormData) => {
    const success = await apiCall(
      () => axios.post(`${API_URL}/api/mentors`, data),
      () => {
        alert('メンターを登録しました')
        fetchMentors()
      },
      () => alert('登録に失敗しました')
    )
    return !!success
  }

  const updateMentor = async (id: number, data: MentorFormData) => {
    const success = await apiCall(
      () => axios.put(`${API_URL}/api/mentors/${id}`, data),
      () => {
        alert('メンター情報を更新しました')
        fetchMentors()
      },
      () => alert('更新に失敗しました')
    )
    return !!success
  }

  const deleteMentor = async (mentorId: number, mentorName: string) => {
    if (!confirm(`「${mentorName}」を削除しますか？\n\n※関連するメッセージも全て削除されます。`)) {
      return false
    }

    const success = await apiCall(
      () => axios.delete(`${API_URL}/api/mentors/${mentorId}`),
      () => {
        alert('メンターを削除しました')
        fetchMentors()
      },
      () => alert('削除に失敗しました')
    )
    return !!success
  }

  useEffect(() => {
    fetchMentors()
  }, [])

  return {
    mentors,
    editingMentor,
    setEditingMentor,
    loading,
    createMentor,
    updateMentor,
    deleteMentor,
    fetchMentors
  }
}