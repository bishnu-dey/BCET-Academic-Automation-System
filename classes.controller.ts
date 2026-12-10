import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const classSectionSchema = z.object({
  name: z.string().min(2, 'Name is required (e.g. CSE-A)'),
  departmentId: z.string().min(1, 'Department is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  academicSessionId: z.string().min(1, 'Academic session is required'),
  roomNumber: z.string().optional(),
});

export async function getClassSections(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { departmentId, semesterId, academicSessionId } = req.query;

    const where: any = {};
    if (departmentId) where.departmentId = String(departmentId);
    if (semesterId) where.semesterId = String(semesterId);
    if (academicSessionId) where.academicSessionId = String(academicSessionId);

    // If Faculty, list only classes assigned to them
    if (req.user?.role === 'FACULTY') {
      const assigned = await prisma.facultyAssignment.findMany({
        where: { faculty: { userId: req.user.userId } },
        select: { classSectionId: true },
      });
      where.id = { in: assigned.map((a) => a.classSectionId) };
    }

    const sections = await prisma.classSection.findMany({
      where,
      include: {
        department: true,
        semester: true,
        academicSession: true,
        _count: {
          select: {
            students: true,
            facultyAssignments: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return res.json({ success: true, count: sections.length, data: sections });
  } catch (err) {
    next(err);
  }
}

export async function getClassSectionById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const section = await prisma.classSection.findUnique({
      where: { id },
      include: {
        department: true,
        semester: true,
        academicSession: true,
        students: {
          select: {
            id: true,
            studentId: true,
            rollNumber: true,
            fullName: true,
            accountStatus: true,
            user: { select: { email: true } },
          },
          orderBy: { rollNumber: 'asc' },
        },
        facultyAssignments: {
          include: {
            faculty: true,
            subject: true,
          },
        },
      },
    });

    if (!section) {
      return res.status(404).json({ success: false, message: 'Class section not found.' });
    }

    return res.json({ success: true, data: section });
  } catch (err) {
    next(err);
  }
}

export async function getSemesters(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const semesters = await prisma.semester.findMany({
      orderBy: { number: 'asc' },
    });
    return res.json({ success: true, data: semesters });
  } catch (err) {
    next(err);
  }
}

export async function createClassSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = classSectionSchema.parse(req.body);

    const section = await prisma.classSection.create({
      data: {
        name: data.name.trim(),
        departmentId: data.departmentId,
        semesterId: data.semesterId,
        academicSessionId: data.academicSessionId,
        roomNumber: data.roomNumber,
      },
      include: {
        department: true,
        semester: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'CLASS_SECTION',
      entityId: section.id,
      details: `Created class section ${section.name}`,
    });

    return res.status(201).json({ success: true, data: section });
  } catch (err) {
    next(err);
  }
}
