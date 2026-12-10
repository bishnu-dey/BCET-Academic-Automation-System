import { Router } from 'express';
import {
  getAssignments,
  createAssignment,
  submitAssignment,
  getSubmissions,
  gradeSubmission,
} from './assignments.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getAssignments);
router.post('/', requireRole('ADMIN', 'FACULTY'), createAssignment);
router.post('/:id/submit', requireRole('STUDENT'), submitAssignment);
router.get('/:id/submissions', requireRole('ADMIN', 'FACULTY'), getSubmissions);
router.post('/submissions/:submissionId/grade', requireRole('ADMIN', 'FACULTY'), gradeSubmission);

export default router;
