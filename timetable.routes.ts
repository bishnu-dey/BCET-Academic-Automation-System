import { Router } from 'express';
import {
  getTimetable,
  createTimetableEntry,
} from './timetable.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getTimetable);
router.post('/', requireRole('ADMIN'), createTimetableEntry);

export default router;
