import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const materialCreateSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().optional(),
  subjectId: z.string().min(1, 'Subject is required'),
  fileUrl: z.string().min(1, 'File URL or path is required'),
  fileType: z.enum(['PDF', 'PPT', 'DOC', 'LINK']).default('PDF'),
});

export async function getMaterials(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { subjectId, departmentId } = req.query;

    const where: any = {};
    if (subjectId) where.subjectId = String(subjectId);
    if (departmentId) where.subject = { departmentId: String(departmentId) };

    // If student, scope to subjects in their department & semester
    if (req.user?.role === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({
        where: { id: req.user.studentProfileId },
      });
      if (student) {
        where.subject = {
          departmentId: student.departmentId,
          semesterId: student.semesterId,
        };
      }
    }

    const materials = await prisma.studyMaterial.findMany({
      where,
      include: {
        subject: true,
        faculty: true,
      },
      orderBy: { uploadDate: 'desc' },
    });

    return res.json({ success: true, count: materials.length, data: materials });
  } catch (err) {
    next(err);
  }
}

export async function createMaterial(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = materialCreateSchema.parse(req.body);

    let facultyProfileId = req.user?.facultyProfileId;
    if (req.user?.role === 'ADMIN') {
      const anyFac = await prisma.facultyProfile.findFirst();
      facultyProfileId = anyFac?.id;
    }

    if (!facultyProfileId) {
      return res.status(403).json({ success: false, message: 'Faculty profile not found.' });
    }

    const material = await prisma.studyMaterial.create({
      data: {
        title: data.title.trim(),
        description: data.description?.trim(),
        subjectId: data.subjectId,
        facultyId: facultyProfileId,
        fileUrl: data.fileUrl.trim(),
        fileType: data.fileType,
      },
      include: {
        subject: true,
        faculty: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'STUDY_MATERIAL',
      entityId: material.id,
      details: `Uploaded study material: ${material.title}`,
    });

    return res.status(201).json({ success: true, data: material });
  } catch (err) {
    next(err);
  }
}
