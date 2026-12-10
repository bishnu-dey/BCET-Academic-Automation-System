import { Response, NextFunction } from 'express';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';

export async function getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { action, entity, limit = '50' } = req.query;

    const where: any = {};
    if (action) where.action = String(action);
    if (entity) where.entity = String(entity);

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: { email: true, username: true, role: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string, 10),
    });

    return res.json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    next(err);
  }
}
