import { Router, Request, Response } from 'express';
import mentorRoutes from './mentorRoutes';
import messageRoutes from './messageRoutes';
import { ApiResponse } from '../types';

const router = Router();

// Health check endpoint
router.get('/health', (req: Request, res: Response<ApiResponse<any>>) => {
  res.json({ 
    success: true, 
    data: { 
      status: 'ok', 
      timestamp: new Date().toISOString() 
    } 
  });
});

// API routes
router.use('/mentors', mentorRoutes);
router.use('/messages', messageRoutes);

export default router;