import { Request, Response } from 'express';
import { MentorService } from '../services/mentorService';
import { ApiResponse, CreateMentorRequest, UpdateMentorRequest } from '../types';
import { asyncHandler } from '../middleware/asyncHandler';

const mentorService = new MentorService();

export const getAllMentors = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const mentors = await mentorService.getAllMentors();
    
    res.json({
      success: true,
      data: mentors
    });
  }
);

export const createMentor = asyncHandler(
  async (req: Request<{}, {}, CreateMentorRequest>, res: Response<ApiResponse<any>>) => {
    const mentor = await mentorService.createMentor(req.body);
    
    res.status(201).json({
      success: true,
      data: mentor,
      message: 'Mentor created successfully'
    });
  }
);

export const updateMentor = asyncHandler(
  async (req: Request<{ id: string }, {}, UpdateMentorRequest>, res: Response<ApiResponse<any>>) => {
    const mentorId = parseInt(req.params.id);
    const mentor = await mentorService.updateMentor(mentorId, req.body);
    
    res.json({
      success: true,
      data: mentor,
      message: 'Mentor updated successfully'
    });
  }
);

export const deleteMentor = asyncHandler(
  async (req: Request<{ id: string }>, res: Response<ApiResponse<any>>) => {
    const mentorId = parseInt(req.params.id);
    const deletedMentor = await mentorService.deleteMentor(mentorId);
    
    res.json({
      success: true,
      data: deletedMentor,
      message: 'Mentor deleted successfully'
    });
  }
);