
export interface User {
  id: string;
  email: string;
  passwordHash: string; // In a real app, never store plain text passwords
}

export interface Student {
  id: string;
  name: string;
  grade: number;
  avatarUrl: string;
}

export interface Absence {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  reason: string;
  recordedBy: string; // User email
}

export type AppView = 'login' | 'register' | 'dashboard';
