import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting BCET Academic Automation System database seed...');

  // Clean existing tables (in correct relational order)
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.passwordResetToken.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.studyMaterial.deleteMany();
  await prisma.studentMark.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.examination.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.classSession.deleteMany();
  await prisma.timetableEntry.deleteMany();
  await prisma.facultyAssignment.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.facultyProfile.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.classSection.deleteMany();
  await prisma.semester.deleteMany();
  await prisma.academicSession.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();
  await prisma.notice.deleteMany();

  // 1. Password hashes
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const facultyPassword = await bcrypt.hash('Faculty@123', 10);
  const studentPassword = await bcrypt.hash('Student@123', 10);

  // 2. Academic Session
  const session2026 = await prisma.academicSession.create({
    data: {
      name: '2026-2027',
      startDate: new Date('2026-07-01'),
      endDate: new Date('2027-06-30'),
      isActive: true,
    },
  });

  // 3. Departments
  const cseDept = await prisma.department.create({
    data: {
      code: 'CSE',
      name: 'Computer Science & Engineering',
      description: 'Department of Computer Science and Engineering, BCET Durgapur',
      active: true,
    },
  });

  const itDept = await prisma.department.create({
    data: {
      code: 'IT',
      name: 'Information Technology',
      description: 'Department of Information Technology, BCET Durgapur',
      active: true,
    },
  });

  const eceDept = await prisma.department.create({
    data: {
      code: 'ECE',
      name: 'Electronics & Communication Engineering',
      description: 'Department of Electronics and Communication Engineering, BCET Durgapur',
      active: true,
    },
  });

  const meDept = await prisma.department.create({
    data: {
      code: 'ME',
      name: 'Mechanical Engineering',
      description: 'Department of Mechanical Engineering, BCET Durgapur',
      active: true,
    },
  });

  const ceDept = await prisma.department.create({
    data: {
      code: 'CE',
      name: 'Civil Engineering',
      description: 'Department of Civil Engineering, BCET Durgapur',
      active: true,
    },
  });

  const eeDept = await prisma.department.create({
    data: {
      code: 'EE',
      name: 'Electrical Engineering',
      description: 'Department of Electrical Engineering, BCET Durgapur',
      active: true,
    },
  });

  // 4. Semesters (1 to 8)
  const semesters: Record<number, any> = {};
  for (let i = 1; i <= 8; i++) {
    semesters[i] = await prisma.semester.create({
      data: {
        number: i,
        name: `Semester ${i}`,
      },
    });
  }

  // 5. Class Sections
  const cseSectionA = await prisma.classSection.create({
    data: {
      name: 'CSE-A',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      academicSessionId: session2026.id,
      roomNumber: 'Room 301 (Academic Block A)',
    },
  });

  const cseSectionB = await prisma.classSection.create({
    data: {
      name: 'CSE-B',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      academicSessionId: session2026.id,
      roomNumber: 'Room 302 (Academic Block A)',
    },
  });

  const eceSectionA = await prisma.classSection.create({
    data: {
      name: 'ECE-A',
      departmentId: eceDept.id,
      semesterId: semesters[5].id,
      academicSessionId: session2026.id,
      roomNumber: 'Room 204 (Electronics Wing)',
    },
  });

  // 6. Subjects for 5th Sem CSE and ECE
  const dbmsSubject = await prisma.subject.create({
    data: {
      code: 'CS501',
      name: 'Database Management Systems',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      credits: 4,
      type: 'THEORY',
      active: true,
    },
  });

  const daaSubject = await prisma.subject.create({
    data: {
      code: 'CS502',
      name: 'Design & Analysis of Algorithms',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      credits: 4,
      type: 'THEORY',
      active: true,
    },
  });

  const osSubject = await prisma.subject.create({
    data: {
      code: 'CS503',
      name: 'Operating Systems',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      credits: 4,
      type: 'THEORY',
      active: true,
    },
  });

  const dbmsLabSubject = await prisma.subject.create({
    data: {
      code: 'CS591',
      name: 'DBMS Laboratory',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      credits: 2,
      type: 'PRACTICAL',
      active: true,
    },
  });

  const mpSubject = await prisma.subject.create({
    data: {
      code: 'EC501',
      name: 'Microprocessors & Microcontrollers',
      departmentId: eceDept.id,
      semesterId: semesters[5].id,
      credits: 4,
      type: 'THEORY',
      active: true,
    },
  });

  // 7. Users and Profiles
  // Admin User
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@bcet.edu.in',
      username: 'admin',
      passwordHash: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  // Faculty 1: Dr. Subhash Dey (CSE)
  const facUser1 = await prisma.user.create({
    data: {
      email: 'subhash.dey@bcet.edu.in',
      username: 'subhash.dey',
      passwordHash: facultyPassword,
      role: 'FACULTY',
      status: 'ACTIVE',
    },
  });

  const facProfile1 = await prisma.facultyProfile.create({
    data: {
      userId: facUser1.id,
      facultyId: 'BCET-FAC-CSE-01',
      fullName: 'Dr. Subhash Dey',
      departmentId: cseDept.id,
      designation: 'Associate Professor & HOD',
      phone: '+91 94340 12345',
      accountStatus: 'ACTIVE',
    },
  });

  // Faculty 2: Prof. Ananya Sen (CSE)
  const facUser2 = await prisma.user.create({
    data: {
      email: 'ananya.sen@bcet.edu.in',
      username: 'ananya.sen',
      passwordHash: facultyPassword,
      role: 'FACULTY',
      status: 'ACTIVE',
    },
  });

  const facProfile2 = await prisma.facultyProfile.create({
    data: {
      userId: facUser2.id,
      facultyId: 'BCET-FAC-CSE-02',
      fullName: 'Prof. Ananya Sen',
      departmentId: cseDept.id,
      designation: 'Assistant Professor',
      phone: '+91 94340 67890',
      accountStatus: 'ACTIVE',
    },
  });

  // Faculty 3: Dr. Rajesh Sharma (ECE)
  const facUser3 = await prisma.user.create({
    data: {
      email: 'rajesh.sharma@bcet.edu.in',
      username: 'rajesh.sharma',
      passwordHash: facultyPassword,
      role: 'FACULTY',
      status: 'ACTIVE',
    },
  });

  const facProfile3 = await prisma.facultyProfile.create({
    data: {
      userId: facUser3.id,
      facultyId: 'BCET-FAC-ECE-01',
      fullName: 'Dr. Rajesh Sharma',
      departmentId: eceDept.id,
      designation: 'Professor',
      phone: '+91 94340 11223',
      accountStatus: 'ACTIVE',
    },
  });

  // Faculty Assignments
  await prisma.facultyAssignment.create({
    data: {
      facultyId: facProfile1.id,
      subjectId: dbmsSubject.id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      role: 'PRIMARY_INSTRUCTOR',
    },
  });

  await prisma.facultyAssignment.create({
    data: {
      facultyId: facProfile1.id,
      subjectId: dbmsLabSubject.id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      role: 'LAB_INSTRUCTOR',
    },
  });

  await prisma.facultyAssignment.create({
    data: {
      facultyId: facProfile2.id,
      subjectId: osSubject.id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      role: 'PRIMARY_INSTRUCTOR',
    },
  });

  await prisma.facultyAssignment.create({
    data: {
      facultyId: facProfile2.id,
      subjectId: daaSubject.id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      role: 'PRIMARY_INSTRUCTOR',
    },
  });

  await prisma.facultyAssignment.create({
    data: {
      facultyId: facProfile3.id,
      subjectId: mpSubject.id,
      classSectionId: eceSectionA.id,
      academicSessionId: session2026.id,
      role: 'PRIMARY_INSTRUCTOR',
    },
  });

  // Students
  // Student 1: Rahul Verma (High Attendance - ~87.5%)
  const studentUser1 = await prisma.user.create({
    data: {
      email: 'rahul.verma@bcet.edu.in',
      username: 'rahul.verma',
      passwordHash: studentPassword,
      role: 'STUDENT',
      status: 'ACTIVE',
    },
  });

  const studentProfile1 = await prisma.studentProfile.create({
    data: {
      userId: studentUser1.id,
      studentId: 'BCET2026CS101',
      rollNumber: '10101',
      fullName: 'Rahul Verma',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      enrollmentDate: new Date('2024-08-01'),
      phone: '+91 98320 11111',
      accountStatus: 'ACTIVE',
    },
  });

  // Student 2: Priya Mukherjee (Amber Attendance - ~68.8%)
  const studentUser2 = await prisma.user.create({
    data: {
      email: 'priya.mukherjee@bcet.edu.in',
      username: 'priya.mukherjee',
      passwordHash: studentPassword,
      role: 'STUDENT',
      status: 'ACTIVE',
    },
  });

  const studentProfile2 = await prisma.studentProfile.create({
    data: {
      userId: studentUser2.id,
      studentId: 'BCET2026CS102',
      rollNumber: '10102',
      fullName: 'Priya Mukherjee',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      enrollmentDate: new Date('2024-08-01'),
      phone: '+91 98320 22222',
      accountStatus: 'ACTIVE',
    },
  });

  // Student 3: Amit Das (Low Attendance - ~56.3% Red Alert)
  const studentUser3 = await prisma.user.create({
    data: {
      email: 'amit.das@bcet.edu.in',
      username: 'amit.das',
      passwordHash: studentPassword,
      role: 'STUDENT',
      status: 'ACTIVE',
    },
  });

  const studentProfile3 = await prisma.studentProfile.create({
    data: {
      userId: studentUser3.id,
      studentId: 'BCET2026CS103',
      rollNumber: '10103',
      fullName: 'Amit Das',
      departmentId: cseDept.id,
      semesterId: semesters[5].id,
      classSectionId: cseSectionA.id,
      academicSessionId: session2026.id,
      enrollmentDate: new Date('2024-08-01'),
      phone: '+91 98320 33333',
      accountStatus: 'ACTIVE',
    },
  });

  // Student 4: Sneha Banerjee (ECE Student)
  const studentUser4 = await prisma.user.create({
    data: {
      email: 'sneha.banerjee@bcet.edu.in',
      username: 'sneha.banerjee',
      passwordHash: studentPassword,
      role: 'STUDENT',
      status: 'ACTIVE',
    },
  });

  const studentProfile4 = await prisma.studentProfile.create({
    data: {
      userId: studentUser4.id,
      studentId: 'BCET2026EC201',
      rollNumber: '10201',
      fullName: 'Sneha Banerjee',
      departmentId: eceDept.id,
      semesterId: semesters[5].id,
      classSectionId: eceSectionA.id,
      academicSessionId: session2026.id,
      enrollmentDate: new Date('2024-08-01'),
      phone: '+91 98320 44444',
      accountStatus: 'ACTIVE',
    },
  });

  // 8. Class Sessions & Real Attendance Records
  // Generate 16 sessions for DBMS (CS501)
  const dbmsDates = [
    '2026-10-05', '2026-10-07', '2026-10-09', '2026-10-12',
    '2026-10-14', '2026-10-16', '2026-10-19', '2026-10-21',
    '2026-10-23', '2026-10-26', '2026-10-28', '2026-10-30',
    '2026-11-02', '2026-11-04', '2026-11-06', '2026-11-09',
  ];

  for (let idx = 0; idx < dbmsDates.length; idx++) {
    const session = await prisma.classSession.create({
      data: {
        classSectionId: cseSectionA.id,
        subjectId: dbmsSubject.id,
        facultyId: facProfile1.id,
        sessionDate: new Date(`${dbmsDates[idx]}T09:30:00Z`),
        startTime: '09:30',
        endTime: '10:30',
        topic: `DBMS Unit Lecture #${idx + 1} - Concepts and Applications`,
        status: 'CONDUCTED',
        createdById: facUser1.id,
      },
    });

    // Student 1 (Rahul): Present in 14 of 16 (absent in #3, #11)
    const s1Status = (idx === 3 || idx === 11) ? 'ABSENT' : 'PRESENT';
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile1.id,
        status: s1Status,
        recordedById: facUser1.id,
      },
    });

    // Student 2 (Priya): Present in 11 of 16 (absent in #2, #5, #8, #12, #14)
    const s2Status = [2, 5, 8, 12, 14].includes(idx) ? 'ABSENT' : 'PRESENT';
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile2.id,
        status: s2Status,
        recordedById: facUser1.id,
      },
    });

    // Student 3 (Amit): Present in 9 of 16 (absent in #1, #3, #6, #7, #9, #13, #15)
    const s3Status = [1, 3, 6, 7, 9, 13, 15].includes(idx) ? 'ABSENT' : 'PRESENT';
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile3.id,
        status: s3Status,
        recordedById: facUser1.id,
      },
    });
  }

  // Generate 12 sessions for Operating Systems (CS503)
  const osDates = [
    '2026-10-06', '2026-10-08', '2026-10-13', '2026-10-15',
    '2026-10-20', '2026-10-22', '2026-10-27', '2026-10-29',
    '2026-11-03', '2026-11-05', '2026-11-10', '2026-11-12',
  ];

  for (let idx = 0; idx < osDates.length; idx++) {
    const session = await prisma.classSession.create({
      data: {
        classSectionId: cseSectionA.id,
        subjectId: osSubject.id,
        facultyId: facProfile2.id,
        sessionDate: new Date(`${osDates[idx]}T11:45:00Z`),
        startTime: '11:45',
        endTime: '12:45',
        topic: `OS Lecture #${idx + 1} - Process & Memory Management`,
        status: 'CONDUCTED',
        createdById: facUser2.id,
      },
    });

    // Rahul: 11 of 12 present (91.7%)
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile1.id,
        status: idx === 4 ? 'ABSENT' : 'PRESENT',
        recordedById: facUser2.id,
      },
    });

    // Priya: 9 of 12 present (75.0%)
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile2.id,
        status: [3, 7, 10].includes(idx) ? 'ABSENT' : 'PRESENT',
        recordedById: facUser2.id,
      },
    });

    // Amit: 7 of 12 present (58.3%)
    await prisma.attendanceRecord.create({
      data: {
        classSessionId: session.id,
        studentId: studentProfile3.id,
        status: [1, 2, 6, 8, 11].includes(idx) ? 'ABSENT' : 'PRESENT',
        recordedById: facUser2.id,
      },
    });
  }

  // 9. Examinations & Assessments & Marks
  const midTermExam = await prisma.examination.create({
    data: {
      name: 'Mid-Semester Assessment Autumn 2026',
      academicSessionId: session2026.id,
      semesterId: semesters[5].id,
      examType: 'MID_TERM',
      startDate: new Date('2026-10-15'),
      endDate: new Date('2026-10-22'),
      isPublished: true,
      publishedAt: new Date('2026-10-25'),
    },
  });

  const dbmsAssessment = await prisma.assessment.create({
    data: {
      examinationId: midTermExam.id,
      subjectId: dbmsSubject.id,
      maxMarks: 30,
      passingMarks: 12,
      weightage: 30,
    },
  });

  const osAssessment = await prisma.assessment.create({
    data: {
      examinationId: midTermExam.id,
      subjectId: osSubject.id,
      maxMarks: 30,
      passingMarks: 12,
      weightage: 30,
    },
  });

  const daaAssessment = await prisma.assessment.create({
    data: {
      examinationId: midTermExam.id,
      subjectId: daaSubject.id,
      maxMarks: 30,
      passingMarks: 12,
      weightage: 30,
    },
  });

  // Marks for Rahul Verma
  await prisma.studentMark.create({
    data: {
      assessmentId: dbmsAssessment.id,
      studentId: studentProfile1.id,
      marksObtained: 27.5,
      status: 'PUBLISHED',
      enteredById: facUser1.id,
      remarks: 'Outstanding analytical clarity and normalization solutions.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: osAssessment.id,
      studentId: studentProfile1.id,
      marksObtained: 26.0,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Very good understanding of synchronization primitives.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: daaAssessment.id,
      studentId: studentProfile1.id,
      marksObtained: 25.0,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Good grasp of dynamic programming concepts.',
    },
  });

  // Marks for Priya Mukherjee
  await prisma.studentMark.create({
    data: {
      assessmentId: dbmsAssessment.id,
      studentId: studentProfile2.id,
      marksObtained: 23.0,
      status: 'PUBLISHED',
      enteredById: facUser1.id,
      remarks: 'Good performance, work on advanced relational calculus.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: osAssessment.id,
      studentId: studentProfile2.id,
      marksObtained: 21.5,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Solid grasp of scheduling algorithms.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: daaAssessment.id,
      studentId: studentProfile2.id,
      marksObtained: 22.0,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Well-structured algorithm design answers.',
    },
  });

  // Marks for Amit Das
  await prisma.studentMark.create({
    data: {
      assessmentId: dbmsAssessment.id,
      studentId: studentProfile3.id,
      marksObtained: 14.5,
      status: 'PUBLISHED',
      enteredById: facUser1.id,
      remarks: 'Passed. Needs improvement in SQL subqueries and indexing.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: osAssessment.id,
      studentId: studentProfile3.id,
      marksObtained: 15.0,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Marginal pass. Must attend tutorial sessions for memory management.',
    },
  });

  await prisma.studentMark.create({
    data: {
      assessmentId: daaAssessment.id,
      studentId: studentProfile3.id,
      marksObtained: 16.0,
      status: 'PUBLISHED',
      enteredById: facUser2.id,
      remarks: 'Average performance.',
    },
  });

  // 10. Assignments & Submissions
  const assignment1 = await prisma.assignment.create({
    data: {
      title: 'SQL Query Optimization and Index Benchmarking',
      description: 'Analyze execution plans for multi-table joins on a dataset of 500,000 records. Create B-tree and hash indexes, evaluate latency differences, and submit a comprehensive technical analysis.',
      subjectId: dbmsSubject.id,
      classSectionId: cseSectionA.id,
      facultyId: facProfile1.id,
      maxMarks: 50,
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), // 6 days from now
      status: 'PUBLISHED',
    },
  });

  const assignment2 = await prisma.assignment.create({
    data: {
      title: 'Process Scheduling Simulation in C/C++',
      description: 'Implement FCFS, SJF (Preemptive and Non-Preemptive), and Round Robin with configurable quantum. Output Gantt charts and calculate average waiting time and turnaround time.',
      subjectId: osSubject.id,
      classSectionId: cseSectionA.id,
      facultyId: facProfile2.id,
      maxMarks: 50,
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago (Past due)
      status: 'CLOSED',
    },
  });

  const assignment3 = await prisma.assignment.create({
    data: {
      title: 'Dynamic Programming vs Greedy Algorithms Case Study',
      description: 'Compare the Fractional Knapsack vs 0/1 Knapsack problem with mathematical correctness proofs and empirical time complexity charts in Python or C++.',
      subjectId: daaSubject.id,
      classSectionId: cseSectionA.id,
      facultyId: facProfile2.id,
      maxMarks: 40,
      dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
      status: 'PUBLISHED',
    },
  });

  // Submission for Assignment 2 (Reviewed)
  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: assignment2.id,
      studentId: studentProfile1.id,
      submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      status: 'REVIEWED',
      marksAwarded: 48,
      feedback: 'Flawless C implementation with excellent terminal-based Gantt chart visualization.',
      submissionText: 'GitHub Repository: https://github.com/rahul-verma/bcet-os-scheduler\nCode passes all unit tests for round robin and preemptive priority scheduling.',
    },
  });

  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: assignment2.id,
      studentId: studentProfile2.id,
      submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      status: 'REVIEWED',
      marksAwarded: 42,
      feedback: 'Good implementation. Corner case with equal arrival times handled well.',
      submissionText: 'Implemented in C++ using STL queues. Tested with standard test bench vectors.',
    },
  });

  // 11. Study Materials
  await prisma.studyMaterial.create({
    data: {
      title: 'DBMS Unit 1: Relational Algebra & Calculus Lecture Notes',
      description: 'Comprehensive notes covering Selection, Projection, Cartesian Product, Joins, and Tuple Relational Calculus with worked examples.',
      subjectId: dbmsSubject.id,
      facultyId: facProfile1.id,
      fileUrl: '/materials/dbms-unit-1-relational-algebra.pdf',
      fileType: 'PDF',
    },
  });

  await prisma.studyMaterial.create({
    data: {
      title: 'DBMS Unit 2: Transaction Processing & Concurrency Control',
      description: 'ACID properties, Serializability, Two-Phase Locking (2PL), and Timestamp-based protocols.',
      subjectId: dbmsSubject.id,
      facultyId: facProfile1.id,
      fileUrl: '/materials/dbms-unit-2-transactions-2pl.pdf',
      fileType: 'PDF',
    },
  });

  await prisma.studyMaterial.create({
    data: {
      title: 'Operating Systems: Semaphores & Deadlock Handling Handout',
      description: 'Detailed study notes on Banker\'s algorithm, resource allocation graphs, and dining philosophers solution.',
      subjectId: osSubject.id,
      facultyId: facProfile2.id,
      fileUrl: '/materials/os-deadlock-and-semaphores.pdf',
      fileType: 'PDF',
    },
  });

  await prisma.studyMaterial.create({
    data: {
      title: 'Design & Analysis of Algorithms: Recurrence Relations Cheat Sheet',
      description: 'Master theorem formulas, recursion tree diagrams, and substitution method examples.',
      subjectId: daaSubject.id,
      facultyId: facProfile2.id,
      fileUrl: '/materials/daa-recurrence-relations.pdf',
      fileType: 'PDF',
    },
  });

  // 12. Timetable Entries for CSE-A
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  
  // Mon
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsSubject.id, facultyId: facProfile1.id, dayOfWeek: 'MON', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: osSubject.id, facultyId: facProfile2.id, dayOfWeek: 'MON', startTime: '10:30', endTime: '11:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: daaSubject.id, facultyId: facProfile2.id, dayOfWeek: 'MON', startTime: '11:45', endTime: '12:45', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsLabSubject.id, facultyId: facProfile1.id, dayOfWeek: 'MON', startTime: '01:45', endTime: '03:45', classroom: 'CS Lab 2' },
  });

  // Tue
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: daaSubject.id, facultyId: facProfile2.id, dayOfWeek: 'TUE', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsSubject.id, facultyId: facProfile1.id, dayOfWeek: 'TUE', startTime: '10:30', endTime: '11:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: osSubject.id, facultyId: facProfile2.id, dayOfWeek: 'TUE', startTime: '11:45', endTime: '12:45', classroom: 'Room 301' },
  });

  // Wed
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: osSubject.id, facultyId: facProfile2.id, dayOfWeek: 'WED', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsSubject.id, facultyId: facProfile1.id, dayOfWeek: 'WED', startTime: '10:30', endTime: '11:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: daaSubject.id, facultyId: facProfile2.id, dayOfWeek: 'WED', startTime: '11:45', endTime: '12:45', classroom: 'Room 301' },
  });

  // Thu
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsSubject.id, facultyId: facProfile1.id, dayOfWeek: 'THU', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: osSubject.id, facultyId: facProfile2.id, dayOfWeek: 'THU', startTime: '10:30', endTime: '11:30', classroom: 'Room 301' },
  });

  // Fri
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: daaSubject.id, facultyId: facProfile2.id, dayOfWeek: 'FRI', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: dbmsSubject.id, facultyId: facProfile1.id, dayOfWeek: 'FRI', startTime: '10:30', endTime: '11:30', classroom: 'Room 301' },
  });

  // Sat
  await prisma.timetableEntry.create({
    data: { classSectionId: cseSectionA.id, subjectId: osSubject.id, facultyId: facProfile2.id, dayOfWeek: 'SAT', startTime: '09:30', endTime: '10:30', classroom: 'Room 301' },
  });

  // 13. Institutional Notices
  await prisma.notice.create({
    data: {
      title: 'Mandatory 75% Attendance Requirement for End-Semester Examinations 2026',
      category: 'ACADEMIC',
      priority: 'HIGH',
      content: 'As per academic regulations of Bengal College of Engineering and Technology, students are required to maintain a minimum of 75% aggregate attendance in all theory and laboratory classes to be eligible to sit for the university end-semester examinations. Students with attendance between 65% and 74% will require formal medical condonation review. Students below 65% will be strictly debarred.',
      createdById: adminUser.id,
      isPublished: true,
    },
  });

  await prisma.notice.create({
    data: {
      title: 'Autumn 2026 Mid-Semester Examination Results Published',
      category: 'EXAM',
      priority: 'HIGH',
      content: 'The results for the Mid-Semester Assessments held in October 2026 have been reviewed and published across all departments. Students can log in to their student portals to view subject-wise scores and download individual digital scorecards.',
      createdById: adminUser.id,
      isPublished: true,
    },
  });

  await prisma.notice.create({
    data: {
      title: 'National Conference on Intelligent Systems & Robotics (NCISR 2026)',
      category: 'EVENT',
      priority: 'NORMAL',
      content: 'The Department of Computer Science & Engineering invites original research papers and project demonstrations from undergraduate students for NCISR 2026. Selected papers will be published with ISBN indexed proceedings.',
      createdById: facUser1.id,
      isPublished: true,
    },
  });

  await prisma.notice.create({
    data: {
      title: 'Campus Recruitment Preparation & Mock Assessment Schedule',
      category: 'GENERAL',
      priority: 'NORMAL',
      content: 'Training & Placement Cell will conduct diagnostic coding rounds and core technical aptitude tests every Saturday between 2:00 PM and 4:30 PM for 5th and 7th semester students.',
      createdById: adminUser.id,
      isPublished: true,
    },
  });

  // 14. Notifications for Rahul Verma
  await prisma.notification.create({
    data: {
      userId: studentUser1.id,
      title: 'Mid-Term Results Published',
      message: 'Your Mid-Semester examination scores for CS501, CS502, and CS503 are now available in your Results portal.',
      type: 'SUCCESS',
      link: '/student/results',
    },
  });

  await prisma.notification.create({
    data: {
      userId: studentUser1.id,
      title: 'Assignment Graded',
      message: 'Prof. Ananya Sen has reviewed your Process Scheduling Simulation submission: 48/50 awarded.',
      type: 'INFO',
      link: '/student/assignments',
    },
  });

  await prisma.notification.create({
    data: {
      userId: studentUser1.id,
      title: 'Assignment Deadline Approaching',
      message: 'SQL Query Optimization project is due in 6 days. Please ensure timely submission.',
      type: 'WARNING',
      link: '/student/assignments',
    },
  });

  // Notification for Amit Das (Attendance Warning)
  await prisma.notification.create({
    data: {
      userId: studentUser3.id,
      title: 'Attendance Alert (Action Required)',
      message: 'Your overall attendance is currently below 65%. Please meet your faculty advisor and HOD Dr. Subhash Dey immediately.',
      type: 'WARNING',
      link: '/student/attendance',
    },
  });

  // Notification for Dr. Subhash Dey (Faculty)
  await prisma.notification.create({
    data: {
      userId: facUser1.id,
      title: 'Attendance Submission Confirmed',
      message: 'Attendance for CS501 (Class: CSE-A) has been recorded successfully for the latest lecture.',
      type: 'SUCCESS',
      link: '/faculty/attendance-history',
    },
  });

  // 15. Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'SYSTEM_BOOTSTRAP',
      entity: 'SYSTEM',
      entityId: 'BCET-SYSTEM',
      details: 'BCET Academic Automation System initialized with academic session 2026-2027.',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: facUser1.id,
      action: 'ATTENDANCE_MARKED',
      entity: 'ATTENDANCE',
      details: 'Conducted session and marked attendance for CS501 (CSE-A).',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: adminUser.id,
      action: 'MARKS_PUBLISHED',
      entity: 'EXAMINATION',
      entityId: midTermExam.id,
      details: 'Published Mid-Semester Assessment Autumn 2026 marks for Semester 5.',
    },
  });

  console.log('✅ BCET database seeded successfully with realistic institutional data!');
  console.log('\n--- DEMO USER CREDENTIALS ---');
  console.log('1. Admin:   admin@bcet.edu.in         / Admin@123');
  console.log('2. Faculty: subhash.dey@bcet.edu.in   / Faculty@123 (HOD & Faculty CSE)');
  console.log('3. Faculty: ananya.sen@bcet.edu.in    / Faculty@123 (Faculty CSE)');
  console.log('4. Faculty: rajesh.sharma@bcet.edu.in / Faculty@123 (Faculty ECE)');
  console.log('5. Student: rahul.verma@bcet.edu.in   / Student@123 (High Attendance, CSE 5th Sem)');
  console.log('6. Student: priya.mukherjee@bcet.edu.in / Student@123 (Average Attendance, CSE 5th Sem)');
  console.log('7. Student: amit.das@bcet.edu.in      / Student@123 (Low Attendance Alert, CSE 5th Sem)');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
