import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from '../Dashboard';

// Mock the hooks
vi.mock('../../hooks/useEmployees', () => ({
  useEmployees: () => ({
    employees: [
      {
        id: '1',
        empId: 'EMP123456ABC',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        department: 'Engineering',
        position: 'Software Developer',
        startDate: '2024-01-01',
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
      {
        id: '2',
        empId: 'EMP789012DEF',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        department: 'Marketing',
        position: 'Marketing Manager',
        startDate: '2024-01-01',
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
    ],
  }),
}));

vi.mock('../../hooks/useAttendance', () => ({
  useAttendance: () => ({
    getTodayAttendance: () => [
      {
        id: '1',
        empId: 'EMP123456ABC',
        checkIn: '2024-01-01T09:00:00.000Z',
        date: '2024-01-01',
        createdAt: '2024-01-01T09:00:00.000Z',
        updatedAt: '2024-01-01T09:00:00.000Z',
      },
      {
        id: '2',
        empId: 'EMP789012DEF',
        checkIn: '2024-01-01T08:30:00.000Z',
        checkOut: '2024-01-01T17:00:00.000Z',
        workingHours: 8.5,
        date: '2024-01-01',
        createdAt: '2024-01-01T08:30:00.000Z',
        updatedAt: '2024-01-01T17:00:00.000Z',
      },
    ],
    attendanceRecords: [],
  }),
}));

describe('Dashboard', () => {
  it('should render dashboard overview', () => {
    render(<Dashboard />);
    expect(screen.getByText('Dashboard Overview')).toBeInTheDocument();
  });

  it('should display correct employee statistics', () => {
    render(<Dashboard />);
    
    // Should show total employees count
    expect(screen.getByText('Total Employees')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    
    // Should show checked in today count
    expect(screen.getByText('Checked In Today')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    
    // Should show completed today count
    expect(screen.getByText('Completed Today')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it("should display today's check-ins section", () => {
    render(<Dashboard />);
    expect(screen.getByText("Today's Check-ins")).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('EMP123456ABC')).toBeInTheDocument();
  });

  it("should display today's completed section", () => {
    render(<Dashboard />);
    expect(screen.getByText("Today's Completed")).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('EMP789012DEF')).toBeInTheDocument();
  });

  it('should show status badges', () => {
    render(<Dashboard />);
    expect(screen.getByText('Checked In')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('should display working hours correctly', () => {
    render(<Dashboard />);
    expect(screen.getByText('8h 30m')).toBeInTheDocument();
  });
});
