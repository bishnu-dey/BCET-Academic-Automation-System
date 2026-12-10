import { Router } from 'express';
import {
  getSessions,
  createSession,
  setActiveSession,
} from './sessions.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getSessions);
router.post('/', requireRole('ADMIN'), createSession);
router.patch('/:id/activate', requireRole('ADMIN'), setActiveSession);

export default router;
