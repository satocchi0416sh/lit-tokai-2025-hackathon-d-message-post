import { useState, useEffect } from 'react'
import axios from 'axios'
import { Mentor, Message } from '@/types/common'

export const useMentorDetail = (mentorId: string | undefined) => {
  const [mentor, setMentor] = useState<Mentor | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  const fetchMentorData = async (id: string) => {
    try {
      const [mentorResponse, messagesResponse] = await Promise.all([
        axios.get(`${API_URL}/api/mentors`),
        axios.get(`${API_URL}/api/mentors/${id}/messages`)
      ])
      
      const foundMentor = mentorResponse.data.find((m: Mentor) => m.id === parseInt(id))
      if (!foundMentor) {
        throw new Error('Mentor not found')
      }
      
      setMentor(foundMentor)
      setMessages(messagesResponse.data.sort((a: Message, b: Message) => 
        new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()
      ))
    } catch (error) {
      console.error('Error fetching mentor data:', error)
      setMentor(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (mentorId) {
      fetchMentorData(mentorId)
    }
  }, [mentorId])

  return {
    mentor,
    messages,
    loading,
    apiUrl: API_URL,
    refetch: () => mentorId && fetchMentorData(mentorId)
  }
}