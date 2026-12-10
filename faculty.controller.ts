import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const facultyCreateSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid institutional email is required'),
  facultyId: z.string().min(3, 'Faculty ID is required'),
  departmentId: z.string().min(1, 'Department is required'),
  designation: z.string().min(2, 'Designation is required'),
  phone: z.string().optional(),
  password: z.string().min(6).optional(),
});

const facultyUpdateSchema = z.object({
  fullName: z.string().min(2).optional(),
  departmentId: z.string().optional(),
  designation: z.string().optional(),
  phone: z.string().optional(),
  accountStatus: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

const assignSubjectSchema = z.object({
  facultyId: z.string().min(1),
  subjectId: z.string().min(1),
  classSectionId: z.string().min(1),
  academicSessionId: z.string().min(1),
  role: z.string().default('PRIMARY_INSTRUCTOR'),
});

export async function getFacultyList(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { departmentId, search, status } = req.query;

    const where: any = {};
    if (departmentId) where.departmentId = String(departmentId);
    if (status) where.accountStatus = String(status);
    if (search) {
      const q = String(search).trim();
      where.OR = [
        { fullName: { contains: q } },
        { facultyId: { contains: q } },
        { designation: { contains: q } },
      ];
    }

    const faculty = await prisma.facultyProfile.findMany({
      where,
      include: {
        user: { select: { email: true, username: true, status: true, lastLogin: true } },
        department: true,
        assignments: {
          include: {
            subject: true,
            classSection: true,
            academicSession: true,
          },
        },
      },
      orderBy: { fullName: 'asc' },
    });

    return res.json({
      success: true,
      count: faculty.length,
      data: faculty,
    });
  } catch (err) {
    next(err);
  }
}

export async function getFacultyById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const faculty = await prisma.facultyProfile.findUnique({
      where: { id },
      include: {
        user: { select: { email: true, username: true, status: true, lastLogin: true } },
        department: true,
        assignments: {
          include: {
            subject: true,
            classSection: {
              include: {
                semester: true,
                _count: { select: { students: true } },
              },
            },
            academicSession: true,
          },
        },
        timetableEntries: {
          include: {
            subject: true,
            classSection: true,
          },
        },
      },
    });

    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty record not found' });
    }

    return res.json({ success: true, data: faculty });
  } catch (err) {
    next(err);
  }
}

export async function createFaculty(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = facultyCreateSchema.parse(req.body);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email.toLowerCase().trim() },
          { username: data.facultyId.trim() },
        ],
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this institutional email or Faculty ID already exists.',
      });
    }

    const defaultPassword = data.password || 'Faculty@123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email.toLowerCase().trim(),
          username: data.facultyId.trim(),
          passwordHash,
          role: 'FACULTY',
          status: 'ACTIVE',
        },
      });

      const profile = await tx.facultyProfile.create({
        data: {
          userId: user.id,
          facultyId: data.facultyId.trim(),
          fullName: data.fullName.trim(),
          departmentId: data.departmentId,
          designation: data.designation.trim(),
          phone: data.phone || null,
          accountStatus: 'ACTIVE',
        },
        include: {
          department: true,
        },
      });

      return profile;
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'FACULTY',
      entityId: result.id,
      details: `Created faculty ${result.fullName} (${result.facultyId})`,
    });

    return res.status(201).json({
      success: true,
      message: 'Faculty account created successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateFaculty(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = facultyUpdateSchema.parse(req.body);

    const faculty = await prisma.facultyProfile.findUnique({ where: { id } });
    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found.' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (data.accountStatus) {
        await tx.user.update({
          where: { id: faculty.userId },
          data: { status: data.accountStatus },
        });
      }

      return tx.facultyProfile.update({
        where: { id },
        data: {
          fullName: data.fullName,
          departmentId: data.departmentId,
          designation: data.designation,
          phone: data.phone,
          accountStatus: data.accountStatus,
        },
        include: { department: true },
      });
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE',
      entity: 'FACULTY',
      entityId: id,
      details: `Updated faculty record for ${updated.fullName}`,
    });

    return res.json({
      success: true,
      message: 'Faculty record updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function assignSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = assignSubjectSchema.parse(req.body);

    const assignment = await prisma.facultyAssignment.upsert({
      where: {
        facultyId_subjectId_classSectionId_academicSessionId: {
          facultyId: data.facultyId,
          subjectId: data.subjectId,
          classSectionId: data.classSectionId,
          academicSessionId: data.academicSessionId,
        },
      },
      update: {
        role: data.role,
      },
      create: {
        facultyId: data.facultyId,
        subjectId: data.subjectId,
        classSectionId: data.classSectionId,
        academicSessionId: data.academicSessionId,
        role: data.role,
      },
      include: {
        faculty: true,
        subject: true,
        classSection: true,
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'ASSIGN_FACULTY',
      entity: 'FACULTY_ASSIGNMENT',
      entityId: assignment.id,
      details: `Assigned ${assignment.faculty.fullName} to ${assignment.subject.name} for class ${assignment.classSection.name}`,
    });

    return res.json({
      success: true,
      message: 'Subject and class assigned to faculty successfully.',
      data: assignment,
    });
  } catch (err) {
    next(err);
  }
}

export async function removeAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await prisma.facultyAssignment.delete({ where: { id } });

    await logAudit({
      userId: req.user?.userId,
      action: 'REMOVE_ASSIGNMENT',
      entity: 'FACULTY_ASSIGNMENT',
      entityId: id,
      details: `Removed faculty assignment ${id}`,
    });

    return res.json({
      success: true,
      message: 'Assignment removed successfully.',
    });
  } catch (err) {
    next(err);
  }
}
