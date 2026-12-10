import { Router } from 'express';
import {
  getMyNotifications,
  markAsRead,
} from './notifications.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getMyNotifications);
router.patch('/:id/read', markAsRead);

export default router;
