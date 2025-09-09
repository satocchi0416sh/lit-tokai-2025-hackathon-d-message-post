import { useState, useCallback } from 'react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export const useAPI = () => {
  const [loading, setLoading] = useState(false)

  const apiCall = useCallback(async <T>(
    apiFunction: () => Promise<T>,
    onSuccess?: (data: T) => void,
    onError?: (error: any) => void
  ): Promise<T | null> => {
    setLoading(true)
    try {
      const result = await apiFunction()
      onSuccess?.(result)
      return result
    } catch (error) {
      console.error('API Error:', error)
      onError?.(error)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return { apiCall, loading, API_URL }
}