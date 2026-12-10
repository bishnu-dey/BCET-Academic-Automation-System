import { describe, it, expect } from 'vitest';
import {
  calculateAttendancePercentage,
  getAttendanceStatus,
  calculateMarksPercentage,
  calculateGrade,
  getAssignmentStatus,
} from '../src/utils/calculations';

describe('BCET Academic Calculations Unit Tests', () => {
  describe('calculateAttendancePercentage', () => {
    it('should correctly calculate standard attendance percentage', () => {
      // 14 attended out of 16 conducted -> 87.5%
      expect(calculateAttendancePercentage(14, 16)).toBe(87.5);
    });

    it('should return 100% when 0 classes have been conducted yet', () => {
      expect(calculateAttendancePercentage(0, 0)).toBe(100.0);
    });

    it('should return 0% when 0 classes attended out of 10 conducted', () => {
      expect(calculateAttendancePercentage(0, 10)).toBe(0.0);
    });

    it('should return 100% when attended equals conducted', () => {
      expect(calculateAttendancePercentage(25, 25)).toBe(100.0);
    });

    it('should round to 1 decimal place properly', () => {
      // 11 / 16 = 68.75% -> 68.8%
      expect(calculateAttendancePercentage(11, 16)).toBe(68.8);
      // 9 / 16 = 56.25% -> 56.3%
      expect(calculateAttendancePercentage(9, 16)).toBe(56.3);
    });
  });

  describe('getAttendanceStatus', () => {
    it('should return NORMAL for attendance >= 75%', () => {
      expect(getAttendanceStatus(75.0)).toBe('NORMAL');
      expect(getAttendanceStatus(87.5)).toBe('NORMAL');
      expect(getAttendanceStatus(100.0)).toBe('NORMAL');
    });

    it('should return WARNING for attendance between 65% and 74.9%', () => {
      expect(getAttendanceStatus(65.0)).toBe('WARNING');
      expect(getAttendanceStatus(68.8)).toBe('WARNING');
      expect(getAttendanceStatus(74.9)).toBe('WARNING');
    });

    it('should return CRITICAL for attendance < 65%', () => {
      expect(getAttendanceStatus(64.9)).toBe('CRITICAL');
      expect(getAttendanceStatus(56.3)).toBe('CRITICAL');
      expect(getAttendanceStatus(0.0)).toBe('CRITICAL');
    });
  });

  describe('calculateMarksPercentage & calculateGrade', () => {
    it('should calculate accurate percentage for 27.5 out of 30', () => {
      // 27.5 / 30 = 91.666...% -> 91.7%
      const pct = calculateMarksPercentage(27.5, 30);
      expect(pct).toBe(91.7);
      const grade = calculateGrade(pct);
      expect(grade.grade).toBe('O');
      expect(grade.gradePoint).toBe(10);
      expect(grade.status).toBe('PASS');
    });

    it('should assign E grade for 80% - 89.9%', () => {
      const grade = calculateGrade(85.0);
      expect(grade.grade).toBe('E');
      expect(grade.status).toBe('PASS');
    });

    it('should assign F grade for score below 40%', () => {
      const grade = calculateGrade(35.0);
      expect(grade.grade).toBe('F');
      expect(grade.gradePoint).toBe(0);
      expect(grade.status).toBe('FAIL');
    });
  });

  describe('getAssignmentStatus', () => {
    it('should return SUBMITTED when already submitted', () => {
      const future = new Date(Date.now() + 1000000);
      expect(getAssignmentStatus(future, true)).toBe('SUBMITTED');
    });

    it('should return OVERDUE when past deadline and unsubmitted', () => {
      const past = new Date(Date.now() - 1000000);
      expect(getAssignmentStatus(past, false)).toBe('OVERDUE');
    });

    it('should return DUE_SOON when due within 48 hours', () => {
      const soon = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hrs
      expect(getAssignmentStatus(soon, false)).toBe('DUE_SOON');
    });

    it('should return ACTIVE when due in more than 48 hours', () => {
      const future = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000); // 5 days
      expect(getAssignmentStatus(future, false)).toBe('ACTIVE');
    });
  });
});
