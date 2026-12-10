import { Request } from 'express';

export type UserRole = 'ADMIN' | 'FACULTY' | 'STUDENT';

export interface AuthUserPayload {
  userId: string;
  email: string;
  role: UserRole;
  username: string;
  studentProfileId?: string;
  facultyProfileId?: string;
  departmentId?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}
