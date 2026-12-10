import { Router } from 'express';
import {
  getMaterials,
  createMaterial,
} from './materials.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getMaterials);
router.post('/', requireRole('ADMIN', 'FACULTY'), createMaterial);

export default router;
