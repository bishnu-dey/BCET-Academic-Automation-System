import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('BCET Academic Automation System API Tests', () => {
  it('GET /api/v1/health should return system status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.institution).toContain('BENGAL COLLEGE OF ENGINEERING AND TECHNOLOGY');
  });

  it('GET /api/v1/docs should return OpenAPI specification', async () => {
    const res = await request(app).get('/api/v1/docs');
    expect(res.status).toBe(200);
    expect(res.body.info.title).toContain('BCET Academic Automation System');
    expect(res.body.modules.length).toBeGreaterThan(5);
  });

  describe('Authentication Flow', () => {
    it('POST /api/v1/auth/login should fail with invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'admin@bcet.edu.in', password: 'WrongPassword999' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid credentials');
    });

    it('POST /api/v1/auth/login should succeed for Admin with valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'admin@bcet.edu.in', password: 'Admin@123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.role).toBe('ADMIN');
    });

    it('POST /api/v1/auth/login should succeed for Faculty', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'subhash.dey@bcet.edu.in', password: 'Faculty@123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('FACULTY');
    });

    it('POST /api/v1/auth/login should succeed for Student', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'rahul.verma@bcet.edu.in', password: 'Student@123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('STUDENT');
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    let studentToken: string;
    let adminToken: string;

    it('Setup tokens', async () => {
      const studentLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'rahul.verma@bcet.edu.in', password: 'Student@123' });
      studentToken = studentLogin.body.token;

      const adminLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ identifier: 'admin@bcet.edu.in', password: 'Admin@123' });
      adminToken = adminLogin.body.token;
    });

    it('Student should be forbidden from accessing admin dashboard stats', async () => {
      const res = await request(app)
        .get('/api/v1/reports/admin/stats')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Forbidden');
    });

    it('Admin should be able to access admin dashboard stats', async () => {
      const res = await request(app)
        .get('/api/v1/reports/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.stats.totalStudents).toBeGreaterThan(0);
      expect(res.body.stats.totalFaculty).toBeGreaterThan(0);
    });

    it('Student cannot create or modify other student profiles', async () => {
      const res = await request(app)
        .post('/api/v1/students')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          fullName: 'Hacker',
          email: 'hack@bcet.edu.in',
          studentId: 'BCET999',
          rollNumber: '999',
          departmentId: 'any',
          semesterId: 'any',
          classSectionId: 'any',
          academicSessionId: 'any',
        });

      expect(res.status).toBe(403);
    });

    it('Unauthenticated requests to protected endpoints should be rejected with 401', async () => {
      const res = await request(app).get('/api/v1/students');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});
