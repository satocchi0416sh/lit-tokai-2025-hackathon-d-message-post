import { Request, Response } from 'express';
import { MessageService } from '../services/messageService';
import { FileService } from '../services/fileService';
import { ApiResponse, CreateMessageRequest, UploadedFile } from '../types';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const messageService = new MessageService();
const fileService = new FileService();

export const getAllMessages = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    const messages = await messageService.getAllMessages();
    
    res.json({
      success: true,
      data: messages
    });
  }
);

export const getMessagesByMentorId = asyncHandler(
  async (req: Request<{ id: string }>, res: Response<ApiResponse<any>>) => {
    const mentorId = parseInt(req.params.id);
    const messages = await messageService.getMessagesByMentorId(mentorId);
    
    res.json({
      success: true,
      data: messages
    });
  }
);

export const createMessage = asyncHandler(
  async (req: Request, res: Response<ApiResponse<any>>) => {
    if (!req.file) {
      throw new AppError('Audio file is required', 400);
    }

    const uploadedFile: UploadedFile = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path
    };

    const messageData: CreateMessageRequest = {
      mentor_id: req.body.mentor_id,
      recorded_at: req.body.recorded_at,
      metadata: req.body.metadata
    };

    const message = await messageService.createMessage(messageData, uploadedFile);
    
    res.status(201).json({
      success: true,
      data: message,
      message: 'Message created successfully'
    });
  }
);

export const deleteMessage = asyncHandler(
  async (req: Request<{ id: string }>, res: Response<ApiResponse<any>>) => {
    const messageId = parseInt(req.params.id);
    const { message, filePath } = await messageService.deleteMessage(messageId);
    
    // Delete associated file
    await fileService.deleteFile(filePath);
    
    res.json({
      success: true,
      data: message,
      message: 'Message and audio file deleted successfully'
    });
  }
);