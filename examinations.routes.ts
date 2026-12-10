import { Router } from 'express';
import {
  getExaminations,
  createExamination,
  enterMarks,
  publishExaminationResults,
  getStudentResults,
} from './examinations.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getExaminations);
router.post('/', requireRole('ADMIN'), createExamination);
router.post('/marks', requireRole('ADMIN', 'FACULTY'), enterMarks);
router.patch('/:id/publish', requireRole('ADMIN'), publishExaminationResults);
router.get('/results/:studentId?', getStudentResults);

export default router;
