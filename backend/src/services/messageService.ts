import { db } from '../db';
import { mentors, messages } from '../db/schema';
import { eq } from 'drizzle-orm';
import { Message, MessageWithMentor, CreateMessageRequest, UploadedFile } from '../types';
import { AppError } from '../middleware/errorHandler';

import { sql, and, lt } from 'drizzle-orm';

export class MessageService {
  async getAllMessages(): Promise<MessageWithMentor[]> {
    try {
      const allMessages = await db
        .select({
          id: messages.id,
          mentor_id: messages.mentor_id,
          audio_file_path: messages.audio_file_path,
          original_filename: messages.original_filename,
          duration: messages.duration,
          file_size: messages.file_size,
          recorded_at: messages.recorded_at,
          uploaded_at: messages.uploaded_at,
          sender_info: messages.sender_info,
          metadata: messages.metadata,
          status: messages.status,
          streaming_session_id: messages.streaming_session_id,
          chunk_count: messages.chunk_count,
          total_size: messages.total_size,
          created_at: messages.created_at,
          updated_at: messages.updated_at,
          mentor: {
            id: mentors.id,
            name: mentors.name,
            photo_url: mentors.photo_url,
            course: mentors.course,
            created_at: mentors.created_at,
            updated_at: mentors.updated_at,
          }
        })
        .from(messages)
        .leftJoin(mentors, eq(messages.mentor_id, mentors.id))
        .orderBy(messages.uploaded_at);
      
      return allMessages;
    } catch (error) {
      throw new AppError('Failed to fetch messages', 500, error);
    }
  }

  async getMessagesByMentorId(mentorId: number): Promise<Message[]> {
    try {
      const mentorMessages = await db.select()
        .from(messages)
        .where(eq(messages.mentor_id, mentorId))
        .orderBy(messages.uploaded_at);
      
      return mentorMessages;
    } catch (error) {
      throw new AppError('Failed to fetch messages for mentor', 500, error);
    }
  }

  async getMessageById(id: number): Promise<Message | null> {
    try {
      const message = await db.select().from(messages).where(eq(messages.id, id));
      return message.length > 0 ? message[0] : null;
    } catch (error) {
      throw new AppError('Failed to fetch message', 500, error);
    }
  }

