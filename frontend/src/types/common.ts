// Base interfaces
export interface Mentor {
  id: number
  name: string
  photo_url?: string
  course?: string
  created_at: string
}

export interface Message {
  id: number
  mentor_id: number
  audio_file_path: string
  original_filename?: string
  file_size?: number
  duration?: number
  recorded_at?: string
  uploaded_at: string
  sender_info?: string
  mentor?: Mentor
}

export interface MentorFormData {
  name: string
  course: string
  photo_url: string
}

export type TabType = 'dashboard' | 'mentors' | 'messages'

// Common UI Props
export interface LoadingProps {
  message?: string
}

export interface ErrorProps {
  message: string
  onRetry?: () => void
}

export interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
  style?: React.CSSProperties
}

// API Response types
export interface APIResponse<T> {
  data: T
  message?: string
  error?: string
}