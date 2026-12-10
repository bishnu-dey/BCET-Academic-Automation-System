import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { getAssignmentStatus } from '../../utils/calculations';
import { logAudit } from '../../utils/logger';

const assignmentCreateSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(5, 'Description is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  classSectionId: z.string().min(1, 'Class section is required'),
  maxMarks: z.number().positive().default(100),
  dueDate: z.string().min(1, 'Due date is required'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']).default('PUBLISHED'),
  attachmentUrl: z.string().optional(),
});

const submitAssignmentSchema = z.object({
  submissionText: z.string().optional(),
  fileUrl: z.string().optional(),
});

const gradeSubmissionSchema = z.object({
  marksAwarded: z.number().min(0),
  feedback: z.string().optional(),
  status: z.enum(['REVIEWED', 'SUBMITTED', 'LATE']).default('REVIEWED'),
});

export async function getAssignments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { classSectionId, subjectId } = req.query;

    const where: any = {};
    if (classSectionId) where.classSectionId = String(classSectionId);
    if (subjectId) where.subjectId = String(subjectId);

    // If student, get assignments for their classSection and include their submission
    if (req.user?.role === 'STUDENT') {
      const student = await prisma.studentProfile.findUnique({
        where: { id: req.user.studentProfileId },
      });

      if (!student) {
        return res.status(404).json({ success: false, message: 'Student profile not found.' });
      }

      where.classSectionId = student.classSectionId;
      where.status = { not: 'DRAFT' };

      const assignments = await prisma.assignment.findMany({
        where,
        include: {
          subject: true,
          faculty: true,
          classSection: true,
          submissions: {
            where: { studentId: student.id },
          },
        },
        orderBy: { dueDate: 'asc' },
      });

      const formatted = assignments.map((a) => {
        const userSubmission = a.submissions[0] || null;
        const urgency = getAssignmentStatus(a.dueDate, !!userSubmission);
        return {
          id: a.id,
          title: a.title,
          description: a.description,
          subjectCode: a.subject.code,
          subjectName: a.subject.name,
          facultyName: a.faculty.fullName,
          maxMarks: a.maxMarks,
          dueDate: a.dueDate,
          attachmentUrl: a.attachmentUrl,
          urgency,
          submission: userSubmission
            ? {
                id: userSubmission.id,
                submittedAt: userSubmission.submittedAt,
                status: userSubmission.status,
                marksAwarded: userSubmission.marksAwarded,
                feedback: userSubmission.feedback,
                submissionText: userSubmission.submissionText,
                fileUrl: userSubmission.fileUrl,
              }
            : null,
        };
      });

      return res.json({ success: true, count: formatted.length, data: formatted });
    }

    // If Faculty, list assignments created by this faculty or for assigned classes
    if (req.user?.role === 'FACULTY') {
      where.faculty = { userId: req.user.userId };
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: {
        subject: true,
        classSection: true,
        faculty: true,
        _count: { select: { submissions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, count: assignments.length, data: assignments });
  } catch (err) {
    next(err);
  }
}

export async function createAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = assignmentCreateSchema.parse(req.body);

    let facultyProfileId = req.user?.facultyProfileId;
    if (req.user?.role === 'ADMIN') {
      const anyFac = await prisma.facultyProfile.findFirst();
      facultyProfileId = anyFac?.id;
    }

    if (!facultyProfileId) {
      return res.status(403).json({ success: false, message: 'Faculty profile not found.' });
    }

    const assignment = await prisma.assignment.create({
      data: {
        title: data.title.trim(),
        description: data.description.trim(),
        subjectId: data.subjectId,
        classSectionId: data.classSectionId,
        facultyId: facultyProfileId,
        maxMarks: data.maxMarks,
        dueDate: new Date(data.dueDate),
        status: data.status,
        attachmentUrl: data.attachmentUrl,
      },
      include: {
        subject: true,
        classSection: true,
      },
    });

    // Notify students of that class section
    const students = await prisma.studentProfile.findMany({
      where: { classSectionId: data.classSectionId },
      select: { userId: true },
    });

    const notifs = students.map((s) => ({
      userId: s.userId,
      title: 'New Assignment Published',
      message: `New assignment posted for ${assignment.subject.name}: "${assignment.title}". Due date: ${new Date(assignment.dueDate).toLocaleDateString()}.`,
      type: 'INFO',
      link: '/student/assignments',
    }));

    await prisma.notification.createMany({ data: notifs });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'ASSIGNMENT',
      entityId: assignment.id,
      details: `Created assignment: ${assignment.title}`,
    });

    return res.status(201).json({ success: true, data: assignment });
  } catch (err) {
    next(err);
  }
}

export async function submitAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = submitAssignmentSchema.parse(req.body);

    if (req.user?.role !== 'STUDENT' || !req.user.studentProfileId) {
      return res.status(403).json({ success: false, message: 'Only students can submit assignments.' });
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: { faculty: { include: { user: true } } },
    });

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const now = new Date();
    const isLate = now > assignment.dueDate;
    const status = isLate ? 'LATE' : 'SUBMITTED';

    const submission = await prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId: id,
          studentId: req.user.studentProfileId,
        },
      },
      update: {
        submissionText: data.submissionText,
        fileUrl: data.fileUrl,
        submittedAt: now,
        status,
      },
      create: {
        assignmentId: id,
        studentId: req.user.studentProfileId,
        submissionText: data.submissionText,
        fileUrl: data.fileUrl,
        submittedAt: now,
        status,
      },
    });

    // Notify the faculty member
    await prisma.notification.create({
      data: {
        userId: assignment.faculty.userId,
        title: 'New Assignment Submission',
        message: `A student submitted work for "${assignment.title}" (${status}).`,
        type: 'INFO',
        link: '/faculty/assignments',
      },
    });

    return res.json({
      success: true,
      message: isLate
        ? 'Assignment submitted (Marked as LATE as deadline has passed).'
        : 'Assignment submitted successfully on time.',
      data: submission,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSubmissions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        subject: true,
        classSection: true,
        submissions: {
          include: {
            student: {
              select: {
                id: true,
                studentId: true,
                rollNumber: true,
                fullName: true,
              },
            },
          },
          orderBy: { submittedAt: 'desc' },
        },
      },
    });

    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    return res.json({ success: true, data: assignment });
  } catch (err) {
    next(err);
  }
}

export async function gradeSubmission(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { submissionId } = req.params;
    const data = gradeSubmissionSchema.parse(req.body);

    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: true,
        student: { include: { user: true } },
      },
    });

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission record not found.' });
    }

    if (data.marksAwarded > submission.assignment.maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks awarded (${data.marksAwarded}) cannot exceed maximum score (${submission.assignment.maxMarks}).`,
      });
    }

    const updated = await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        marksAwarded: data.marksAwarded,
        feedback: data.feedback,
        status: 'REVIEWED',
      },
    });

    // Notify the student
    await prisma.notification.create({
      data: {
        userId: submission.student.userId,
        title: 'Assignment Graded',
        message: `Your submission for "${submission.assignment.title}" has been graded: ${data.marksAwarded}/${submission.assignment.maxMarks}.`,
        type: 'SUCCESS',
        link: '/student/assignments',
      },
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'GRADE_ASSIGNMENT',
      entity: 'ASSIGNMENT_SUBMISSION',
      entityId: submissionId,
      details: `Graded assignment submission for ${submission.student.fullName}: ${data.marksAwarded}/${submission.assignment.maxMarks}`,
    });

    return res.json({
      success: true,
      message: 'Submission graded successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
