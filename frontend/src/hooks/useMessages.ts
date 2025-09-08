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
      (response) => setMessages(response.data),
      (error) => console.error('Error fetching messages:', error)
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