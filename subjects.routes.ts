import { Router } from 'express';
import {
  getSubjects,
  createSubject,
  updateSubject,
} from './subjects.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getSubjects);
router.post('/', requireRole('ADMIN'), createSubject);
router.patch('/:id', requireRole('ADMIN'), updateSubject);

export default router;
