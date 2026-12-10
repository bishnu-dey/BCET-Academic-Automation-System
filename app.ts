import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import { ENV } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './modules/auth/auth.routes';
import studentRoutes from './modules/students/students.routes';
import facultyRoutes from './modules/faculty/faculty.routes';
import departmentRoutes from './modules/departments/departments.routes';
import subjectRoutes from './modules/subjects/subjects.routes';
import sessionRoutes from './modules/sessions/sessions.routes';
import classRoutes from './modules/classes/classes.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import assignmentRoutes from './modules/assignments/assignments.routes';
import examinationRoutes from './modules/examinations/examinations.routes';
import materialRoutes from './modules/materials/materials.routes';
import timetableRoutes from './modules/timetable/timetable.routes';
import noticeRoutes from './modules/notices/notices.routes';
import notificationRoutes from './modules/notifications/notifications.routes';
import reportRoutes from './modules/reports/reports.routes';
import auditRoutes from './modules/audit/audit.routes';

const app: Application = express();

// Trust Vercel / reverse-proxy X-Forwarded-For headers for rate limiting
app.set('trust proxy', 1);

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false, // Allows fonts, images, and inline styles
  })
);

// CORS Configuration
const allowedOrigins = [
  ENV.CORS_ORIGIN,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Logging
if (ENV.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate Limiter for Authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
});

// Health check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    system: 'BCET Academic Automation System API',
    institution: 'BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY',
    location: 'Durgapur, West Bengal, India',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// OpenAPI Spec & Documentation Endpoint
app.get('/api/v1/docs', (req: Request, res: Response) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'BCET Academic Automation System REST API',
      version: '1.0.0',
      description: 'API for Bengal College of Engineering and Technology academic management platform.',
      contact: {
        institution: 'Bengal College of Engineering and Technology',
        address: 'Shahid Sukumar Banerjee Sarani, Bidhan Nagar, Durgapur 713 212, West Bengal, India',
      },
    },
    servers: [{ url: '/api/v1' }],
    modules: [
      { name: 'Authentication', path: '/api/v1/auth', endpoints: ['POST /login', 'POST /logout', 'GET /me', 'POST /forgot-password', 'POST /reset-password', 'POST /change-password'] },
      { name: 'Students', path: '/api/v1/students', endpoints: ['GET /', 'POST /', 'GET /:id', 'PATCH /:id', 'GET /export/csv'] },
      { name: 'Faculty', path: '/api/v1/faculty', endpoints: ['GET /', 'POST /', 'GET /:id', 'PATCH /:id', 'POST /assign', 'DELETE /assign/:id'] },
      { name: 'Departments', path: '/api/v1/departments', endpoints: ['GET /', 'POST /', 'PATCH /:id'] },
      { name: 'Subjects', path: '/api/v1/subjects', endpoints: ['GET /', 'POST /', 'PATCH /:id'] },
      { name: 'Academic Sessions', path: '/api/v1/sessions', endpoints: ['GET /', 'POST /', 'PATCH /:id/activate'] },
      { name: 'Classes & Sections', path: '/api/v1/classes', endpoints: ['GET /', 'GET /:id', 'GET /semesters', 'POST /'] },
      { name: 'Attendance', path: '/api/v1/attendance', endpoints: ['POST /sessions', 'GET /sessions', 'GET /sessions/:id', 'PUT /sessions/:id', 'GET /student/:studentId'] },
      { name: 'Assignments', path: '/api/v1/assignments', endpoints: ['GET /', 'POST /', 'POST /:id/submit', 'GET /:id/submissions', 'POST /submissions/:submissionId/grade'] },
      { name: 'Examinations', path: '/api/v1/examinations', endpoints: ['GET /', 'POST /', 'POST /marks', 'PATCH /:id/publish', 'GET /results/:studentId'] },
      { name: 'Study Materials', path: '/api/v1/materials', endpoints: ['GET /', 'POST /'] },
      { name: 'Timetable', path: '/api/v1/timetable', endpoints: ['GET /', 'POST /'] },
      { name: 'Notices', path: '/api/v1/notices', endpoints: ['GET /', 'POST /', 'PATCH /:id'] },
      { name: 'Notifications', path: '/api/v1/notifications', endpoints: ['GET /', 'PATCH /:id/read'] },
      { name: 'Reports', path: '/api/v1/reports', endpoints: ['GET /admin/stats', 'GET /faculty/stats', 'GET /attendance/csv'] },
      { name: 'Audit Logs', path: '/api/v1/audit', endpoints: ['GET /'] },
    ],
  });
});

// Mount API Routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/faculty', facultyRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/subjects', subjectRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/classes', classRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/assignments', assignmentRoutes);
app.use('/api/v1/examinations', examinationRoutes);
app.use('/api/v1/materials', materialRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/notices', noticeRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/audit', auditRoutes);

// Serve Frontend in Production / Bundled Mode
const frontendDist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req: Request, res: Response, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Centralized error handler
app.use(errorHandler);

export default app;
