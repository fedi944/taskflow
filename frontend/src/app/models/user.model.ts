export type UserRole = 'super_admin' | 'admin' | 'member';
export type ProjectMemberRoleType = 'owner' | 'admin' | 'member';

export function isSuperAdminRole(role?: string): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function formatGlobalRole(role?: string): string {
  if (role === 'super_admin' || role === 'admin') return 'Super Admin';
  return 'Member';
}

export interface User {
  _id?: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface UserProjectSummary {
  _id: string;
  name: string;
  status: string;
}

export interface UserWithStats extends User {
  projects?: UserProjectSummary[];
  stats: {
    assignedTasks: number;
    completedTasks: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}
