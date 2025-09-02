export interface Employee {
  id: string;
  empId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  startDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  empId: string;
  checkIn: string;
  checkOut?: string;
  date: string;
  workingHours?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeData {
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  position: string;
  startDate: string;
}

export interface UpdateEmployeeData extends Partial<CreateEmployeeData> {
  isActive?: boolean;
}

export interface CheckInData {
  empId: string;
  checkIn?: string; // Optional - will use current time if not provided
  date?: string; // Optional - will use current date if not provided
}

export interface CheckOutData {
  empId: string;
  checkOut?: string; // Optional - will use current time if not provided
  date?: string; // Optional - will use current date if not provided
}

export interface User {
  id: string;
  email: string;
  password: string;
  role: 'admin' | 'employee';
  empId?: string; // For employees, links to their employee record
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
