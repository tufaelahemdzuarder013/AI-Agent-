export type ViewState = 'dashboard' | 'employees' | 'leave' | 'ai-agent' | 'announcements' | 'payroll';

export interface Employee {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  role: 'Super Admin' | 'Leader' | 'Co-leader' | 'Employee';
  status: 'Active' | 'Onboarding' | 'Offboarding';
  joinDate: string;
}
