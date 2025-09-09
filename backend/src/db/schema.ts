import { pgTable, serial, text, timestamp, varchar, integer } from 'drizzle-orm/pg-core';

export const mentors = pgTable('mentors', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  photo_url: varchar('photo_url', { length: 500 }),
  course: varchar('course', { length: 255 }), // Unityゲームプログラミングコース、iPhoneアプリプログラミングコースなど
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});;

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  mentor_id: integer('mentor_id').references(() => mentors.id),
  audio_file_path: varchar('audio_file_path', { length: 500 }),
  original_filename: varchar('original_filename', { length: 255 }),
  duration: integer('duration'), // 音声の長さ（秒）
  file_size: integer('file_size'), // ファイルサイズ（バイト）
  recorded_at: timestamp('recorded_at'),
  uploaded_at: timestamp('uploaded_at').defaultNow().notNull(),
  sender_info: varchar('sender_info', { length: 255 }), // 送信者情報（現役メンター名など）
  metadata: text('metadata'), // JSON形式のメタデータ
  // 新しいストリーミング関連カラム
  status: varchar('status', { length: 20 }).default('completed').notNull(), // 'streaming', 'completed', 'failed'
  streaming_session_id: varchar('streaming_session_id', { length: 100 }),
  chunk_count: integer('chunk_count').default(0),
  total_size: integer('total_size').default(0),
  error_reason: varchar('error_reason', { length: 255 }),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});;