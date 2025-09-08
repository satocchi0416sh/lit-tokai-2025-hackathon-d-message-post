import { db } from '../db';
import { mentors, messages } from '../db/schema';
import { eq } from 'drizzle-orm';
import { Message, MessageWithMentor, CreateMessageRequest, UploadedFile } from '../types';
import { AppError } from '../middleware/errorHandler';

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
        filePath: messageToDelete.audio_file_path
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete message', 500, error);
    }
  }
}