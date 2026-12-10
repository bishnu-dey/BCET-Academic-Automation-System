import { Router } from 'express';
import {
  getClassSections,
  getClassSectionById,
  getSemesters,
  createClassSection,
} from './classes.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/semesters', getSemesters);
router.get('/', getClassSections);
router.get('/:id', getClassSectionById);
router.post('/', requireRole('ADMIN'), createClassSection);

export default router;
