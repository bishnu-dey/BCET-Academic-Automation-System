/**
 * BCET Academic Automation System - Business Logic Calculations
 */

/**
 * Calculate attendance percentage accurately.
 * Attendance Percentage = (Classes Attended / Total Applicable Classes Conducted) * 100
 */
export function calculateAttendancePercentage(attended: number, conducted: number): number {
  if (conducted <= 0) return 100.0;
  if (attended < 0) return 0.0;
  if (attended > conducted) return 100.0;
  const raw = (attended / conducted) * 100;
  return Math.round(raw * 10) / 10; // 1 decimal place
}

/**
 * Determine attendance tier status based on BCET academic policy:
 * - Green (>= 75%): Eligible for examinations
 * - Amber (65% - 74.9%): Requires condonation approval
 * - Red (< 65%): Debarred / critical alert
 */
export function getAttendanceStatus(percentage: number): 'NORMAL' | 'WARNING' | 'CRITICAL' {
  if (percentage >= 75.0) return 'NORMAL';
  if (percentage >= 65.0) return 'WARNING';
  return 'CRITICAL';
}

/**
 * Calculate percentage score for assessments
 */
export function calculateMarksPercentage(obtained: number, maxMarks: number): number {
  if (maxMarks <= 0) return 0.0;
  if (obtained < 0) return 0.0;
  const raw = (obtained / maxMarks) * 100;
  return Math.round(raw * 10) / 10;
}

/**
 * Standard university grading standard:
 * O (Outstanding): >= 90%
 * E (Excellent): 80% - 89.9%
 * A (Very Good): 70% - 79.9%
 * B (Good): 60% - 69.9%
 * C (Fair): 50% - 59.9%
 * D (Pass): 40% - 49.9%
 * F (Fail): < 40%
 */
export function calculateGrade(percentage: number): { grade: string; gradePoint: number; status: 'PASS' | 'FAIL' } {
  if (percentage >= 90) return { grade: 'O', gradePoint: 10, status: 'PASS' };
  if (percentage >= 80) return { grade: 'E', gradePoint: 9, status: 'PASS' };
  if (percentage >= 70) return { grade: 'A', gradePoint: 8, status: 'PASS' };
  if (percentage >= 60) return { grade: 'B', gradePoint: 7, status: 'PASS' };
  if (percentage >= 50) return { grade: 'C', gradePoint: 6, status: 'PASS' };
  if (percentage >= 40) return { grade: 'D', gradePoint: 5, status: 'PASS' };
  return { grade: 'F', gradePoint: 0, status: 'FAIL' };
}

/**
 * Calculate assignment urgency and status
 */
export function getAssignmentStatus(dueDate: Date, isSubmitted: boolean): 'SUBMITTED' | 'DUE_SOON' | 'ACTIVE' | 'OVERDUE' {
  if (isSubmitted) return 'SUBMITTED';
  const now = new Date();
  const diffHours = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffHours < 0) return 'OVERDUE';
  if (diffHours <= 48) return 'DUE_SOON';
  return 'ACTIVE';
}
