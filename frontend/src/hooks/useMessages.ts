import { useState, useEffect } from 'react'
import axios from 'axios'
import { Message } from '@/types/common'
import { useAPI } from './useAPI'

export const useMessages = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const { apiCall, loading, API_URL } = useAPI()

  const fetchMessages = async () => {
    await apiCall(
      () => axios.get(`${API_URL}/api/messages`),
      (response) => {
        console.log('Messages API response:', response.data)
        
        // Handle both direct array and nested data structure
        const messagesData = Array.isArray(response.data) 
          ? response.data 
          : response.data?.data || []
        
        if (!Array.isArray(messagesData)) {
          console.error('messagesData is not an array:', messagesData)
          setMessages([])
          return
        }
        
        setMessages(messagesData)
      },
      (error) => {
        console.error('Error fetching messages:', error)
        setMessages([]) // Set empty array on error
      }
    )
  }

  const deleteMessage = async (messageId: number, originalFilename: string) => {
    if (!confirm(`「${originalFilename}」を削除しますか？\n\n※音声ファイルも完全に削除されます。`)) {
      return false
    }

    const success = await apiCall(
      () => axios.delete(`${API_URL}/api/messages/${messageId}`),
      () => {
        alert('メッセージを削除しました')
        fetchMessages()
      },
      () => alert('削除に失敗しました')
    )
    return !!success
  }

  useEffect(() => {
    fetchMessages()
  }, [])

  return {
    messages,
    loading,
    deleteMessage,
    fetchMessages
  }
}