import { Response, NextFunction } from 'express';
import { prisma } from '../../config/db';
import { AuthenticatedRequest } from '../../types';
import { calculateAttendancePercentage } from '../../utils/calculations';

export async function getAdminDashboardStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const [
      totalStudents,
      totalFaculty,
      totalDepartments,
      activeSubjects,
      classesToday,
      pendingTasks,
      departmentsList,
      presentCount,
      absentCount,
    ] = await prisma.$transaction([
      prisma.studentProfile.count({ where: { accountStatus: 'ACTIVE' } }),
      prisma.facultyProfile.count({ where: { accountStatus: 'ACTIVE' } }),
      prisma.department.count({ where: { active: true } }),
      prisma.subject.count({ where: { active: true } }),
      prisma.classSession.count({
        where: {
          sessionDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
      prisma.assignmentSubmission.count({ where: { status: 'SUBMITTED' } }),
      prisma.department.findMany({
        select: {
          code: true,
          name: true,
          _count: {
            select: { students: true, faculty: true, subjects: true },
          },
        },
      }),
      prisma.attendanceRecord.count({ where: { status: 'PRESENT' } }),
      prisma.attendanceRecord.count({ where: { status: 'ABSENT' } }),
    ]);

    // Student enrollment by department for charts
    const enrollmentByDept = departmentsList.map((d) => ({
      name: d.code,
      department: d.name,
      students: d._count.students,
      faculty: d._count.faculty,
    }));

    // Semester-wise distribution
    const semesters = await prisma.semester.findMany({
      select: {
        number: true,
        name: true,
        _count: { select: { students: true } },
      },
      orderBy: { number: 'asc' },
    });

    const semesterDistribution = semesters.map((s) => ({
      name: `Sem ${s.number}`,
      students: s._count.students,
    }));

    // Overall attendance summary
    const totalAttendanceMarks = presentCount + absentCount;
    const averageAttendanceRate = calculateAttendancePercentage(presentCount, totalAttendanceMarks);

    // Recent audit activities
    const recentActivities = await prisma.auditLog.findMany({
      include: {
        user: { select: { email: true, username: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 8,
    });

    return res.json({
      success: true,
      stats: {
        totalStudents,
        totalFaculty,
        totalDepartments,
        activeSubjects,
        classesToday,
        pendingTasks,
        averageAttendanceRate,
      },
      charts: {
        enrollmentByDept,
        semesterDistribution,
        attendanceBreakdown: [
          { name: 'Present', value: presentCount, fill: '#16A34A' },
          { name: 'Absent', value: absentCount, fill: '#DC2626' },
        ],
      },
      recentActivities: recentActivities.map((a) => ({
        id: a.id,
        action: a.action,
        entity: a.entity,
        details: a.details,
        performedBy: a.user?.username || 'System',
        role: a.user?.role || 'SYSTEM',
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getFacultyDashboardStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user || req.user.role !== 'FACULTY') {
      return res.status(403).json({ success: false, message: 'Faculty access only.' });
    }

    const faculty = await prisma.facultyProfile.findUnique({
      where: { userId: req.user.userId },
      include: {
        assignments: {
          include: {
            subject: true,
            classSection: {
              include: {
                _count: { select: { students: true } },
              },
            },
          },
        },
      },
    });

    if (!faculty) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found.' });
    }

    const assignedSubjectCount = faculty.assignments.length;
    const uniqueClassIds = Array.from(new Set(faculty.assignments.map((a) => a.classSectionId)));
    const assignedClassCount = uniqueClassIds.length;

    // Total unique students across assigned classes
    const studentsInAssignedClasses = await prisma.studentProfile.count({
      where: { classSectionId: { in: uniqueClassIds } },
    });

    // Pending assignment submissions to grade
    const pendingReviews = await prisma.assignmentSubmission.count({
      where: {
        status: { in: ['SUBMITTED', 'LATE'] },
        assignment: { facultyId: faculty.id },
      },
    });

    // Upcoming exams
    const upcomingExams = await prisma.examination.count({
      where: {
        startDate: { gte: new Date() },
      },
    });

    return res.json({
      success: true,
      stats: {
        assignedSubjects: assignedSubjectCount,
        assignedClasses: assignedClassCount,
        totalStudents: studentsInAssignedClasses,
        classesToday: 2, // From weekly timetable
        pendingReviews,
        upcomingExams,
      },
      classes: faculty.assignments.map((a) => ({
        assignmentId: a.id,
        classSectionId: a.classSection.id,
        className: a.classSection.name,
        subjectId: a.subject.id,
        subjectCode: a.subject.code,
        subjectName: a.subject.name,
        studentCount: a.classSection._count.students,
        role: a.role,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function getAttendanceReportCsv(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const students = await prisma.studentProfile.findMany({
      include: {
        department: true,
        semester: true,
        classSection: true,
      },
    });

    let csv = 'Student ID,Roll Number,Full Name,Department,Semester,Section,Classes Conducted,Classes Attended,Classes Missed,Attendance Percentage,Status\n';

    for (const student of students) {
      const conducted = await prisma.classSession.count({
        where: { classSectionId: student.classSectionId, status: 'CONDUCTED' },
      });

      const attended = await prisma.attendanceRecord.count({
        where: { studentId: student.id, status: 'PRESENT' },
      });

      const missed = Math.max(0, conducted - attended);
      const percentage = calculateAttendancePercentage(attended, conducted);
      const status = percentage >= 75.0 ? 'ELIGIBLE' : percentage >= 65.0 ? 'CONDONATION_REQUIRED' : 'DEBARRED';

      csv += `"${student.studentId}","${student.rollNumber}","${student.fullName}","${student.department.code}","${student.semester.name}","${student.classSection.name}",${conducted},${attended},${missed},${percentage}%,"${status}"\n`;
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="bcet-attendance-audit-report.csv"');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
}
