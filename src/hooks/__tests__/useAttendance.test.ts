import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAttendance } from '../useAttendance';
import type { CheckInData, CheckOutData } from '../../types';

// Create a robust localStorage mock
const createLocalStorageMock = () => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(key => delete store[key]);
    }),
    length: Object.keys(store).length,
    key: vi.fn((index: number) => Object.keys(store)[index] || null),
  };
};

describe('useAttendance', () => {
  let localStorageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    localStorageMock = createLocalStorageMock();
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
  });

  it('should initialize with empty attendance records', () => {
    const { result } = renderHook(() => useAttendance());
    expect(result.current.attendanceRecords).toEqual([]);
  });

  it('should check in an employee', () => {
    const { result } = renderHook(() => useAttendance());

    const checkInData: CheckInData = {
      empId: 'EMP123456ABC',
      checkIn: '2024-01-01T09:00',
      date: '2024-01-01',
    };

    act(() => {
      result.current.checkIn(checkInData);
    });

    expect(result.current.attendanceRecords).toHaveLength(1);
    expect(result.current.attendanceRecords[0]).toMatchObject({
      empId: 'EMP123456ABC',
      checkIn: '2024-01-01T09:00',
      date: '2024-01-01',
    });
    expect(result.current.attendanceRecords[0].checkOut).toBeUndefined();
  });

  it('should not allow duplicate check-ins for the same date', () => {
    const { result } = renderHook(() => useAttendance());

    const checkInData: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    act(() => {
      result.current.checkIn(checkInData);
    });

    expect(() => {
      act(() => {
        result.current.checkIn(checkInData);
      });
    }).toThrow('Employee is already checked in for this date');
  });

  it('should check out an employee', () => {
    const { result } = renderHook(() => useAttendance());

    const checkInData: CheckInData = {
      empId: 'EMP123456ABC',
      checkIn: '2024-01-01T09:00',
      date: '2024-01-01',
    };

    const checkOutData: CheckOutData = {
      empId: 'EMP123456ABC',
      checkOut: '2024-01-01T17:30',
      date: '2024-01-01',
    };

    act(() => {
      result.current.checkIn(checkInData);
    });

    act(() => {
      result.current.checkOut(checkOutData);
    });

    expect(result.current.attendanceRecords[0].checkOut).toBe('2024-01-01T17:30');
    expect(result.current.attendanceRecords[0].workingHours).toBe(8.5);
  });

  it('should not allow check-out without check-in', () => {
    const { result } = renderHook(() => useAttendance());

    const checkOutData: CheckOutData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    expect(() => {
      act(() => {
        result.current.checkOut(checkOutData);
      });
    }).toThrow('No active check-in found for this employee and date');
  });

  it('should get attendance by employee', () => {
    const { result } = renderHook(() => useAttendance());

    const emp1CheckIn: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    const emp2CheckIn: CheckInData = {
      empId: 'EMP789012DEF',
      date: '2024-01-01',
    };

    act(() => {
      result.current.checkIn(emp1CheckIn);
      result.current.checkIn(emp2CheckIn);
    });

    const emp1Records = result.current.getAttendanceByEmployee('EMP123456ABC');
    expect(emp1Records).toHaveLength(1);
    expect(emp1Records[0].empId).toBe('EMP123456ABC');

    const emp2Records = result.current.getAttendanceByEmployee('EMP789012DEF');
    expect(emp2Records).toHaveLength(1);
    expect(emp2Records[0].empId).toBe('EMP789012DEF');
  });

  it('should get attendance by date', () => {
    const { result } = renderHook(() => useAttendance());

    const checkIn1: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    const checkIn2: CheckInData = {
      empId: 'EMP789012DEF',
      date: '2024-01-01',
    };

    const checkIn3: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-02',
    };

    act(() => {
      result.current.checkIn(checkIn1);
      result.current.checkIn(checkIn2);
      result.current.checkIn(checkIn3);
    });

    const jan1Records = result.current.getAttendanceByDate('2024-01-01');
    expect(jan1Records).toHaveLength(2);

    const jan2Records = result.current.getAttendanceByDate('2024-01-02');
    expect(jan2Records).toHaveLength(1);
  });

  it('should get employee status', () => {
    const { result } = renderHook(() => useAttendance());

    const checkInData: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    // Before check-in
    let status = result.current.getEmployeeStatus('EMP123456ABC', '2024-01-01');
    expect(status.isCheckedIn).toBe(false);
    expect(status.record).toBeNull();

    // After check-in
    act(() => {
      result.current.checkIn(checkInData);
    });

    status = result.current.getEmployeeStatus('EMP123456ABC', '2024-01-01');
    expect(status.isCheckedIn).toBe(true);
    expect(status.record).toBeTruthy();

    // After check-out
    act(() => {
      result.current.checkOut({ empId: 'EMP123456ABC', date: '2024-01-01' });
    });

    status = result.current.getEmployeeStatus('EMP123456ABC', '2024-01-01');
    expect(status.isCheckedIn).toBe(false);
    expect(status.record).toBeTruthy();
  });

  it('should delete attendance record', () => {
    const { result } = renderHook(() => useAttendance());

    const checkInData: CheckInData = {
      empId: 'EMP123456ABC',
      date: '2024-01-01',
    };

    let recordId: string;

    act(() => {
      const record = result.current.checkIn(checkInData);
      recordId = record.id;
    });

    expect(result.current.attendanceRecords).toHaveLength(1);

    act(() => {
      const deleted = result.current.deleteAttendanceRecord(recordId);
      expect(deleted).toBe(true);
    });

    expect(result.current.attendanceRecords).toHaveLength(0);
  });

  it('should calculate total working hours', () => {
    const { result } = renderHook(() => useAttendance());

    // Day 1: 8 hours
    act(() => {
      result.current.checkIn({
        empId: 'EMP123456ABC',
        checkIn: '2024-01-01T09:00',
        date: '2024-01-01',
      });
      result.current.checkOut({
        empId: 'EMP123456ABC',
        checkOut: '2024-01-01T17:00',
        date: '2024-01-01',
      });
    });

    // Day 2: 7.5 hours
    act(() => {
      result.current.checkIn({
        empId: 'EMP123456ABC',
        checkIn: '2024-01-02T09:00',
        date: '2024-01-02',
      });
      result.current.checkOut({
        empId: 'EMP123456ABC',
        checkOut: '2024-01-02T16:30',
        date: '2024-01-02',
      });
    });

    const totalHours = result.current.getTotalWorkingHours('EMP123456ABC');
    expect(totalHours).toBe(15.5);

    const day1Hours = result.current.getTotalWorkingHours(
      'EMP123456ABC',
      '2024-01-01',
      '2024-01-01'
    );
    expect(day1Hours).toBe(8);
  });
});
