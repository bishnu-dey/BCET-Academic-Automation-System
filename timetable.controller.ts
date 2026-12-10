import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const timetableSchema = z.object({
  classSectionId: z.string().min(1),
  subjectId: z.string().min(1),
  facultyId: z.string().min(1),
  dayOfWeek: z.enum(['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  classroom: z.string().optional(),
});

export async function getTimetable(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { classSectionId, facultyId } = req.query;

    const where: any = {};
    if (classSectionId) where.classSectionId = String(classSectionId);
    if (facultyId) where.facultyId = String(facultyId);

    // If student, default to their enrolled classSection
    if (req.user?.role === 'STUDENT' && !classSectionId) {
      const student = await prisma.studentProfile.findUnique({
        where: { id: req.user.studentProfileId },
      });
      if (student) {
        where.classSectionId = student.classSectionId;
      }
    }

    // If faculty, default to their faculty profile
    if (req.user?.role === 'FACULTY' && !facultyId && !classSectionId) {
      where.faculty = { userId: req.user.userId };
    }

    const entries = await prisma.timetableEntry.findMany({
      where,
      include: {
        subject: true,
        faculty: true,
        classSection: true,
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' },
      ],
    });

    return res.json({ success: true, count: entries.length, data: entries });
  } catch (err) {
    next(err);
  }
}

export async function createTimetableEntry(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = timetableSchema.parse(req.body);

    const entry = await prisma.timetableEntry.upsert({
      where: {
        classSectionId_dayOfWeek_startTime: {
          classSectionId: data.classSectionId,
          dayOfWeek: data.dayOfWeek,
          startTime: data.startTime,
        },
      },
      update: {
        subjectId: data.subjectId,
        facultyId: data.facultyId,
        endTime: data.endTime,
        classroom: data.classroom,
      },
      create: {
        classSectionId: data.classSectionId,
        subjectId: data.subjectId,
        facultyId: data.facultyId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        classroom: data.classroom,
      },
      include: {
        subject: true,
        faculty: true,
        classSection: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE_TIMETABLE',
      entity: 'TIMETABLE_ENTRY',
      entityId: entry.id,
      details: `Scheduled ${entry.subject.code} on ${entry.dayOfWeek} ${entry.startTime} for ${entry.classSection.name}`,
    });

    return res.status(201).json({ success: true, data: entry });
  } catch (err) {
    next(err);
  }
}
