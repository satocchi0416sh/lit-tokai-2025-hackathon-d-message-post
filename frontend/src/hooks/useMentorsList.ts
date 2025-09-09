import { useState, useEffect } from 'react'
import axios from 'axios'
import { Mentor } from '@/types/common'

export const useMentorsList = () => {
  const [mentors, setMentors] = useState<Mentor[]>([])
  const [messageCounts, setMessageCounts] = useState<Record<number, number>>({})
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  const fetchMentors = async () => {
    try {
      const mentorsResponse = await axios.get(`${API_URL}/api/mentors`)
      console.log('Mentors API response:', mentorsResponse.data)
      
      // Handle both direct array and nested data structure
      const mentorsData = Array.isArray(mentorsResponse.data) 
        ? mentorsResponse.data 
        : mentorsResponse.data?.data || []
      
      console.log('Processed mentors data:', mentorsData)
      
      // Ensure mentorsData is an array before mapping
      if (!Array.isArray(mentorsData)) {
        console.error('mentorsData is not an array:', mentorsData)
        setMentors([])
        setMessageCounts({})
        return
      }
      
      // 各メンターのメッセージ数を取得
      const counts: Record<number, number> = {}
      await Promise.all(
        mentorsData.map(async (mentor: Mentor) => {
          try {
            const messagesResponse = await axios.get(`${API_URL}/api/mentors/${mentor.id}/messages`)
            const messagesData = Array.isArray(messagesResponse.data) 
              ? messagesResponse.data 
              : messagesResponse.data?.data || []
            counts[mentor.id] = messagesData.length
          } catch {
            counts[mentor.id] = 0
          }
        })
      )
      
      setMentors(mentorsData)
      setMessageCounts(counts)
    } catch (error) {
      console.error('Error fetching mentors:', error)
      setMentors([])
      setMessageCounts({})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMentors()
  }, [])

  return {
    mentors,
    messageCounts,
    loading,
    refetch: fetchMentors
  }
}