import { describe, it, expect, beforeEach } from 'vitest';
import {
  generateEmployeeId,
  generateId,
  formatDateTime,
  parseDateTime,
  formatDate,
  calculateWorkingHours,
  formatWorkingHours,
  isValidEmail,
  getCurrentDateTime,
  getCurrentDate,
} from '../helpers';

describe('helpers', () => {
  describe('generateEmployeeId', () => {
    it('should generate employee ID with correct format', () => {
      const empId = generateEmployeeId();
      expect(empId).toMatch(/^EMP\d{6}[A-Z0-9]{6}$/);
    });

    it('should generate unique employee IDs', () => {
      const id1 = generateEmployeeId();
      const id2 = generateEmployeeId();
      expect(id1).not.toBe(id2);
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(typeof id2).toBe('string');
    });
  });

  describe('formatDateTime', () => {
    it('should format date to ISO string without seconds', () => {
      const date = new Date('2024-01-01T12:30:45.123Z');
      const formatted = formatDateTime(date);
      expect(formatted).toBe('2024-01-01T12:30');
    });
  });

  describe('parseDateTime', () => {
    it('should parse datetime string to Date object', () => {
      const dateTime = '2024-01-01T12:30';
      const parsed = parseDateTime(dateTime);
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed.getFullYear()).toBe(2024);
      expect(parsed.getMonth()).toBe(0); // January is 0
      expect(parsed.getDate()).toBe(1);
    });
  });

  describe('formatDate', () => {
    it('should format date to YYYY-MM-DD format', () => {
      const date = new Date('2024-01-01T12:30:45.123Z');
      const formatted = formatDate(date);
      expect(formatted).toBe('2024-01-01');
    });
  });

  describe('calculateWorkingHours', () => {
    it('should calculate working hours correctly', () => {
      const checkIn = '2024-01-01T09:00';
      const checkOut = '2024-01-01T17:30';
      const hours = calculateWorkingHours(checkIn, checkOut);
      expect(hours).toBe(8.5);
    });

    it('should return 0 for negative time differences', () => {
      const checkIn = '2024-01-01T17:00';
      const checkOut = '2024-01-01T09:00';
      const hours = calculateWorkingHours(checkIn, checkOut);
      expect(hours).toBe(0);
    });

    it('should handle same time', () => {
      const checkIn = '2024-01-01T09:00';
      const checkOut = '2024-01-01T09:00';
      const hours = calculateWorkingHours(checkIn, checkOut);
      expect(hours).toBe(0);
    });
  });

  describe('formatWorkingHours', () => {
    it('should format whole hours correctly', () => {
      const formatted = formatWorkingHours(8);
      expect(formatted).toBe('8h 0m');
    });

    it('should format hours with minutes correctly', () => {
      const formatted = formatWorkingHours(8.5);
      expect(formatted).toBe('8h 30m');
    });

    it('should format fractional minutes correctly', () => {
      const formatted = formatWorkingHours(7.25);
      expect(formatted).toBe('7h 15m');
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.org')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('test.example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('getCurrentDateTime', () => {
    it('should return current datetime in correct format', () => {
      const current = getCurrentDateTime();
      expect(current).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });
  });

  describe('getCurrentDate', () => {
    it('should return current date in correct format', () => {
      const current = getCurrentDate();
      expect(current).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });
});
