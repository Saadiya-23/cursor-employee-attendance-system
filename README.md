# Employee Attendance System

A modern, responsive employee attendance management system built with React 19.1.1, TypeScript, Vite, and TailwindCSS.

## Features

### Employee Management
- ✅ **Full CRUD Operations**: Create, read, update, and delete employees
- ✅ **Auto-generated Employee IDs**: Unique employee IDs in format `EMP123456ABC`
- ✅ **Employee Search**: Search by name, email, department, position, or employee ID
- ✅ **Employee Status**: Activate/deactivate employees
- ✅ **Form Validation**: Comprehensive validation with error messages

### Attendance Management
- ✅ **Check-in/Check-out**: Simple attendance tracking by employee ID
- ✅ **Manual Date/Time Entry**: Option to set custom check-in/checkout times
- ✅ **Automatic Current Time**: Uses current date/time by default
- ✅ **Working Hours Calculation**: Automatically calculates working hours
- ✅ **Daily Attendance View**: View all attendance records for any date
- ✅ **Employee Status Tracking**: See who's currently checked in

### Dashboard
- ✅ **Real-time Statistics**: Total employees, checked-in count, completed sessions
- ✅ **Today's Overview**: Current check-ins and completed sessions
- ✅ **Average Working Hours**: Daily average calculation
- ✅ **Quick Employee Lookup**: Fast access to employee check-in status

### Technical Features
- ✅ **TypeScript**: Full type safety and better development experience
- ✅ **Modern UI**: Clean, responsive design with TailwindCSS
- ✅ **Local Storage**: Data persistence in browser
- ✅ **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- ✅ **Comprehensive Testing**: Unit tests with Vitest and React Testing Library
- ✅ **Test Coverage**: Full coverage reporting with @vitest/coverage-v8

## Tech Stack

- **Frontend**: React 19.1.1 with TypeScript
- **Build Tool**: Vite 7.1.2
- **Styling**: TailwindCSS 4.1.12
- **Testing**: Vitest 3.2.4 + React Testing Library 16.3.0
- **Type Checking**: TypeScript 5.7.3

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employee-attendance-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run test` - Run tests
- `npm run test:ui` - Run tests with UI
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint

## Usage Guide

### Adding Employees

1. Navigate to the **Employees** tab
2. Click **Add Employee** button
3. Fill in all required fields:
   - First Name
   - Last Name
   - Email (validated)
   - Department
   - Position
   - Start Date
4. Click **Create** to save

**Note**: Employee ID is automatically generated in format `EMP123456ABC`

### Managing Attendance

1. Navigate to the **Attendance** tab
2. **For Check-in**:
   - Enter the Employee ID
   - Select date (defaults to today)
   - Optionally check "Set custom check-in time" for manual time entry
   - Click **Check In**

3. **For Check-out**:
   - Enter the same Employee ID
   - Select the same date
   - Optionally set custom check-out time
   - Click **Check Out**

4. **Quick Lookup**: Use the employee cards for fast ID selection

### Viewing Reports

1. **Dashboard**: See real-time statistics and today's activity
2. **Attendance Records**: View detailed records for any date
3. **Working Hours**: Automatically calculated and displayed

## Data Storage

All data is stored in the browser's localStorage:
- `employees` - Employee records
- `attendance` - Attendance records

Data persists between browser sessions but is specific to each browser/device.

## Testing

The application includes comprehensive unit tests covering:

- **Utility Functions**: Date/time helpers, ID generation, validation
- **Custom Hooks**: Employee and attendance management logic
- **Components**: UI components and user interactions

Run tests with:
```bash
# Run all tests
npm run test

# Run with coverage
npm run test:coverage

# Run with UI
npm run test:ui
```

## TypeScript Types

Key interfaces include:

```typescript
interface Employee {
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

interface AttendanceRecord {
  id: string;
  empId: string;
  checkIn: string;
  checkOut?: string;
  date: string;
  workingHours?: number;
  createdAt: string;
  updatedAt: string;
}
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - see LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run test suite
5. Submit a pull request

## Future Enhancements

- Export attendance reports (CSV/PDF)
- Employee photos and profiles
- Department-wise reporting
- Integration with HR systems
- Mobile app version
- Email notifications
- Overtime calculations
- Holiday management
