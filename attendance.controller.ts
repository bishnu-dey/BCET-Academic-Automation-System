import { Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { calculateAttendancePercentage, getAttendanceStatus } from '../../utils/calculations';
import { logAudit } from '../../utils/logger';

const markAttendanceSchema = z.object({
  classSectionId: z.string().min(1, 'Class section is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  sessionDate: z.string().min(1, 'Session date is required'),
  startTime: z.string().default('09:30'),
  endTime: z.string().default('10:30'),
  topic: z.string().optional(),
  records: z.array(
    z.object({
      studentId: z.string().min(1),
      status: z.enum(['PRESENT', 'ABSENT']),
      remarks: z.string().optional(),
    })
  ).min(1, 'At least one student attendance record is required'),
});

const updateAttendanceSchema = z.object({
  topic: z.string().optional(),
  records: z.array(
    z.object({
      studentId: z.string().min(1),
      status: z.enum(['PRESENT', 'ABSENT']),
      remarks: z.string().optional(),
    })
  ).min(1),
});

export async function submitAttendance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const data = markAttendanceSchema.parse(req.body);

    // Verify Faculty Authorization
    let facultyProfileId = req.user?.facultyProfileId;

    if (req.user?.role === 'FACULTY') {
      const assignment = await prisma.facultyAssignment.findFirst({
        where: {
          faculty: { userId: req.user.userId },
          subjectId: data.subjectId,
          classSectionId: data.classSectionId,
        },
      });

      if (!assignment) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You are not assigned to instruct this subject for the selected class section.',
        });
      }
      facultyProfileId = assignment.facultyId;
    } else if (req.user?.role === 'ADMIN') {
      // If admin submits on behalf of faculty, find assigned faculty
      const assignment = await prisma.facultyAssignment.findFirst({
        where: {
          subjectId: data.subjectId,
          classSectionId: data.classSectionId,
        },
      });
      facultyProfileId = assignment?.facultyId;
      if (!facultyProfileId) {
        const anyFaculty = await prisma.facultyProfile.findFirst();
        facultyProfileId = anyFaculty?.id;
      }
    }

    if (!facultyProfileId) {
      return res.status(400).json({
        success: false,
        message: 'No authorized faculty profile found for this class.',
      });
    }

    const sessionDateTime = new Date(data.sessionDate);

    // Check for duplicate class session
    const existingSession = await prisma.classSession.findUnique({
      where: {
        classSectionId_subjectId_sessionDate_startTime: {
          classSectionId: data.classSectionId,
          subjectId: data.subjectId,
          sessionDate: sessionDateTime,
          startTime: data.startTime,
        },
      },
    });

    if (existingSession) {
      return res.status(409).json({
        success: false,
        message: 'An attendance session has already been recorded for this class, subject, date, and time slot. Please use the edit/correction feature.',
      });
    }

    // Atomic transaction: create session + records + audit log
    const result = await prisma.$transaction(async (tx) => {
      const classSession = await tx.classSession.create({
        data: {
          classSectionId: data.classSectionId,
          subjectId: data.subjectId,
          facultyId: facultyProfileId!,
          sessionDate: sessionDateTime,
          startTime: data.startTime,
          endTime: data.endTime,
          topic: data.topic,
          status: 'CONDUCTED',
          createdById: req.user!.userId,
        },
      });

      const recordsData = data.records.map((r) => ({
        classSessionId: classSession.id,
        studentId: r.studentId,
        status: r.status,
        remarks: r.remarks,
        recordedById: req.user!.userId,
      }));

      await tx.attendanceRecord.createMany({
        data: recordsData,
      });

      return classSession;
    });

    const presentCount = data.records.filter((r) => r.status === 'PRESENT').length;
    const absentCount = data.records.length - presentCount;

    await logAudit({
      userId: req.user?.userId,
      action: 'ATTENDANCE_MARKED',
      entity: 'ATTENDANCE',
      entityId: result.id,
      details: `Marked attendance: ${presentCount} Present, ${absentCount} Absent for class session ${result.id}`,
    });

    return res.status(201).json({
      success: true,
      message: `Attendance recorded successfully. Total: ${data.records.length} (${presentCount} Present, ${absentCount} Absent).`,
      sessionId: result.id,
      presentCount,
      absentCount,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAttendance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const data = updateAttendanceSchema.parse(req.body);

    const session = await prisma.classSession.findUnique({
      where: { id },
      include: { faculty: true },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Class session not found.' });
    }

    if (req.user?.role === 'FACULTY' && session.faculty.userId !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only edit attendance for sessions you conducted.',
      });
    }

    await prisma.$transaction(async (tx) => {
      if (data.topic !== undefined) {
        await tx.classSession.update({
          where: { id },
          data: { topic: data.topic },
        });
      }

      for (const record of data.records) {
        await tx.attendanceRecord.upsert({
          where: {
            classSessionId_studentId: {
              classSessionId: id,
              studentId: record.studentId,
            },
          },
          update: {
            status: record.status,
            remarks: record.remarks,
            recordedById: req.user!.userId,
          },
          create: {
            classSessionId: id,
            studentId: record.studentId,
            status: record.status,
            remarks: record.remarks,
            recordedById: req.user!.userId,
          },
        });
      }
    });

    await logAudit({
      userId: req.user?.userId,
      action: 'ATTENDANCE_UPDATED',
      entity: 'ATTENDANCE',
      entityId: id,
      details: `Updated attendance records for session ${id}`,
    });

    return res.json({
      success: true,
      message: 'Attendance corrected and updated successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function getSessions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { classSectionId, subjectId, startDate, endDate } = req.query;

    const where: any = {};
    if (classSectionId) where.classSectionId = String(classSectionId);
    if (subjectId) where.subjectId = String(subjectId);

    if (startDate || endDate) {
      where.sessionDate = {};
      if (startDate) where.sessionDate.gte = new Date(String(startDate));
      if (endDate) where.sessionDate.lte = new Date(String(endDate));
    }

    if (req.user?.role === 'FACULTY') {
      where.faculty = { userId: req.user.userId };
    }

    const sessions = await prisma.classSession.findMany({
      where,
      include: {
        classSection: true,
        subject: true,
        faculty: true,
        _count: {
          select: { attendance: true },
        },
      },
      orderBy: { sessionDate: 'desc' },
      take: 50,
    });

    return res.json({ success: true, count: sessions.length, data: sessions });
  } catch (err) {
    next(err);
  }
}

export async function getSessionDetails(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    const session = await prisma.classSession.findUnique({
      where: { id },
      include: {
        classSection: true,
        subject: true,
        faculty: true,
        attendance: {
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
          orderBy: {
            student: { rollNumber: 'asc' },
          },
        },
      },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Class session not found.' });
    }

    return res.json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

export async function getStudentAttendanceSummary(req: AuthenticatedRequest, res: Response, next: NextFunction) {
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
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    // Get subjects offered for student's department and semester
    const subjects = await prisma.subject.findMany({
      where: {
        departmentId: student.departmentId,
        semesterId: student.semesterId,
        active: true,
      },
    });

    let totalClassesConducted = 0;
    let totalClassesAttended = 0;

    const subjectBreakdown = await Promise.all(
      subjects.map(async (subj) => {
        // Find total sessions conducted for this student's class and this subject
        const conducted = await prisma.classSession.count({
          where: {
            classSectionId: student.classSectionId,
            subjectId: subj.id,
            status: 'CONDUCTED',
          },
        });

        // Find sessions attended by this student
        const attended = await prisma.attendanceRecord.count({
          where: {
            studentId: student.id,
            status: 'PRESENT',
            classSession: {
              subjectId: subj.id,
              classSectionId: student.classSectionId,
              status: 'CONDUCTED',
            },
          },
        });

        const missed = conducted - attended;
        const percentage = calculateAttendancePercentage(attended, conducted);
        const status = getAttendanceStatus(percentage);

        totalClassesConducted += conducted;
        totalClassesAttended += attended;

        return {
          subjectId: subj.id,
          subjectCode: subj.code,
          subjectName: subj.name,
          credits: subj.credits,
          type: subj.type,
          classesConducted: conducted,
          classesAttended: attended,
          classesMissed: Math.max(0, missed),
          percentage,
          status,
        };
      })
    );

    const overallPercentage = calculateAttendancePercentage(totalClassesAttended, totalClassesConducted);
    const overallStatus = getAttendanceStatus(overallPercentage);

    // Recent 15 attendance entries for student
    const recentRecords = await prisma.attendanceRecord.findMany({
      where: { studentId: student.id },
      include: {
        classSession: {
          include: {
            subject: true,
            faculty: true,
          },
        },
      },
      orderBy: { classSession: { sessionDate: 'desc' } },
      take: 15,
    });

    return res.json({
      success: true,
      data: {
        student: {
          id: student.id,
          fullName: student.fullName,
          studentId: student.studentId,
          rollNumber: student.rollNumber,
          department: student.department.name,
          semester: student.semester.name,
          classSection: student.classSection.name,
          academicSession: student.academicSession.name,
        },
        summary: {
          totalClassesConducted,
          totalClassesAttended,
          totalClassesMissed: Math.max(0, totalClassesConducted - totalClassesAttended),
          overallPercentage,
          overallStatus,
          threshold: 75.0,
        },
        subjects: subjectBreakdown,
        recentHistory: recentRecords.map((r) => ({
          id: r.id,
          date: r.classSession.sessionDate,
          time: `${r.classSession.startTime} - ${r.classSession.endTime}`,
          subject: r.classSession.subject.name,
          subjectCode: r.classSession.subject.code,
          faculty: r.classSession.faculty.fullName,
          status: r.status,
          topic: r.classSession.topic,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
}
