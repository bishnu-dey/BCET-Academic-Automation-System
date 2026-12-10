import { Router } from 'express';
import {
  getFacultyList,
  getFacultyById,
  createFaculty,
  updateFaculty,
  assignSubject,
  removeAssignment,
} from './faculty.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('ADMIN', 'FACULTY'), getFacultyList);
router.get('/:id', getFacultyById);
router.post('/', requireRole('ADMIN'), createFaculty);
router.patch('/:id', requireRole('ADMIN'), updateFaculty);
router.post('/assign', requireRole('ADMIN'), assignSubject);
router.delete('/assign/:id', requireRole('ADMIN'), removeAssignment);

export default router;
