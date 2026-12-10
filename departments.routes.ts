import { Router } from 'express';
import {
  getDepartments,
  createDepartment,
  updateDepartment,
} from './departments.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getDepartments);
router.post('/', requireRole('ADMIN'), createDepartment);
router.patch('/:id', requireRole('ADMIN'), updateDepartment);

export default router;
