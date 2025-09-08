import { Router } from 'express';
import { 
  getAllMessages, 
  createMessage, 
  deleteMessage 
} from '../controllers/messageController';
import { FileService } from '../services/fileService';
import { validateIdParam } from '../middleware/validation';

const router = Router();
const fileService = new FileService();

// GET /api/messages - Get all messages
router.get('/', getAllMessages);

// POST /api/messages - Create new message with audio upload
router.post('/', fileService.getUploadMiddleware().single('audio'), createMessage);

// DELETE /api/messages/:id - Delete message
router.delete('/:id', validateIdParam, deleteMessage);

export default router;