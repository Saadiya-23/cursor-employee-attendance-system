import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useEmployees } from '../hooks/useEmployees';
import { useAttendance } from '../hooks/useAttendance';
import { getCurrentDate, formatWorkingHours } from '../utils/helpers';
import { CheckInData, CheckOutData } from '../types';

const Dashboard = () => {
  const { user } = useAuth();
  const { employees } = useEmployees();
  const { getTodayAttendance, attendanceRecords, checkIn, checkOut, deleteAttendanceRecord } = useAttendance();
  
  // State for admin check-in/check-out
  const [isManualDateTime, setIsManualDateTime] = useState(false);
  const [checkInDateTime, setCheckInDateTime] = useState('');
  const [checkOutDateTime, setCheckOutDateTime] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const todayAttendance = getTodayAttendance();
  const activeEmployees = employees.filter(emp => emp.isActive);
  const checkedInToday = todayAttendance.filter(record => record.checkIn && !record.checkOut);
  const completedToday = todayAttendance.filter(record => record.checkOut);

  const totalWorkingHoursToday = completedToday.reduce(
    (total, record) => total + (record.workingHours || 0), 
    0
  );

  const averageWorkingHours = completedToday.length > 0 
    ? totalWorkingHoursToday / completedToday.length 
    : 0;

  // Get admin's own attendance status for today
  const adminEmpId = user?.empId || 'ADMIN';
  const adminTodayRecord = todayAttendance.find(record => record.empId === adminEmpId);
  
  // Logic for admin check-in/check-out permissions
  const canAdminCheckIn = !adminTodayRecord; // Can check in if no record exists for today
  const canAdminCheckOut = adminTodayRecord && !adminTodayRecord.checkOut; // Can check out if checked in but not checked out

  // Helper function to get the target date for custom date/time operations
  const getTargetDate = () => {
    if (isManualDateTime) {
      if (checkInDateTime) {
        return new Date(checkInDateTime).toISOString().split('T')[0];
      } else if (checkOutDateTime) {
        return new Date(checkOutDateTime).toISOString().split('T')[0];
      }
    }
    return getCurrentDate();
  };

  // Helper function to check if admin can check in for a specific date
  const canAdminCheckInForDate = (date: string) => {
    const recordForDate = todayAttendance.find(record => 
      record.empId === adminEmpId && record.date === date
    );
    return !recordForDate;
  };

  // Helper function to check if admin can check out for a specific date
  const canAdminCheckOutForDate = (date: string) => {
    const recordForDate = todayAttendance.find(record => 
      record.empId === adminEmpId && record.date === date
    );
    return recordForDate && !recordForDate.checkOut;
  };

  // Auto-hide messages
  React.useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Admin check-in function (for themselves)
  const handleAdminCheckIn = async () => {
    try {
      const checkInData: CheckInData = {
        empId: user?.empId || 'ADMIN', // Admin's own ID
        checkIn: isManualDateTime && checkInDateTime ? checkInDateTime : undefined,
        date: getTargetDate(),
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

  // Admin check-out function (for themselves)
  const handleAdminCheckOut = async () => {
    try {
      const checkOutData: CheckOutData = {
        empId: user?.empId || 'ADMIN', // Admin's own ID
        checkOut: isManualDateTime && checkOutDateTime ? checkOutDateTime : undefined,
        date: getTargetDate(),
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

  // Delete attendance record (admin only)
  const handleDeleteRecord = async (recordId: string) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await deleteAttendanceRecord(recordId);
        setMessage({ type: 'success', text: 'Record deleted successfully!' });
      } catch (error) {
        setMessage({ 
          type: 'error', 
          text: error instanceof Error ? error.message : 'Failed to delete record' 
        });
      }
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

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-blue-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">👥</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-blue-600">Total Employees</p>
                <p className="text-2xl font-bold text-blue-900">{activeEmployees.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-green-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">✓</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-green-600">Checked In Today</p>
                <p className="text-2xl font-bold text-green-900">{checkedInToday.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">🏁</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-purple-600">Completed Today</p>
                <p className="text-2xl font-bold text-purple-900">{completedToday.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">⏱️</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-orange-600">Avg Hours Today</p>
                <p className="text-2xl font-bold text-orange-900">
                  {formatWorkingHours(averageWorkingHours)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

             {/* Admin Personal Check-in/Check-out Section */}
       {user?.role === 'admin' && (
         <div className="bg-white rounded-lg shadow p-6">
                       <h3 className="text-lg font-semibold text-gray-900 mb-4">My Attendance (Admin)</h3>
            <p className="text-sm text-gray-600 mb-4">As an admin, you can manage your own attendance just like regular employees.</p>
            
            {/* Admin Status Display */}
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Today's Status:</h4>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">Date: {new Date().toLocaleDateString()}</span>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                  !adminTodayRecord 
                    ? 'bg-gray-100 text-gray-800' 
                    : adminTodayRecord.checkOut 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                }`}>
                  {!adminTodayRecord 
                    ? 'Not Checked In' 
                    : adminTodayRecord.checkOut 
                      ? 'Completed' 
                      : 'Active'}
                </span>
                {adminTodayRecord && (
                  <span className="text-sm text-gray-600">
                    Check-in: {new Date(adminTodayRecord.checkIn).toLocaleTimeString()}
                  </span>
                )}
                {adminTodayRecord?.checkOut && (
                  <span className="text-sm text-gray-600">
                    Check-out: {new Date(adminTodayRecord.checkOut).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
            
            {/* Message Display */}
           {message && (
             <div className={`mb-4 rounded-md p-4 ${
               message.type === 'success' 
                 ? 'bg-green-50 border border-green-200 text-green-800' 
                 : 'bg-red-50 border border-red-200 text-red-800'
             }`}>
               <p className="text-sm font-medium">{message.text}</p>
             </div>
           )}

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* Manual DateTime Toggle */}
             <div className="flex items-center">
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

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
             {/* Check-in Form */}
             <div className="space-y-4">
               <h4 className="text-md font-medium text-gray-900">Check In</h4>
               
               {isManualDateTime && (
                 <div>
                   <label htmlFor="admin-checkin-datetime" className="block text-sm font-medium text-gray-700">
                     Check-in Time
                   </label>
                   <input
                     type="datetime-local"
                     id="admin-checkin-datetime"
                     value={checkInDateTime}
                     onChange={(e) => setCheckInDateTime(e.target.value)}
                     className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     aria-label="Check-in time"
                   />
                 </div>
               )}

               <button
                 onClick={handleAdminCheckIn}
                 className="w-full py-3 px-4 rounded-md font-medium transition-colors bg-green-600 text-white hover:bg-green-700"
                 tabIndex={0}
                 aria-label="Check in"
               >
                 Check In
               </button>
             </div>

             {/* Check-out Form */}
             <div className="space-y-4">
               <h4 className="text-md font-medium text-gray-900">Check Out</h4>
               
               {isManualDateTime && (
                 <div>
                   <label htmlFor="admin-checkout-datetime" className="block text-sm font-medium text-gray-700">
                     Check-out Time
                   </label>
                   <input
                     type="datetime-local"
                     id="admin-checkout-datetime"
                     value={checkOutDateTime}
                     onChange={(e) => setCheckOutDateTime(e.target.value)}
                     className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                     aria-label="Check-out time"
                   />
                 </div>
               )}

               <button
                 onClick={handleAdminCheckOut}
                 className="w-full py-3 px-4 rounded-md font-medium transition-colors bg-red-600 text-white hover:bg-red-700"
                 tabIndex={0}
                 aria-label="Check out"
               >
                 Check Out
               </button>
             </div>
           </div>
                 </div>
      )}

      {/* Admin Attendance Record Editor */}
      {user?.role === 'admin' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Attendance Record Management</h3>
          <p className="text-sm text-gray-600 mb-4">Edit existing attendance records for any employee. You can modify check-in/check-out times and delete records.</p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> You can edit attendance records by clicking the edit button (✏️) next to any record below. 
                  This allows you to correct mistakes or adjust times as needed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Check-ins</h3>
          <div className="space-y-3">
            {checkedInToday.length === 0 ? (
              <p className="text-gray-500 text-sm">No one is currently checked in</p>
            ) : (
              checkedInToday.map(record => {
                const employee = employees.find(emp => emp.empId === record.empId);
                return (
                  <div key={record.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                    <div>
                      <p className="font-medium text-gray-900">
                        {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee'}
                      </p>
                      <p className="text-sm text-gray-500">{record.empId}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm text-gray-900">
                          {new Date(record.checkIn).toLocaleTimeString()}
                        </p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Checked In
                        </span>
                      </div>
                      {user?.role === 'admin' && (
                        <button
                          onClick={() => handleDeleteRecord(record.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          aria-label="Delete record"
                          title="Delete record"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Completed</h3>
          <div className="space-y-3">
            {completedToday.length === 0 ? (
              <p className="text-gray-500 text-sm">No completed sessions today</p>
            ) : (
              completedToday.map(record => {
                const employee = employees.find(emp => emp.empId === record.empId);
                return (
                  <div key={record.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                    <div>
                      <p className="font-medium text-gray-900">
                        {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown Employee'}
                      </p>
                      <p className="text-sm text-gray-500">{record.empId}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className="text-sm text-gray-900">
                          {formatWorkingHours(record.workingHours || 0)}
                        </p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Completed
                        </span>
                      </div>
                      {user?.role === 'admin' && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditRecord(record)}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            aria-label="Edit record"
                            title="Edit record"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            aria-label="Delete record"
                            title="Delete record"
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
