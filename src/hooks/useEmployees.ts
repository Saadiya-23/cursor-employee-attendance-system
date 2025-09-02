import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { Employee, CreateEmployeeData, UpdateEmployeeData } from '../types';
import { generateId, generateEmployeeId } from '../utils/helpers';

export const useEmployees = () => {
  const [employees, setEmployees] = useLocalStorage<Employee[]>('employees', []);

  const createEmployee = useCallback((data: CreateEmployeeData): Employee => {
    const newEmployee: Employee = {
      id: generateId(),
      empId: generateEmployeeId(),
      ...data,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setEmployees(prev => [...prev, newEmployee]);
    return newEmployee;
  }, [setEmployees]);

  const updateEmployee = useCallback((empId: string, data: UpdateEmployeeData): Employee | null => {
    let updatedEmployee: Employee | null = null;
    
    setEmployees(prev => prev.map(emp => {
      if (emp.empId === empId) {
        updatedEmployee = {
          ...emp,
          ...data,
          updatedAt: new Date().toISOString(),
        };
        return updatedEmployee;
      }
      return emp;
    }));

    return updatedEmployee;
  }, [setEmployees]);

  const deleteEmployee = useCallback((empId: string): boolean => {
    let deleted = false;
    
    setEmployees(prev => {
      const newEmployees = prev.filter(emp => emp.empId !== empId);
      deleted = newEmployees.length !== prev.length;
      return newEmployees;
    });

    return deleted;
  }, [setEmployees]);

  const getEmployee = useCallback((empId: string): Employee | null => {
    return employees.find(emp => emp.empId === empId) || null;
  }, [employees]);

  const getActiveEmployees = useCallback((): Employee[] => {
    return employees.filter(emp => emp.isActive);
  }, [employees]);

  const searchEmployees = useCallback((query: string): Employee[] => {
    if (!query.trim()) return employees;
    
    const lowercaseQuery = query.toLowerCase();
    return employees.filter(emp => 
      emp.empId.toLowerCase().includes(lowercaseQuery) ||
      emp.firstName.toLowerCase().includes(lowercaseQuery) ||
      emp.lastName.toLowerCase().includes(lowercaseQuery) ||
      emp.email.toLowerCase().includes(lowercaseQuery) ||
      emp.department.toLowerCase().includes(lowercaseQuery) ||
      emp.position.toLowerCase().includes(lowercaseQuery)
    );
  }, [employees]);

  return {
    employees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee,
    getActiveEmployees,
    searchEmployees,
  };
};
