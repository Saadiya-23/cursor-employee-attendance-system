export const generateEmployeeId = (): string => {
  const prefix = 'EMP';
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}${timestamp.slice(-6)}${random}`;
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
};

export const formatDateTime = (date: Date): string => {
  return date.toISOString().slice(0, 16);
};

export const parseDateTime = (dateTime: string): Date => {
  return new Date(dateTime);
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const calculateWorkingHours = (checkIn: string, checkOut: string): number => {
  const start = parseDateTime(checkIn);
  const end = parseDateTime(checkOut);
  const diffMs = end.getTime() - start.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  return Math.max(0, Number(diffHours.toFixed(2)));
};

export const formatWorkingHours = (hours: number): string => {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours}h ${minutes}m`;
};

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const getCurrentDateTime = (): string => {
  return formatDateTime(new Date());
};

export const getCurrentDate = (): string => {
  return formatDate(new Date());
};
