import { Router } from 'express';
import {
  getNotices,
  createNotice,
  updateNotice,
} from './notices.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.get('/', getNotices);
router.post('/', authenticate, requireRole('ADMIN', 'FACULTY'), createNotice);
router.patch('/:id', authenticate, requireRole('ADMIN'), updateNotice);

export default router;
