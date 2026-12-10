import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const sessionSchema = z.object({
  name: z.string().min(4, 'Session name is required (e.g. 2026-2027)'),
  startDate: z.string(),
  endDate: z.string(),
  isActive: z.boolean().default(false),
});

export async function getSessions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const sessions = await prisma.academicSession.findMany({
      include: {
        _count: {
          select: {
            studentProfiles: true,
            classSections: true,
          },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    return res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

export async function createSession(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = sessionSchema.parse(req.body);

    const session = await prisma.$transaction(async (tx) => {
      if (data.isActive) {
        await tx.academicSession.updateMany({
          data: { isActive: false },
        });
      }

      return tx.academicSession.create({
        data: {
          name: data.name.trim(),
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          isActive: data.isActive,
        },
      });
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'ACADEMIC_SESSION',
      entityId: session.id,
      details: `Created academic session ${session.name}`,
    });

    return res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

export async function setActiveSession(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const session = await prisma.$transaction(async (tx) => {
      await tx.academicSession.updateMany({
        data: { isActive: false },
      });

      return tx.academicSession.update({
        where: { id },
        data: { isActive: true },
      });
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'ACTIVATE_SESSION',
      entity: 'ACADEMIC_SESSION',
      entityId: id,
      details: `Set academic session ${session.name} as active`,
    });

    return res.json({
      success: true,
      message: `Academic session ${session.name} is now active.`,
      data: session,
    });
  } catch (err) {
    next(err);
  }
}
