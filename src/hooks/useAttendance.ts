import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { AttendanceRecord, CheckInData, CheckOutData } from '../types';
import { generateId, getCurrentDateTime, getCurrentDate, calculateWorkingHours } from '../utils/helpers';

export const useAttendance = () => {
  const [attendanceRecords, setAttendanceRecords] = useLocalStorage<AttendanceRecord[]>('attendance', []);

  const checkIn = useCallback((data: CheckInData): AttendanceRecord => {
    const checkInTime = data.checkIn || getCurrentDateTime();
    const date = data.date || getCurrentDate();

    // Check if already checked in for this date
    const existingRecord = attendanceRecords.find(
      record => record.empId === data.empId && record.date === date && !record.checkOut
    );

    if (existingRecord) {
      throw new Error('Employee is already checked in for this date');
    }

    const newRecord: AttendanceRecord = {
      id: generateId(),
      empId: data.empId,
      checkIn: checkInTime,
      date,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAttendanceRecords(prev => [...prev, newRecord]);
    return newRecord;
  }, [attendanceRecords, setAttendanceRecords]);

  const checkOut = useCallback((data: CheckOutData): AttendanceRecord | null => {
    const checkOutTime = data.checkOut || getCurrentDateTime();
    const date = data.date || getCurrentDate();

    // Check if already checked out for this date
    const existingRecord = attendanceRecords.find(
      record => record.empId === data.empId && record.date === date
    );

    if (!existingRecord) {
      throw new Error('No check-in record found for this employee and date');
    }

    if (existingRecord.checkOut) {
      throw new Error('Employee is already checked out for this date');
    }

    let updatedRecord: AttendanceRecord | null = null;

    setAttendanceRecords(prev => prev.map(record => {
      if (record.empId === data.empId && record.date === date && !record.checkOut) {
        const workingHours = calculateWorkingHours(record.checkIn, checkOutTime);
        updatedRecord = {
          ...record,
          checkOut: checkOutTime,
          workingHours,
          updatedAt: new Date().toISOString(),
        };
        return updatedRecord;
      }
      return record;
    }));

    if (!updatedRecord) {
      throw new Error('Failed to update check-out record');
    }

    return updatedRecord;
  }, [attendanceRecords, setAttendanceRecords]);

  const getAttendanceByEmployee = useCallback((empId: string): AttendanceRecord[] => {
    return attendanceRecords
      .filter(record => record.empId === empId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [attendanceRecords]);

  const getAttendanceByDate = useCallback((date: string): AttendanceRecord[] => {
    return attendanceRecords
      .filter(record => record.date === date)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  }, [attendanceRecords]);

  const getTodayAttendance = useCallback((): AttendanceRecord[] => {
    const today = getCurrentDate();
    return getAttendanceByDate(today);
  }, [getAttendanceByDate]);

  const getEmployeeStatus = useCallback((empId: string, date?: string): {
    isCheckedIn: boolean;
    record: AttendanceRecord | null;
  } => {
    const targetDate = date || getCurrentDate();
    const record = attendanceRecords.find(
      r => r.empId === empId && r.date === targetDate
    );

    return {
      isCheckedIn: Boolean(record && !record.checkOut),
      record: record || null,
    };
  }, [attendanceRecords]);

  const deleteAttendanceRecord = useCallback((recordId: string): boolean => {
    let deleted = false;
    
    setAttendanceRecords(prev => {
      const newRecords = prev.filter(record => record.id !== recordId);
      deleted = newRecords.length !== prev.length;
      return newRecords;
    });

    return deleted;
  }, [setAttendanceRecords]);

  const getTotalWorkingHours = useCallback((empId: string, startDate?: string, endDate?: string): number => {
    const records = getAttendanceByEmployee(empId);
    
    return records
      .filter(record => {
        if (!record.workingHours) return false;
        if (startDate && record.date < startDate) return false;
        if (endDate && record.date > endDate) return false;
        return true;
      })
      .reduce((total, record) => total + (record.workingHours || 0), 0);
  }, [getAttendanceByEmployee]);

  const canCheckIn = useCallback((empId: string, date?: string): boolean => {
    const targetDate = date || getCurrentDate();
    const record = attendanceRecords.find(
      r => r.empId === empId && r.date === targetDate
    );
    
    // Can check in if no record exists for this date
    return !record;
  }, [attendanceRecords]);

  const canCheckOut = useCallback((empId: string, date?: string): boolean => {
    const targetDate = date || getCurrentDate();
    const record = attendanceRecords.find(
      r => r.empId === empId && r.date === targetDate
    );
    
    // Can check out if checked in but not checked out
    return Boolean(record && !record.checkOut);
  }, [attendanceRecords]);

  return {
    attendanceRecords,
    checkIn,
    checkOut,
    getAttendanceByEmployee,
    getAttendanceByDate,
    getTodayAttendance,
    getEmployeeStatus,
    deleteAttendanceRecord,
    getTotalWorkingHours,
    canCheckIn,
    canCheckOut,
  };
};
