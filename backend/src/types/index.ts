// Database entity types based on Drizzle schema
export interface Mentor {
  id: number;
  name: string;
  photo_url?: string | null;
  course?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: number;
  mentor_id: number | null;
  audio_file_path: string | null; // ストリーミング中はnull
  original_filename?: string | null;
  duration?: number | null;
  file_size?: number | null;
  recorded_at?: Date | null;
  uploaded_at: Date;
  sender_info?: string | null;
  metadata?: string | null;
  // 新しいストリーミング関連フィールド
  status: string; // 'streaming', 'completed', 'failed'
  streaming_session_id?: string | null;
  chunk_count?: number | null;
  total_size?: number | null;
  error_reason?: string | null;
  created_at: Date;
  updated_at: Date;
}

// Request DTOs
export interface CreateMentorRequest {
  name: string;
  photo_url?: string;
  course?: string;
}

export interface UpdateMentorRequest {
  name?: string;
  photo_url?: string;
  course?: string;
}

export interface CreateMessageRequest {
  mentor_id: string;
  recorded_at?: string;
  metadata?: string;
}

// Response DTOs
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: any;
}

export interface MessageWithMentor extends Message {
  mentor: Mentor | null;
}

// Error types
export interface ApiError {
  statusCode: number;
  message: string;
  details?: any;
}

// File upload types
export interface UploadedFile {
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
}