import { Request, Response } from 'express';
import { MessageService } from '../services/messageService';
import { FileService } from '../services/fileService';
import { ApiResponse, CreateMessageRequest, UploadedFile } from '../types';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errorHandler';
import { validateAudioDuration, estimateAudioDuration, getWavDuration } from '../utils/audioValidation';
import fs from 'fs';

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

    // 音声ファイルの長さを検証
    let fileBuffer: Buffer;
    try {
      fileBuffer = fs.readFileSync(req.file.path);
    } catch (error) {
      throw new AppError('音声ファイルの読み込みに失敗しました', 400, error);
    }

    let duration: number;

    // WAVファイルの場合はメタデータから正確な長さを取得
    if (req.file.mimetype?.includes('wav') || req.file.originalname?.toLowerCase().endsWith('.wav')) {
      duration = getWavDuration(fileBuffer);
    } else {
      // その他のフォーマットの場合は推定
      duration = estimateAudioDuration(fileBuffer, req.file.mimetype);
    }

    // 1秒以上であることを検証（エラーを投げる）
    try {
      validateAudioDuration(duration, req.file.originalname);
    } catch (error) {
      // 検証エラーの場合はファイルを削除
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.warn('Failed to delete file after validation error:', unlinkError);
      }
      throw error;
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