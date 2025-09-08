import { db } from '../db';
import { mentors, messages } from '../db/schema';
import { eq } from 'drizzle-orm';
import { CreateMentorRequest, UpdateMentorRequest, Mentor } from '../types';
import { AppError } from '../middleware/errorHandler';

export class MentorService {
  async getAllMentors(): Promise<Mentor[]> {
    try {
      const allMentors = await db.select().from(mentors);
      return allMentors;
    } catch (error) {
      throw new AppError('Failed to fetch mentors', 500, error);
    }
  }

  async getMentorById(id: number): Promise<Mentor | null> {
    try {
      const mentor = await db.select().from(mentors).where(eq(mentors.id, id));
      return mentor.length > 0 ? mentor[0] : null;
    } catch (error) {
      throw new AppError('Failed to fetch mentor', 500, error);
    }
  }

  async createMentor(mentorData: CreateMentorRequest): Promise<Mentor> {
    try {
      const newMentor = await db.insert(mentors).values({
        name: mentorData.name,
        photo_url: mentorData.photo_url || null,
        course: mentorData.course || null
      }).returning();

      if (newMentor.length === 0) {
        throw new AppError('Failed to create mentor', 500);
      }

      return newMentor[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create mentor', 500, error);
    }
  }

  async updateMentor(id: number, updateData: UpdateMentorRequest): Promise<Mentor> {
    try {
      const updateFields: any = {
        updated_at: new Date()
      };

      if (updateData.name !== undefined) {
        updateFields.name = updateData.name;
      }
      if (updateData.course !== undefined) {
        updateFields.course = updateData.course;
      }
      if (updateData.photo_url !== undefined) {
        updateFields.photo_url = updateData.photo_url;
      }

      const updatedMentor = await db.update(mentors)
        .set(updateFields)
        .where(eq(mentors.id, id))
        .returning();

      if (updatedMentor.length === 0) {
        throw new AppError('Mentor not found', 404);
      }

      return updatedMentor[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update mentor', 500, error);
    }
  }

  async deleteMentor(id: number): Promise<Mentor> {
    try {
      // First check if mentor exists
      const existingMentor = await this.getMentorById(id);
      if (!existingMentor) {
        throw new AppError('Mentor not found', 404);
      }

      // Delete related messages first
      await db.delete(messages).where(eq(messages.mentor_id, id));

      // Delete mentor
      const deletedMentor = await db.delete(mentors)
        .where(eq(mentors.id, id))
        .returning();

      if (deletedMentor.length === 0) {
        throw new AppError('Failed to delete mentor', 500);
      }

      return deletedMentor[0];
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete mentor', 500, error);
    }
  }
}