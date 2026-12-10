import { Router } from 'express';
import {
  submitAttendance,
  updateAttendance,
  getSessions,
  getSessionDetails,
  getStudentAttendanceSummary,
} from './attendance.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/sessions', requireRole('ADMIN', 'FACULTY'), submitAttendance);
router.get('/sessions', getSessions);
router.get('/sessions/:id', getSessionDetails);
router.put('/sessions/:id', requireRole('ADMIN', 'FACULTY'), updateAttendance);
router.get('/student/:studentId?', getStudentAttendanceSummary);

export default router;
