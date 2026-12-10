import { Router } from 'express';
import {
  getAdminDashboardStats,
  getFacultyDashboardStats,
  getAttendanceReportCsv,
} from './reports.controller';
import { authenticate, requireRole } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/admin/stats', requireRole('ADMIN'), getAdminDashboardStats);
router.get('/faculty/stats', requireRole('FACULTY'), getFacultyDashboardStats);
router.get('/attendance/csv', requireRole('ADMIN', 'FACULTY'), getAttendanceReportCsv);

export default router;
