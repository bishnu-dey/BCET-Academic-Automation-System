import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const departmentSchema = z.object({
  code: z.string().min(2, 'Code is required (e.g. CSE)'),
  name: z.string().min(3, 'Name is required'),
  description: z.string().optional(),
  active: z.boolean().default(true),
});

export async function getDepartments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const departments = await prisma.department.findMany({
      include: {
        _count: {
          select: {
            students: true,
            faculty: true,
            subjects: true,
            classSections: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    return res.json({ success: true, data: departments });
  } catch (err) {
    next(err);
  }
}

export async function createDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = departmentSchema.parse(req.body);

    const dept = await prisma.department.create({
      data: {
        code: data.code.toUpperCase().trim(),
        name: data.name.trim(),
        description: data.description,
        active: data.active,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'DEPARTMENT',
      entityId: dept.id,
      details: `Created department ${dept.name} (${dept.code})`,
    });

    return res.status(201).json({ success: true, data: dept });
  } catch (err) {
    next(err);
  }
}

export async function updateDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = departmentSchema.partial().parse(req.body);

    const dept = await prisma.department.update({
      where: { id },
      data: {
        code: data.code?.toUpperCase().trim(),
        name: data.name?.trim(),
        description: data.description,
        active: data.active,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE',
      entity: 'DEPARTMENT',
      entityId: id,
      details: `Updated department ${dept.name}`,
    });

    return res.json({ success: true, data: dept });
  } catch (err) {
    next(err);
  }
}
