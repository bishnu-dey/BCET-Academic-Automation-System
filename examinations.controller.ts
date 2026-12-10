import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { calculateGrade, calculateMarksPercentage } from '../../utils/calculations';
import { logAudit } from '../../utils/logger';

const examCreateSchema = z.object({
  name: z.string().min(3, 'Examination name is required'),
  academicSessionId: z.string().min(1, 'Academic session is required'),
  semesterId: z.string().min(1, 'Semester is required'),
  examType: z.enum(['MID_TERM', 'END_TERM', 'CLASS_TEST']),
  startDate: z.string(),
  endDate: z.string(),
  assessments: z.array(
    z.object({
      subjectId: z.string().min(1),
      maxMarks: z.number().positive(),
      passingMarks: z.number().positive(),
      weightage: z.number().default(100),
    })
  ).optional(),
});

const enterMarksSchema = z.object({
  assessmentId: z.string().min(1),
  marks: z.array(
    z.object({
      studentId: z.string().min(1),
      marksObtained: z.number().min(0, 'Marks cannot be negative'),
      remarks: z.string().optional(),
    })
  ).min(1, 'At least one student mark record is required'),
  status: z.enum(['DRAFT', 'SUBMITTED', 'PUBLISHED']).default('DRAFT'),
});

export async function getExaminations(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { semesterId, academicSessionId, publishedOnly } = req.query;

    const where: any = {};
    if (semesterId) where.semesterId = String(semesterId);
    if (academicSessionId) where.academicSessionId = String(academicSessionId);
    if (publishedOnly === 'true' || req.user?.role === 'STUDENT') {
      where.isPublished = true;
    }

    const exams = await prisma.examination.findMany({
      where,
      include: {
        academicSession: true,
        semester: true,
        assessments: {
          include: {
            subject: true,
            _count: { select: { studentMarks: true } },
          },
        },
      },
      orderBy: { startDate: 'desc' },
    });

    return res.json({ success: true, count: exams.length, data: exams });
  } catch (err) {
    next(err);
  }
}

export async function createExamination(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = examCreateSchema.parse(req.body);

    const exam = await prisma.$transaction(async (tx) => {
      const createdExam = await tx.examination.create({
        data: {
          name: data.name.trim(),
          academicSessionId: data.academicSessionId,
          semesterId: data.semesterId,
          examType: data.examType,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
        },
      });

      if (data.assessments && data.assessments.length > 0) {
        for (const ass of data.assessments) {
          await tx.assessment.create({
            data: {
              examinationId: createdExam.id,
              subjectId: ass.subjectId,
              maxMarks: ass.maxMarks,
              passingMarks: ass.passingMarks,
              weightage: ass.weightage,
            },
          });
        }
      }

      return createdExam;
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'CREATE',
      entity: 'EXAMINATION',
      entityId: exam.id,
      details: `Created examination: ${exam.name}`,
    });

    return res.status(201).json({ success: true, data: exam });
  } catch (err) {
    next(err);
  }
}

export async function enterMarks(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = enterMarksSchema.parse(req.body);

    const assessment = await prisma.assessment.findUnique({
      where: { id: data.assessmentId },
      include: { examination: true, subject: true },
    });

    if (!assessment) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    // Validate marks do not exceed maxMarks
    for (const item of data.marks) {
      if (item.marksObtained > assessment.maxMarks) {
        return res.status(400).json({
          success: false,
          message: `Validation Error: Marks obtained (${item.marksObtained}) exceeds maximum permitted score (${assessment.maxMarks}) for ${assessment.subject.name}.`,
        });
      }
    }

    // Role check: Faculty must be assigned to this subject
    if (req.user?.role === 'FACULTY') {
      const assignment = await prisma.facultyAssignment.findFirst({
        where: {
          faculty: { userId: req.user.userId },
          subjectId: assessment.subjectId,
        },
      });

      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You are not authorized to enter marks for this subject.',
        });
      }
    }

    await prisma.$transaction(async (tx) => {
      for (const item of data.marks) {
        await tx.studentMark.upsert({
          where: {
            assessmentId_studentId: {
              assessmentId: data.assessmentId,
              studentId: item.studentId,
            },
          },
          update: {
            marksObtained: item.marksObtained,
            status: data.status,
            remarks: item.remarks,
            enteredById: req.user!.userId,
          },
          create: {
            assessmentId: data.assessmentId,
            studentId: item.studentId,
            marksObtained: item.marksObtained,
            status: data.status,
            remarks: item.remarks,
            enteredById: req.user!.userId,
          },
        });
      }
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'ENTER_MARKS',
      entity: 'STUDENT_MARK',
      entityId: assessment.id,
      details: `Recorded marks (${data.status}) for ${data.marks.length} students in ${assessment.subject.name}`,
    });

    return res.json({
      success: true,
      message: `Marks recorded successfully for ${data.marks.length} students (Status: ${data.status}).`,
    });
  } catch (err) {
    next(err);
  }
}

