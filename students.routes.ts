import { Router } from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  exportStudentsCsv,
} from './students.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/export/csv', requireRole('ADMIN', 'FACULTY'), exportStudentsCsv);
router.get('/', requireRole('ADMIN', 'FACULTY'), getStudents);
router.get('/:id', getStudentById);
router.post('/', requireRole('ADMIN'), createStudent);
router.patch('/:id', requireRole('ADMIN'), updateStudent);

export default router;