  async createMessage(
    messageData: CreateMessageRequest,
    uploadedFile: UploadedFile
  ): Promise<Message> {
    try {
      const mentorId = parseInt(messageData.mentor_id);
      
      // Verify mentor exists
      const mentor = await db.select().from(mentors).where(eq(mentors.id, mentorId));
      if (mentor.length === 0) {
        throw new AppError('Mentor not found', 404);
      }

      const audioFilePath = `/uploads/${uploadedFile.filename}`;
      
      const newMessage = await db.insert(messages).values({
        mentor_id: mentorId,
        audio_file_path: audioFilePath,
        original_filename: uploadedFile.originalname,
        file_size: uploadedFile.size,
        recorded_at: messageData.recorded_at ? new Date(messageData.recorded_at) : new Date(),
        metadata: messageData.metadata || null,
        status: 'completed' // 従来のファイルアップロードは完了状態
      }).returning();

      if (newMessage.length === 0) {
        throw new AppError('Failed to create message', 500);
      }

      return newMessage[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create message', 500, error);
    }
  }

  async deleteMessage(id: number): Promise<{ message: Message; filePath: string }> {
    try {
      // Get message info before deletion (for file cleanup)
      const messageToDelete = await this.getMessageById(id);
      
      if (!messageToDelete) {
        throw new AppError('Message not found', 404);
      }

      // Delete from database
      const deletedMessage = await db.delete(messages)
        .where(eq(messages.id, id))
        .returning();

      if (deletedMessage.length === 0) {
        throw new AppError('Failed to delete message', 500);
      }

      return {
        message: deletedMessage[0],
        filePath: messageToDelete.audio_file_path || ''
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete message', 500, error);
    }
  }

  // ========== 新しいDB記録先行型ストリーミングメソッド ==========

  /**
   * ストリーミング録音を開始し、DBにエントリを作成
   */
  async startStreamingMessage(mentorId: number): Promise<{ messageId: number; sessionId: string }> {
    try {
      // Verify mentor exists
      const mentor = await db.select().from(mentors).where(eq(mentors.id, mentorId));
      if (mentor.length === 0) {
        throw new AppError('Mentor not found', 404);
      }

      const sessionId = this.generateSessionId();
      
      const newMessage = await db.insert(messages).values({
        mentor_id: mentorId,
        status: 'streaming',
        streaming_session_id: sessionId,
        recorded_at: new Date(),
        chunk_count: 0,
        total_size: 0,
      }).returning();

      if (newMessage.length === 0) {
        throw new AppError('Failed to create streaming message', 500);
      }

      return { 
        messageId: newMessage[0].id, 
        sessionId: sessionId 
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to start streaming message', 500, error);
    }
  }

  /**
   * ストリーミングメッセージにチャンクを追加
   */
  async addStreamingChunk(messageId: number, chunkSize: number): Promise<void> {
    try {
      const result = await db.update(messages)
        .set({ 
          chunk_count: sql`${messages.chunk_count} + 1`,
          total_size: sql`${messages.total_size} + ${chunkSize}`,
          updated_at: new Date()
        })
        .where(and(
          eq(messages.id, messageId),
          eq(messages.status, 'streaming')
        ))
        .returning();

      if (result.length === 0) {
        throw new AppError('Streaming message not found or not in streaming state', 404);
      }
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update streaming chunk', 500, error);
    }
  }

  /**
   * ストリーミングを完了し、ファイルパスを更新
   */
  async finalizeStreamingMessage(
    messageId: number, 
    audioFilePath: string, 
    originalFilename: string,
    fileSize: number,
    duration?: number
  ): Promise<Message> {
    try {
      const result = await db.update(messages)
        .set({
          status: 'completed',
          audio_file_path: audioFilePath,
          original_filename: originalFilename,
          file_size: fileSize,
          duration: duration,
          updated_at: new Date()
        })
        .where(and(
          eq(messages.id, messageId),
          eq(messages.status, 'streaming')
        ))
        .returning();

      if (result.length === 0) {
        throw new AppError('Streaming message not found or not in streaming state', 404);
      }

      return result[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to finalize streaming message', 500, error);
    }
  }

  /**
   * ストリーミングメッセージを失敗状態に設定
   */
  async failStreamingMessage(messageId: number, errorReason?: string): Promise<void> {
    try {
      await db.update(messages)
        .set({
          status: 'failed',
          error_reason: errorReason,
          updated_at: new Date()
        })
        .where(and(
          eq(messages.id, messageId),
          eq(messages.status, 'streaming')
        ));
    } catch (error) {
      throw new AppError('Failed to mark streaming message as failed', 500, error);
    }
  }

  /**
   * セッションIDからメッセージを取得
   */
  async getMessageBySessionId(sessionId: string): Promise<Message | null> {
    try {
      const result = await db.select()
        .from(messages)
        .where(eq(messages.streaming_session_id, sessionId));
      
      return result.length > 0 ? result[0] : null;
    } catch (error) {
      throw new AppError('Failed to fetch message by session ID', 500, error);
    }
  }

  /**
   * 進行中のストリーミングメッセージを取得
   */
  async getActiveStreamingMessages(): Promise<Message[]> {
    try {
      return await db.select()
        .from(messages)
        .where(eq(messages.status, 'streaming'))
        .orderBy(messages.created_at);
    } catch (error) {
      throw new AppError('Failed to fetch active streaming messages', 500, error);
    }
  }

  /**
   * 古いストリーミングメッセージをクリーンアップ
   */
  async cleanupOrphanedStreamingMessages(olderThanMinutes: number = 30): Promise<number> {
    try {
      const cutoffTime = new Date(Date.now() - olderThanMinutes * 60 * 1000);
      
      const orphanedMessages = await db.delete(messages)
        .where(and(
          eq(messages.status, 'streaming'),
          lt(messages.updated_at, cutoffTime)
        ))
        .returning();

      return orphanedMessages.length;
    } catch (error) {
      throw new AppError('Failed to cleanup orphaned streaming messages', 500, error);
    }
  }

  /**
   * セッションID生成
   */
  private generateSessionId(): string {
    return `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// ========== ハイブリッドストリーミングサービス ==========
import * as fs from 'fs';
import * as path from 'path';

export class AudioStreamingService {
  private activeStreams = new Map<string, {
    messageId: number;
    mentorId: number;
    chunks: Buffer[];
    metadata: {
      startTime: number;
      lastActivity: number;
      totalSize: number;
      chunkCount: number;
    };
  }>();

  private messageService = new MessageService();

  /**
   * ストリーミングを開始（DB記録先行 + メモリキャッシュ）
   */
  async startStream(mentorId: number): Promise<{ messageId: number; sessionId: string }> {
    // 1. DBにエントリを作成
    const { messageId, sessionId } = await this.messageService.startStreamingMessage(mentorId);

    // 2. メモリキャッシュにも登録
    this.activeStreams.set(sessionId, {
      messageId,
      mentorId,
      chunks: [],
      metadata: {
        startTime: Date.now(),
        lastActivity: Date.now(),
        totalSize: 0,
        chunkCount: 0
      }
    });

    return { messageId, sessionId };
  }

  /**
   * チャンクを追加（メモリ + DB更新）
   */
  async addChunk(sessionId: string, chunkBuffer: Buffer, timestamp?: number): Promise<void> {
    const stream = this.activeStreams.get(sessionId);
    if (!stream) {
      throw new AppError('Audio stream not found or expired', 404);
    }

    // 1. メモリに追加（速度重視）
    stream.chunks.push(chunkBuffer);
    stream.metadata.lastActivity = timestamp || Date.now();
    stream.metadata.totalSize += chunkBuffer.length;
    stream.metadata.chunkCount += 1;

    // 2. DBの進捗を更新（可視性）
    await this.messageService.addStreamingChunk(stream.messageId, chunkBuffer.length);
  }

  /**
   * ストリーミングを完了（ファイル作成 + DB更新）
   */
  /**
   * 音声フォーマットを自動検出
   */
  private detectAudioFormat(buffer: Buffer): { format: 'webm' | 'wav' | 'unknown', extension: string } {
    if (buffer.length < 12) {
      return { format: 'unknown', extension: 'bin' };
    }

    // WebM signature: 0x1A45DFA3 (EBML header)
    if (buffer.readUInt32BE(0) === 0x1A45DFA3) {
      return { format: 'webm', extension: 'webm' };
    }

    // WAV signature: "RIFF" at start and "WAVE" at offset 8
    if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WAVE') {
      return { format: 'wav', extension: 'wav' };
    }

    // Default to WebM for backward compatibility
    return { format: 'webm', extension: 'webm' };
  }

  /**
   * フォーマット別duration推定
   */
  private estimateDurationByFormat(format: 'webm' | 'wav' | 'unknown', fileSize: number, timingDuration: number): number {
    // タイミングベースの実測値を最優先（最も正確）
    if (timingDuration > 0) {
      console.log(`Using timing-based duration: ${timingDuration}s (most accurate)`);
      return timingDuration;
    }

    // フォールバック: ファイルサイズベース推定（タイミングが取得できない場合のみ）
    switch (format) {
      case 'wav':
        // WAV: 44.1kHz, 16bit, mono = 88,200 bytes/sec (header 44 bytes excluded)
        const wavDuration = Math.max(1, Math.round((fileSize - 44) / 88200));
        console.log(`Fallback to WAV file-size estimation: ${wavDuration}s`);
        return wavDuration;
        
      case 'webm':
        // WebM: ストリーミング録音の実測値に基づく調整済みビットレート
        // 32kbps → 160kbps (チャンクオーバーヘッドを考慮)
        const webmDuration = Math.max(1, Math.round((fileSize * 8) / 160000));
        console.log(`Fallback to WebM file-size estimation: ${webmDuration}s (adjusted for streaming overhead)`);
        return webmDuration;
        
      default:
        console.log(`Unknown format, using minimum duration: 1s`);
        return 1;
    }
  }

  async finalizeStream(sessionId: string, clientRecordingDuration?: number): Promise<{
    filePath: string;
    filename: string;
    fileSize: number;
    duration: number;
  }> {
    const stream = this.activeStreams.get(sessionId);
    if (!stream) {
      throw new AppError('Audio stream not found or expired', 404);
    }

    try {
      // 1. チャンクを結合してファイル作成
      const totalBuffer = Buffer.concat(stream.chunks);
      const timestamp = Date.now();
      
      // 2. 音声フォーマットを自動検出
      const { format, extension } = this.detectAudioFormat(totalBuffer);
      console.log(`Detected audio format: ${format} (${totalBuffer.length} bytes)`);
      
      // 3. フォーマットに応じたファイル名生成
      const filename = `streaming_audio_${stream.mentorId}_${timestamp}.${extension}`;
      const originalFilename = `streaming_recording_${timestamp}.${extension}`;
      const uploadsDir = path.join(__dirname, '../../uploads');
      
      // Ensure uploads directory exists
      await fs.promises.mkdir(uploadsDir, { recursive: true });
      
      const filePath = path.join(uploadsDir, filename);
      await fs.promises.writeFile(filePath, totalBuffer);

      // 4. 最高精度のduration計算（優先順位順）
      let finalDuration: number;
      
      if (clientRecordingDuration && clientRecordingDuration > 0) {
        // 最優先: フロントエンドからの実測値（最も正確）
        finalDuration = Math.round(clientRecordingDuration);
        console.log(`Using client-provided duration: ${finalDuration}s (highest accuracy)`);
      } else {
        // サーバーサイドタイミング計算
        const serverTimingDuration = Math.ceil((stream.metadata.lastActivity - stream.metadata.startTime) / 1000);
        finalDuration = this.estimateDurationByFormat(format, totalBuffer.length, serverTimingDuration);
      }

      // 5. 音声ファイルの長さが1秒以上であることを検証（エラーを投げる）
      if (finalDuration < 1) {
        // ファイルを削除してからエラーを投げる
        try {
          await fs.promises.unlink(filePath);
        } catch (unlinkError) {
          console.warn('Failed to delete file after validation error:', unlinkError);
        }
        // メモリから削除
        this.activeStreams.delete(sessionId);
        // DB状態を失敗に更新
        await this.messageService.failStreamingMessage(
          stream.messageId,
          `Audio duration too short: ${finalDuration}s`
        );
        throw new AppError(
          `音声ファイルは1秒以上である必要があります。検出された長さ: ${finalDuration}秒`,
          400
        );
      }

      // 6. DBを完了状態に更新
      await this.messageService.finalizeStreamingMessage(
        stream.messageId,
        `/uploads/${filename}`,
        originalFilename,
        totalBuffer.length,
        finalDuration
      );

      // 7. メモリから削除
      this.activeStreams.delete(sessionId);

      console.log(`Finalized ${format} stream: ${filename} (${totalBuffer.length} bytes, ${finalDuration}s)`);

      return {
        filePath: `/uploads/${filename}`,
        filename,
        fileSize: totalBuffer.length,
        duration: finalDuration
      };
    } catch (error) {
      // エラー時はDB状態を失敗に更新
      await this.messageService.failStreamingMessage(
        stream.messageId, 
        `Finalization failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      this.activeStreams.delete(sessionId);
      throw error;
    }
  }

  /**
   * ストリーミングをキャンセル
   */
  async cancelStream(sessionId: string): Promise<void> {
    const stream = this.activeStreams.get(sessionId);
    if (stream) {
      await this.messageService.failStreamingMessage(stream.messageId, 'Cancelled by user');
      this.activeStreams.delete(sessionId);
    }
  }

  /**
   * ストリーミング情報を取得
   */
  getStreamInfo(sessionId: string) {
    return this.activeStreams.get(sessionId) || null;
  }

  /**
   * アクティブなストリームIDを取得
   */
  getActiveStreamIds(): string[] {
    return Array.from(this.activeStreams.keys());
  }

  /**
   * アクティブストリーム数を取得
   */
  getActiveStreamsCount(): number {
    return this.activeStreams.size;
  }

  /**
   * 簡易的な音声時間推定（WebMの場合）
   */
  // Deprecated: Replaced by estimateDurationByFormat method
}
