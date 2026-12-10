import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { logAudit } from '../../utils/logger';

const studentCreateSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid institutional email is required'),
  studentId: z.string().min(3, 'Student ID is required'),
  rollNumber: z.string().min(1, 'Roll number is required'),
  departmentId: z.string().min(1, 'Department is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  classSectionId: z.string().min(1, 'Class section is required'),
  academicSessionId: z.string().min(1, 'Academic session is required'),
  phone: z.string().optional(),
  password: z.string().min(6).optional(),
});

const studentUpdateSchema = z.object({
  fullName: z.string().min(2).optional(),
  rollNumber: z.string().optional(),
  departmentId: z.string().optional(),
  semesterId: z.string().optional(),
  classSectionId: z.string().optional(),
  phone: z.string().optional(),
  accountStatus: z.enum(['ACTIVE', 'INACTIVE']).optional(),
});

export async function getStudents(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const {
      search,
      departmentId,
      semesterId,
      classSectionId,
      academicSessionId,
      status,
      page = '1',
      limit = '10',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { fullName: { contains: q } },
        { studentId: { contains: q } },
        { rollNumber: { contains: q } },
      ];
    }

    if (departmentId) where.departmentId = String(departmentId);
    if (semesterId) where.semesterId = String(semesterId);
    if (classSectionId) where.classSectionId = String(classSectionId);
    if (academicSessionId) where.academicSessionId = String(academicSessionId);
    if (status) where.accountStatus = String(status);

    // If Faculty, restrict to students in faculty's assigned sections
    if (req.user?.role === 'FACULTY') {
      const facultyAssignments = await prisma.facultyAssignment.findMany({
        where: { faculty: { userId: req.user.userId } },
        select: { classSectionId: true },
      });
      const allowedSectionIds = facultyAssignments.map((a) => a.classSectionId);
      where.classSectionId = { in: allowedSectionIds };
    }

    const [total, students] = await prisma.$transaction([
      prisma.studentProfile.count({ where }),
      prisma.studentProfile.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          user: { select: { email: true, username: true, status: true, lastLogin: true } },
          department: true,
          semester: true,
          classSection: true,
          academicSession: true,
        },
        orderBy: { rollNumber: 'asc' },
      }),
    ]);

    return res.json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      data: students,
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudentById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    // Student can only view their own profile
    if (req.user?.role === 'STUDENT' && req.user.studentProfileId !== id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Students can only view their own profile.',
      });
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id },
      include: {
        user: { select: { email: true, username: true, status: true, lastLogin: true } },
        department: true,
        semester: true,
        classSection: true,
        academicSession: true,
      },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    return res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
}

export async function createStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = studentCreateSchema.parse(req.body);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email.toLowerCase().trim() },
          { username: data.studentId.trim() },
        ],
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this institutional email or Student ID already exists.',
      });
    }

    const defaultPassword = data.password || 'Student@123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email.toLowerCase().trim(),
          username: data.studentId.trim(),
          passwordHash,
          role: 'STUDENT',
          status: 'ACTIVE',
        },
      });

      const profile = await tx.studentProfile.create({
        data: {
          userId: user.id,
          studentId: data.studentId.trim(),
          rollNumber: data.rollNumber.trim(),
          fullName: data.fullName.trim(),
          departmentId: data.departmentId,
          semesterId: data.semesterId,
          classSectionId: data.classSectionId,
          academicSessionId: data.academicSessionId,
          phone: data.phone || null,
          accountStatus: 'ACTIVE',
        },
        include: {
          department: true,
          semester: true,
          classSection: true,
          academicSession: true,
        },
      });

      return profile;
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'STUDENT',
      entityId: result.id,
      details: `Created student ${result.fullName} (${result.studentId})`,
    });

    return res.status(201).json({
      success: true,
      message: 'Student account created successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = studentUpdateSchema.parse(req.body);

    const student = await prisma.studentProfile.findUnique({
      where: { id },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (data.accountStatus) {
        await tx.user.update({
          where: { id: student.userId },
          data: { status: data.accountStatus },
        });
      }

      return tx.studentProfile.update({
        where: { id },
        data: {
          fullName: data.fullName,
          rollNumber: data.rollNumber,
          departmentId: data.departmentId,
          semesterId: data.semesterId,
          classSectionId: data.classSectionId,
          phone: data.phone,
          accountStatus: data.accountStatus,
        },
        include: {
          department: true,
          semester: true,
          classSection: true,
        },
      });
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'UPDATE',
      entity: 'STUDENT',
      entityId: id,
      details: `Updated student record for ${updated.fullName}`,
    });

    return res.json({
      success: true,
      message: 'Student record updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function exportStudentsCsv(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const students = await prisma.studentProfile.findMany({
      include: {
        user: { select: { email: true } },
        department: true,
        semester: true,
        classSection: true,
        academicSession: true,
      },
      orderBy: { rollNumber: 'asc' },
    });

    let csv = 'Student ID,Full Name,Roll Number,Email,Department,Semester,Section,Session,Status\n';
    students.forEach((s) => {
      csv += `"${s.studentId}","${s.fullName}","${s.rollNumber}","${s.user.email}","${s.department.code}","${s.semester.name}","${s.classSection.name}","${s.academicSession.name}","${s.accountStatus}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bcet-students-report.csv"');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
}