export async function publishExaminationResults(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const exam = await prisma.examination.update({
      where: { id },
      data: {
        isPublished: true,
        publishedAt: new Date(),
      },
      include: {
        assessments: true,
      },
    });

    // Mark all marks for this examination as PUBLISHED
    const assessmentIds = exam.assessments.map((a) => a.id);
    await prisma.studentMark.updateMany({
      where: { assessmentId: { in: assessmentIds } },
      data: { status: 'PUBLISHED' },
    });

    // Notify all affected students in semester
    const students = await prisma.studentProfile.findMany({
      where: { semesterId: exam.semesterId },
      select: { userId: true },
    });

    const notifs = students.map((s) => ({
      userId: s.userId,
      title: 'Examination Results Published',
      message: `Official results for "${exam.name}" have been verified and published. View your scorecard now.`,
      type: 'SUCCESS',
      link: '/student/results',
    }));

    await prisma.notification.createMany({ data: notifs });

    await logAudit({
      userId: req.user?.userId,
      action: 'PUBLISH_RESULTS',
      entity: 'EXAMINATION',
      entityId: id,
      details: `Published results for ${exam.name}`,
    });

    return res.json({
      success: true,
      message: `Examination results for "${exam.name}" have been published and students notified.`,
      data: exam,
    });
  } catch (err) {
    next(err);
  }
}

export async function getStudentResults(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    let studentId = req.params.studentId;

    if (req.user?.role === 'STUDENT') {
      if (!req.user.studentProfileId) {
        return res.status(404).json({ success: false, message: 'Student profile not associated.' });
      }
      studentId = req.user.studentProfileId;
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      include: {
        department: true,
        semester: true,
        classSection: true,
        academicSession: true,
      },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    // Get published marks for this student
    const marks = await prisma.studentMark.findMany({
      where: {
        studentId: student.id,
        status: 'PUBLISHED',
      },
      include: {
        assessment: {
          include: {
            examination: true,
            subject: true,
          },
        },
      },
      orderBy: { assessment: { examination: { startDate: 'desc' } } },
    });

    let totalMarksObtained = 0;
    let totalMaxMarks = 0;

    const formattedResults = marks.map((m) => {
      const percentage = calculateMarksPercentage(m.marksObtained, m.assessment.maxMarks);
      const gradeInfo = calculateGrade(percentage);

      totalMarksObtained += m.marksObtained;
      totalMaxMarks += m.assessment.maxMarks;

      return {
        id: m.id,
        examinationName: m.assessment.examination.name,
        examType: m.assessment.examination.examType,
        subjectCode: m.assessment.subject.code,
        subjectName: m.assessment.subject.name,
        credits: m.assessment.subject.credits,
        marksObtained: m.marksObtained,
        maxMarks: m.assessment.maxMarks,
        passingMarks: m.assessment.passingMarks,
        percentage,
        grade: gradeInfo.grade,
        gradePoint: gradeInfo.gradePoint,
        resultStatus: gradeInfo.status,
        remarks: m.remarks,
        publishedAt: m.assessment.examination.publishedAt,
      };
    });

    const aggregatePercentage = calculateMarksPercentage(totalMarksObtained, totalMaxMarks);
    const overallGrade = calculateGrade(aggregatePercentage);

    return res.json({
      success: true,
      data: {
        student: {
          fullName: student.fullName,
          studentId: student.studentId,
          rollNumber: student.rollNumber,
          department: student.department.name,
          semester: student.semester.name,
          classSection: student.classSection.name,
          academicSession: student.academicSession.name,
        },
        summary: {
          totalMarksObtained,
          totalMaxMarks,
          aggregatePercentage,
          overallGrade: overallGrade.grade,
          academicStanding: overallGrade.status,
        },
        results: formattedResults,
      },
    });
  } catch (err) {
    next(err);
  }
}
