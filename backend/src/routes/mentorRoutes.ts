import { Router } from 'express';
import { 
  getAllMentors, 
  createMentor, 
  updateMentor, 
  deleteMentor 
} from '../controllers/mentorController';
import { getMessagesByMentorId } from '../controllers/messageController';
import { 
  validateMentorCreation, 
  validateMentorUpdate, 
  validateIdParam 
} from '../middleware/validation';

const router = Router();

// GET /api/mentors - Get all mentors
router.get('/', getAllMentors);

// POST /api/mentors - Create new mentor
router.post('/', validateMentorCreation, createMentor);

// PUT /api/mentors/:id - Update mentor
router.put('/:id', validateIdParam, validateMentorUpdate, updateMentor);

// DELETE /api/mentors/:id - Delete mentor
router.delete('/:id', validateIdParam, deleteMentor);

// GET /api/mentors/:id/messages - Get messages for specific mentor
router.get('/:id/messages', validateIdParam, getMessagesByMentorId);

export default router;