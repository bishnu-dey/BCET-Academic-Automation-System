export type UserRole = 'ADMIN' | 'FACULTY' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
  studentProfile?: StudentProfile;
  facultyProfile?: FacultyProfile;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentId: string;
  rollNumber: string;
  fullName: string;
  departmentId: string;
  semesterId: string;
  classSectionId: string;
  academicSessionId: string;
  enrollmentDate: string;
  phone?: string;
  accountStatus: string;
  department?: Department;
  semester?: Semester;
  classSection?: ClassSection;
  academicSession?: AcademicSession;
}

export interface FacultyProfile {
  id: string;
  userId: string;
  facultyId: string;
  fullName: string;
  departmentId: string;
  designation: string;
  phone?: string;
  accountStatus: string;
  department?: Department;
  assignments?: FacultyAssignment[];
}

export interface Department {
  id: string;
  code: string;
  name: string;
  description?: string;
  active: boolean;
  _count?: {
    students: number;
    faculty: number;
    subjects: number;
    classSections: number;
  };
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  semesterId: string;
  credits: number;
  type: 'THEORY' | 'PRACTICAL' | 'SEMINAR';
  active: boolean;
  department?: Department;
  semester?: Semester;
}

export interface AcademicSession {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Semester {
  id: string;
  number: number;
  name: string;
}

export interface ClassSection {
  id: string;
  name: string;
  departmentId: string;
  semesterId: string;
  academicSessionId: string;
  roomNumber?: string;
  department?: Department;
  semester?: Semester;
  academicSession?: AcademicSession;
  students?: StudentProfile[];
  _count?: {
    students: number;
    facultyAssignments: number;
  };
}

export interface FacultyAssignment {
  id: string;
  facultyId: string;
  subjectId: string;
  classSectionId: string;
  academicSessionId: string;
  role: string;
  subject: Subject;
  classSection: ClassSection;
}

export interface Notice {
  id: string;
  title: string;
  category: 'ACADEMIC' | 'EXAM' | 'GENERAL' | 'EVENT';
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  content: string;
  isPublished: boolean;
  publishDate: string;
  attachmentUrl?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface AttendanceSubjectItem {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  credits: number;
  type: string;
  classesConducted: number;
  classesAttended: number;
  classesMissed: number;
  percentage: number;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

export interface StudentAttendanceSummary {
  student: {
    fullName: string;
    studentId: string;
    rollNumber: string;
    department: string;
    semester: string;
    classSection: string;
    academicSession: string;
  };
  summary: {
    totalClassesConducted: number;
    totalClassesAttended: number;
    totalClassesMissed: number;
    overallPercentage: number;
    overallStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
    threshold: number;
  };
  subjects: AttendanceSubjectItem[];
  recentHistory: Array<{
    id: string;
    date: string;
    time: string;
    subject: string;
    subjectCode: string;
    faculty: string;
    status: 'PRESENT' | 'ABSENT';
    topic?: string;
  }>;
}

export interface StudentResultItem {
  id: string;
  examinationName: string;
  examType: string;
  subjectCode: string;
  subjectName: string;
  credits: number;
  marksObtained: number;
  maxMarks: number;
  passingMarks: number;
  percentage: number;
  grade: string;
  gradePoint: number;
  resultStatus: 'PASS' | 'FAIL';
  remarks?: string;
  publishedAt?: string;
}

export interface StudentResultsSummary {
  student: {
    fullName: string;
    studentId: string;
    rollNumber: string;
    department: string;
    semester: string;
    classSection: string;
    academicSession: string;
  };
  summary: {
    totalMarksObtained: number;
    totalMaxMarks: number;
    aggregatePercentage: number;
    overallGrade: string;
    academicStanding: 'PASS' | 'FAIL';
  };
  results: StudentResultItem[];
}

export interface AssignmentItem {
  id: string;
  title: string;
  description: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  maxMarks: number;
  dueDate: string;
  attachmentUrl?: string;
  urgency: 'SUBMITTED' | 'DUE_SOON' | 'ACTIVE' | 'OVERDUE';
  submission?: {
    id: string;
    submittedAt: string;
    status: 'SUBMITTED' | 'LATE' | 'REVIEWED';
    marksAwarded?: number;
    feedback?: string;
    submissionText?: string;
    fileUrl?: string;
  } | null;
}
