import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App', () => {
  it('should render the main header', () => {
    render(<App />);
    expect(screen.getByText('Employee Attendance System')).toBeInTheDocument();
  });

  it('should render navigation tabs', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: /dashboard tab/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /employees tab/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /attendance tab/i })).toBeInTheDocument();
  });

  it('should start with dashboard tab active', () => {
    render(<App />);
    const dashboardTab = screen.getByRole('button', { name: /dashboard tab/i });
    expect(dashboardTab).toHaveClass('bg-blue-100', 'text-blue-700');
  });

  it('should switch to employees tab when clicked', () => {
    render(<App />);
    const employeesTab = screen.getByRole('button', { name: /employees tab/i });
    
    fireEvent.click(employeesTab);
    
    expect(employeesTab).toHaveClass('bg-blue-100', 'text-blue-700');
    expect(screen.getByText('Employee Management')).toBeInTheDocument();
  });

  it('should switch to attendance tab when clicked', () => {
    render(<App />);
    const attendanceTab = screen.getByRole('button', { name: /attendance tab/i });
    
    fireEvent.click(attendanceTab);
    
    expect(attendanceTab).toHaveClass('bg-blue-100', 'text-blue-700');
    expect(screen.getByText('Employee Check-in')).toBeInTheDocument();
  });

  it('should have proper accessibility attributes', () => {
    render(<App />);
    const tabs = screen.getAllByRole('button');
    
    tabs.forEach(tab => {
      expect(tab).toHaveAttribute('tabIndex', '0');
      expect(tab).toHaveAttribute('aria-label');
    });
  });
});
