import { Router } from 'express';
import { getAuditLogs } from './audit.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('ADMIN'), getAuditLogs);

export default router;
