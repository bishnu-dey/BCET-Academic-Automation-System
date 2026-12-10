import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const subjectSchema = z.object({
  code: z.string().min(2, 'Subject code is required'),
  name: z.string().min(3, 'Subject name is required'),
  departmentId: z.string().min(1, 'Department is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  credits: z.number().int().min(1).default(4),
  type: z.enum(['THEORY', 'PRACTICAL', 'SEMINAR']).default('THEORY'),
  active: z.boolean().default(true),
});

export async function getSubjects(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { departmentId, semesterId, active } = req.query;

    const where: any = {};
    if (departmentId) where.departmentId = String(departmentId);
    if (semesterId) where.semesterId = String(semesterId);
    if (active !== undefined) where.active = active === 'true';

    const subjects = await prisma.subject.findMany({
      where,
      include: {
        department: true,
        semester: true,
        facultyAssignments: {
          include: {
            faculty: true,
            classSection: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    return res.json({ success: true, count: subjects.length, data: subjects });
  } catch (err) {
    next(err);
  }
}

export async function createSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = subjectSchema.parse(req.body);

    const subject = await prisma.subject.create({
      data: {
        code: data.code.toUpperCase().trim(),
        name: data.name.trim(),
        departmentId: data.departmentId,
        semesterId: data.semesterId,
        credits: data.credits,
        type: data.type,
        active: data.active,
      },
      include: {
        department: true,
        semester: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'SUBJECT',
      entityId: subject.id,
      details: `Created subject ${subject.name} (${subject.code})`,
    });

    return res.status(201).json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
}

export async function updateSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = subjectSchema.partial().parse(req.body);

    const subject = await prisma.subject.update({
      where: { id },
      data: {
        code: data.code?.toUpperCase().trim(),
        name: data.name?.trim(),
        departmentId: data.departmentId,
        semesterId: data.semesterId,
        credits: data.credits,
        type: data.type,
        active: data.active,
      },
      include: {
        department: true,
        semester: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE',
      entity: 'SUBJECT',
      entityId: id,
      details: `Updated subject ${subject.name}`,
    });

    return res.json({ success: true, data: subject });
  } catch (err) {
    next(err);
  }
}
