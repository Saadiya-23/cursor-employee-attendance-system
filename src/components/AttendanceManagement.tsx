import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAttendance } from '../hooks/useAttendance';
import { useEmployees } from '../hooks/useEmployees';
import { CheckInData, CheckOutData } from '../types';
import { getCurrentDateTime, getCurrentDate, formatWorkingHours } from '../utils/helpers';

const AttendanceManagement = () => {
  const { user } = useAuth();
  const { 
    checkIn, 
    checkOut, 
    getAttendanceByDate, 
    getEmployeeStatus, 
    deleteAttendanceRecord,
    getTotalWorkingHours 
  } = useAttendance();
  const { employees, getEmployee } = useEmployees();

  const [empId, setEmpId] = useState('');
  const [checkInDateTime, setCheckInDateTime] = useState('');
  const [checkOutDateTime, setCheckOutDateTime] = useState('');
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [isManualDateTime, setIsManualDateTime] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [bulkAction, setBulkAction] = useState<'checkin' | 'checkout' | ''>('');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);

  const attendanceForDate = getAttendanceByDate(selectedDate);
  const activeEmployees = employees.filter(emp => emp.isActive);
  
  // Filter employees based on department and status
  const displayEmployees = activeEmployees.filter(emp => {
    if (selectedDepartment && emp.department !== selectedDepartment) return false;
    if (!showInactive && !emp.isActive) return false;
    return true;
  });

  // Get unique departments for filter
  const departments = [...new Set(employees.map(emp => emp.department))];

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!empId.trim()) {
      setMessage({ type: 'error', text: 'Please enter an Employee ID' });
      return;
    }

    const employee = getEmployee(empId);
    if (!employee) {
      setMessage({ type: 'error', text: 'Employee not found' });
      return;
    }

    if (!employee.isActive) {
      setMessage({ type: 'error', text: 'Employee is not active' });
      return;
    }

    try {
      const checkInData: CheckInData = {
        empId,
        checkIn: isManualDateTime && checkInDateTime ? checkInDateTime : undefined,
        date: selectedDate,
      };

      await checkIn(checkInData);
      setMessage({ type: 'success', text: 'Check-in successful!' });
      setEmpId('');
      setCheckInDateTime('');
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Check-in failed' 
      });
    }
  };

  const handleCheckOut = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!empId.trim()) {
      setMessage({ type: 'error', text: 'Please enter an Employee ID' });
      return;
    }

    const employee = getEmployee(empId);
    if (!employee) {
      setMessage({ type: 'error', text: 'Employee not found' });
      return;
    }

    try {
      const checkOutData: CheckOutData = {
        empId,
        checkOut: isManualDateTime && checkOutDateTime ? checkOutDateTime : undefined,
        date: selectedDate,
      };

      await checkOut(checkOutData);
      setMessage({ type: 'success', text: 'Check-out successful!' });
      setEmpId('');
      setCheckOutDateTime('');
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Check-out failed' 
      });
    }
  };

  const handleDeleteRecord = (recordId: string) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      deleteAttendanceRecord(recordId);
      setMessage({ type: 'success', text: 'Attendance record deleted successfully' });
    }
  };

  // Edit attendance record (admin only)
  const handleEditRecord = (record: any) => {
    // For now, just show a message that editing is available
    // In a full implementation, this would open an edit modal
    setMessage({ 
      type: 'success', 
      text: `Edit functionality for ${record.empId} is available. This would open an edit modal in a full implementation.` 
    });
  };

  // Bulk action functions for admin
  const handleSelectEmployee = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId) 
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    );
  };

  const handleSelectAll = () => {
    if (selectedEmployees.length === displayEmployees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(displayEmployees.map(emp => emp.id));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedEmployees.length === 0) return;

    try {
      for (const employeeId of selectedEmployees) {
        const employee = getEmployee(employeeId);
        if (employee) {
          if (bulkAction === 'checkin') {
            const checkInData: CheckInData = {
              empId: employee.empId,
              date: selectedDate,
            };
            await checkIn(checkInData);
          } else if (bulkAction === 'checkout') {
            const checkOutData: CheckOutData = {
              empId: employee.empId,
              date: selectedDate,
            };
            await checkOut(checkOutData);
          }
        }
      }
      
      setSelectedEmployees([]);
      setBulkAction('');
      setMessage({ type: 'success', text: `Bulk ${bulkAction} completed successfully!` });
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : `Bulk ${bulkAction} failed` 
      });
    }
  };

  const getEmployeeStatusInfo = (empId: string) => {
    return getEmployeeStatus(empId, selectedDate);
  };

  // Auto-hide messages after 5 seconds
  useState(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  });

  return (
    <div className="space-y-6">
      {/* Message Display */}
      {message && (
        <div className={`rounded-md p-4 ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <p className="text-sm font-medium">{message.text}</p>
        </div>
      )}

      {/* Admin Information */}
      {user?.role === 'admin' && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-800">
                <strong>Admin Access:</strong> You can edit and delete attendance records for any employee. 
                Use the Edit button to modify check-in/check-out times and the Delete button to remove records.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Check-in/Check-out Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Check-in Form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Check-in</h3>
          <form onSubmit={handleCheckIn} className="space-y-4">
            <div>
              <label htmlFor="checkin-empid" className="block text-sm font-medium text-gray-700">
                Employee ID
              </label>
              <input
                type="text"
                id="checkin-empid"
                value={empId}
                onChange={(e) => setEmpId(e.target.value.toUpperCase())}
                placeholder="Enter Employee ID (e.g., EMP123456ABC)"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Employee ID for check-in"
              />
            </div>

            <div>
              <label htmlFor="checkin-date" className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                id="checkin-date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Check-in date"
              />
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={isManualDateTime}
                  onChange={(e) => setIsManualDateTime(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Set custom check-in time</span>
              </label>
            </div>

            {isManualDateTime && (
              <div>
                <label htmlFor="checkin-datetime" className="block text-sm font-medium text-gray-700">
                  Check-in Time
                </label>
                <input
                  type="datetime-local"
                  id="checkin-datetime"
                  value={checkInDateTime}
                  onChange={(e) => setCheckInDateTime(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  aria-label="Check-in time"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors font-medium"
              tabIndex={0}
              aria-label="Check in employee"
            >
              Check In
            </button>
          </form>
        </div>

        {/* Check-out Form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Check-out</h3>
          <form onSubmit={handleCheckOut} className="space-y-4">
            <div>
              <label htmlFor="checkout-empid" className="block text-sm font-medium text-gray-700">
                Employee ID
              </label>
              <input
                type="text"
                id="checkout-empid"
                value={empId}
                onChange={(e) => setEmpId(e.target.value.toUpperCase())}
                placeholder="Enter Employee ID (e.g., EMP123456ABC)"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Employee ID for check-out"
              />
            </div>

            <div>
              <label htmlFor="checkout-date" className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                id="checkout-date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Check-out date"
              />
            </div>

            {isManualDateTime && (
              <div>
                <label htmlFor="checkout-datetime" className="block text-sm font-medium text-gray-700">
                  Check-out Time
                </label>
                <input
                  type="datetime-local"
                  id="checkout-datetime"
                  value={checkOutDateTime}
                  onChange={(e) => setCheckOutDateTime(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  aria-label="Check-out time"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors font-medium"
              tabIndex={0}
              aria-label="Check out employee"
            >
              Check Out
            </button>
          </form>
        </div>
      </div>

      {/* Quick Employee Lookup */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Quick Lookup</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeEmployees.slice(0, 6).map(employee => {
            const status = getEmployeeStatusInfo(employee.empId);
            return (
              <div
                key={employee.id}
                className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => setEmpId(employee.empId)}
                tabIndex={0}
                role="button"
                aria-label={`Select employee ${employee.firstName} ${employee.lastName}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setEmpId(employee.empId);
                  }
                }}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-gray-900">
                      {employee.firstName} {employee.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{employee.empId}</p>
                    <p className="text-xs text-gray-400">{employee.department}</p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      status.isCheckedIn
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {status.isCheckedIn ? 'Checked In' : 'Not Checked In'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Attendance Records for Selected Date */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Attendance Records for {new Date(selectedDate).toLocaleDateString()}
          </h3>
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Select date to view attendance"
          >
            {Array.from({ length: 30 }, (_, i) => {
              const date = new Date();
              date.setDate(date.getDate() - i);
              const dateStr = date.toISOString().split('T')[0];
              return (
                <option key={dateStr} value={dateStr}>
                  {date.toLocaleDateString()}
                </option>
              );
            })}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check In
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check Out
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Working Hours
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendanceForDate.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No attendance records for this date
                  </td>
                </tr>
              ) : (
                attendanceForDate.map((record) => {
                  const employee = getEmployee(record.empId);
                  return (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee'}
                          </div>
                          <div className="text-sm text-gray-500">{record.empId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.checkIn).toLocaleTimeString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.workingHours ? formatWorkingHours(record.workingHours) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            record.checkOut
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {record.checkOut ? 'Completed' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex space-x-2">
                          {user?.role === 'admin' && (
                            <button
                              onClick={() => handleEditRecord(record)}
                              className="text-blue-600 hover:text-blue-900 font-medium"
                              tabIndex={0}
                              aria-label={`Edit attendance record for ${employee?.firstName} ${employee?.lastName}`}
                            >
                              Edit
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="text-red-600 hover:text-red-900 font-medium"
                            tabIndex={0}
                            aria-label={`Delete attendance record for ${employee?.firstName} ${employee?.lastName}`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManagement;
