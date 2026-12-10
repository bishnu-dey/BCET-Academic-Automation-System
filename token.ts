import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { AuthUserPayload } from '../types';

export function generateToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): AuthUserPayload {
  return jwt.verify(token, ENV.JWT_SECRET) as AuthUserPayload;
}
