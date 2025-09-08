import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

export const validateMentorCreation = (req: Request, res: Response, next: NextFunction) => {
  const { name, photo_url, course } = req.body;

  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new AppError('Name is required and must be a non-empty string', 400);
  }

  if (name.trim().length > 255) {
    throw new AppError('Name must be less than 255 characters', 400);
  }

  if (photo_url && typeof photo_url !== 'string') {
    throw new AppError('Photo URL must be a string', 400);
  }

  if (photo_url && photo_url.length > 500) {
    throw new AppError('Photo URL must be less than 500 characters', 400);
  }

  if (course && typeof course !== 'string') {
    throw new AppError('Course must be a string', 400);
  }

  if (course && course.length > 255) {
    throw new AppError('Course must be less than 255 characters', 400);
  }

  // Sanitize inputs
  req.body.name = name.trim();
  req.body.photo_url = photo_url?.trim() || null;
  req.body.course = course?.trim() || null;

  next();
};

export const validateMentorUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { name, photo_url, course } = req.body;

  if (name !== undefined) {
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new AppError('Name must be a non-empty string', 400);
    }
    if (name.trim().length > 255) {
      throw new AppError('Name must be less than 255 characters', 400);
    }
    req.body.name = name.trim();
  }

  if (photo_url !== undefined) {
    if (photo_url && typeof photo_url !== 'string') {
      throw new AppError('Photo URL must be a string', 400);
    }
    if (photo_url && photo_url.length > 500) {
      throw new AppError('Photo URL must be less than 500 characters', 400);
    }
    req.body.photo_url = photo_url?.trim() || null;
  }

  if (course !== undefined) {
    if (course && typeof course !== 'string') {
      throw new AppError('Course must be a string', 400);
    }
    if (course && course.length > 255) {
      throw new AppError('Course must be less than 255 characters', 400);
    }
    req.body.course = course?.trim() || null;
  }

  next();
};

export const validateIdParam = (req: Request, res: Response, next: NextFunction) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id) || id <= 0) {
    throw new AppError('Invalid ID parameter', 400);
  }

  req.params.id = id.toString();
  next();
};