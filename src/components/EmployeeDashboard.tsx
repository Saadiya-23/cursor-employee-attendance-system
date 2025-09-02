import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAttendance } from '../hooks/useAttendance';
import { useEmployees } from '../hooks/useEmployees';
import { getCurrentDate, formatWorkingHours } from '../utils/helpers';
import { CheckInData, CheckOutData } from '../types';

const EmployeeDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { checkIn, checkOut, getAttendanceByEmployee, getTotalWorkingHours } = useAttendance();
  const { getEmployee } = useEmployees();

  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isManualDateTime, setIsManualDateTime] = useState(false);
  const [checkInDateTime, setCheckInDateTime] = useState('');
  const [checkOutDateTime, setCheckOutDateTime] = useState('');

  // Get employee data
  const employee = user?.empId ? getEmployee(user.empId) : null;
  
  // Get attendance records for the employee
  const attendanceRecords = user?.empId ? getAttendanceByEmployee(user.empId) : [];
  
  // Get today's attendance
  const todayAttendance = attendanceRecords.find(record => record.date === getCurrentDate());
  
  // Calculate statistics
  const totalWorkingHours = user?.empId ? getTotalWorkingHours(user.empId) : 0;
  const thisWeekHours = user?.empId ? getTotalWorkingHours(user.empId, getWeekStartDate(), getCurrentDate()) : 0;
  const thisMonthHours = user?.empId ? getTotalWorkingHours(user.empId, getMonthStartDate(), getCurrentDate()) : 0;

  // Helper functions for date calculations
  function getWeekStartDate(): string {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday = 0
    const monday = new Date(today);
    monday.setDate(today.getDate() - daysToSubtract);
    return monday.toISOString().split('T')[0];
  }

  function getMonthStartDate(): string {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
  }

  // Auto-hide messages
  React.useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleLogout = () => {
    logout();
  };

  const handleCheckIn = async () => {
    if (!user?.empId) {
      setMessage({ type: 'error', text: 'Employee ID not found' });
      return;
    }

    try {
      const checkInData: CheckInData = {
        empId: user.empId,
        checkIn: isManualDateTime && checkInDateTime ? checkInDateTime : undefined,
        date: getCurrentDate(),
      };

      await checkIn(checkInData);
      setMessage({ type: 'success', text: 'Check-in successful!' });
      setCheckInDateTime('');
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Check-in failed' 
      });
    }
  };

  const handleCheckOut = async () => {
    if (!user?.empId) {
      setMessage({ type: 'error', text: 'Employee ID not found' });
      return;
    }

    try {
      const checkOutData: CheckOutData = {
        empId: user.empId,
        checkOut: isManualDateTime && checkOutDateTime ? checkOutDateTime : undefined,
        date: getCurrentDate(),
      };

      await checkOut(checkOutData);
      setMessage({ type: 'success', text: 'Check-out successful!' });
      setCheckOutDateTime('');
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Check-out failed' 
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">🏢</span>
              </div>
              <h1 className="ml-3 text-xl font-semibold text-gray-900">
                Employee Attendance System
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                aria-label="Logout"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Message Display */}
        {message && (
          <div className={`mb-6 rounded-md p-4 ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        {/* Employee Profile Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">My Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Employee ID</p>
              <p className="text-sm text-gray-900">{employee?.empId || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Name</p>
              <p className="text-sm text-gray-900">{employee?.firstName} {employee?.lastName}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Email</p>
              <p className="text-sm text-gray-900">{employee?.email || user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Department</p>
              <p className="text-sm text-gray-900">{employee?.department || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Position</p>
              <p className="text-sm text-gray-900">{employee?.position || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                employee?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {employee?.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">📊</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-blue-600">This Week</p>
                <p className="text-2xl font-bold text-blue-900">{thisWeekHours.toFixed(1)}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">📅</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-green-600">This Month</p>
                <p className="text-2xl font-bold text-green-900">{thisMonthHours.toFixed(1)}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">⏱️</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-600">Total Hours</p>
                <p className="text-2xl font-bold text-purple-900">{totalWorkingHours.toFixed(1)}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">📝</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-orange-600">Days Worked</p>
                <p className="text-2xl font-bold text-orange-900">{attendanceRecords.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Current Date</p>
              <p className="text-lg text-gray-900">{new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Current Time</p>
              <p className="text-lg text-gray-900">{new Date().toLocaleTimeString()}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Today's Status</p>
              {todayAttendance ? (
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  todayAttendance.checkOut 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {todayAttendance.checkOut ? 'Completed' : 'Active'}
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  Not Checked In
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Working Hours</p>
              <p className="text-lg text-gray-900">
                {todayAttendance?.workingHours ? formatWorkingHours(todayAttendance.workingHours) : '-'}
              </p>
            </div>
          </div>
        </div>

        {/* Check-in/Check-out Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Check-in / Check-out</h2>
          
          {/* Manual DateTime Toggle */}
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isManualDateTime}
                onChange={(e) => setIsManualDateTime(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Set custom date/time</span>
            </label>
          </div>
          
          {/* Restrictions Note */}
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> You can only check in once per day. Once checked in, you must check out before you can check in again the next day.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Check-in Form */}
            <div className="space-y-4">
              <h3 className="text-md font-medium text-gray-900">Check In</h3>
              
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
                onClick={handleCheckIn}
                disabled={todayAttendance && !todayAttendance.checkOut}
                className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
                  todayAttendance && !todayAttendance.checkOut
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
                tabIndex={0}
                aria-label="Check in"
              >
                {todayAttendance && !todayAttendance.checkOut ? 'Already Checked In' : 'Check In'}
              </button>
            </div>

            {/* Check-out Form */}
            <div className="space-y-4">
              <h3 className="text-md font-medium text-gray-900">Check Out</h3>
              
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
                onClick={handleCheckOut}
                disabled={!todayAttendance || todayAttendance.checkOut}
                className={`w-full py-3 px-4 rounded-md font-medium transition-colors ${
                  !todayAttendance || todayAttendance.checkOut
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-red-600 text-white hover:bg-red-700'
                }`}
                tabIndex={0}
                aria-label="Check out"
              >
                {!todayAttendance ? 'Check In First' : todayAttendance.checkOut ? 'Already Checked Out' : 'Check Out'}
              </button>
            </div>
          </div>
        </div>

        {/* Recent Attendance History */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Attendance History</h2>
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
                    Date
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
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  attendanceRecords.slice(0, 10).map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(record.date).toLocaleDateString()}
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmployeeDashboard;
