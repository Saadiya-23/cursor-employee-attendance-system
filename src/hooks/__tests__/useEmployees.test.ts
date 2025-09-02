import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEmployees } from '../useEmployees';
import type { CreateEmployeeData, UpdateEmployeeData } from '../../types';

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

describe('useEmployees', () => {
  let localStorageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    localStorageMock = createLocalStorageMock();
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
  });

  it('should initialize with empty employees array', () => {
    const { result } = renderHook(() => useEmployees());
    expect(result.current.employees).toEqual([]);
  });

  it('should create a new employee', () => {
    const { result } = renderHook(() => useEmployees());

    const newEmployeeData: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    act(() => {
      result.current.createEmployee(newEmployeeData);
    });

    expect(result.current.employees).toHaveLength(1);
    expect(result.current.employees[0]).toMatchObject(newEmployeeData);
    expect(result.current.employees[0].empId).toMatch(/^EMP\d{6}[A-Z0-9]{6}$/);
    expect(result.current.employees[0].isActive).toBe(true);
  });

  it('should update an existing employee', () => {
    const { result } = renderHook(() => useEmployees());

    const newEmployeeData: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    let empId: string;

    act(() => {
      const employee = result.current.createEmployee(newEmployeeData);
      empId = employee.empId;
    });

    const updateData: UpdateEmployeeData = {
      position: 'Senior Software Developer',
      department: 'Technology',
    };

    act(() => {
      result.current.updateEmployee(empId, updateData);
    });

    expect(result.current.employees[0].position).toBe('Senior Software Developer');
    expect(result.current.employees[0].department).toBe('Technology');
    expect(result.current.employees[0].firstName).toBe('John'); // unchanged
  });

  it('should delete an employee', () => {
    const { result } = renderHook(() => useEmployees());

    const newEmployeeData: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    let empId: string;

    act(() => {
      const employee = result.current.createEmployee(newEmployeeData);
      empId = employee.empId;
    });

    expect(result.current.employees).toHaveLength(1);

    act(() => {
      const deleted = result.current.deleteEmployee(empId);
      expect(deleted).toBe(true);
    });

    expect(result.current.employees).toHaveLength(0);
  });

  it('should get an employee by empId', () => {
    const { result } = renderHook(() => useEmployees());

    const newEmployeeData: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    let empId: string;

    act(() => {
      const employee = result.current.createEmployee(newEmployeeData);
      empId = employee.empId;
    });

    const foundEmployee = result.current.getEmployee(empId);
    expect(foundEmployee).toMatchObject(newEmployeeData);

    const notFoundEmployee = result.current.getEmployee('INVALID_ID');
    expect(notFoundEmployee).toBeNull();
  });

  it('should get active employees only', () => {
    const { result } = renderHook(() => useEmployees());

    const employeeData1: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    const employeeData2: CreateEmployeeData = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      department: 'Marketing',
      position: 'Marketing Manager',
      startDate: '2024-01-01',
    };

    let empId1: string, empId2: string;

    act(() => {
      const emp1 = result.current.createEmployee(employeeData1);
      const emp2 = result.current.createEmployee(employeeData2);
      empId1 = emp1.empId;
      empId2 = emp2.empId;
    });

    // Deactivate one employee
    act(() => {
      result.current.updateEmployee(empId2, { isActive: false });
    });

    const activeEmployees = result.current.getActiveEmployees();
    expect(activeEmployees).toHaveLength(1);
    expect(activeEmployees[0].empId).toBe(empId1);
  });

  it('should search employees by various criteria', () => {
    const { result } = renderHook(() => useEmployees());

    const employeeData1: CreateEmployeeData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      department: 'Engineering',
      position: 'Software Developer',
      startDate: '2024-01-01',
    };

    const employeeData2: CreateEmployeeData = {
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      department: 'Marketing',
      position: 'Marketing Manager',
      startDate: '2024-01-01',
    };

    let empId1: string;

    act(() => {
      const emp1 = result.current.createEmployee(employeeData1);
      result.current.createEmployee(employeeData2);
      empId1 = emp1.empId;
    });

    // Search by first name
    let searchResults = result.current.searchEmployees('john');
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].firstName).toBe('John');

    // Search by department
    searchResults = result.current.searchEmployees('engineering');
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].department).toBe('Engineering');

    // Search by employee ID
    searchResults = result.current.searchEmployees(empId1);
    expect(searchResults).toHaveLength(1);
    expect(searchResults[0].empId).toBe(empId1);

    // Empty search should return all employees
    searchResults = result.current.searchEmployees('');
    expect(searchResults).toHaveLength(2);
  });
});
