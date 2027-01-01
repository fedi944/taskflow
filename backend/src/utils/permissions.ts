export type GlobalRole = 'super_admin' | 'admin' | 'member';
export type ProjectRole = 'owner' | 'admin' | 'member';

/**
 * Checks whether a global user role has Super Admin privileges.
 * Legacy 'admin' is treated as super_admin for backward compatibility.
 */
export function isSuperAdminRole(role?: string): boolean {
  return role === 'super_admin' || role === 'admin';
}

/**
 * Gets a user's role within a specific project.
 */
export function getUserProjectRole(project: any, userId: string): ProjectRole | null {
  const ownerId = project.owner?._id?.toString() || project.owner?.toString();
  if (ownerId === userId) {
    return 'owner';
  }

  const isMember = (project.members || []).some(
    (m: any) => (m?._id?.toString() || m?.toString()) === userId
  );

  if (!isMember) {
    return null;
  }

  const roleEntry = (project.memberRoles || []).find(
    (mr: any) => (mr.user?._id?.toString() || mr.user?.toString()) === userId
  );

  return roleEntry?.role === 'admin' ? 'admin' : 'member';
}

/**
 * Checks if a user can administer a project (owner, project admin, or global super_admin).
 */
export function canAdminProject(project: any, userId: string, globalRole?: string): boolean {
  if (isSuperAdminRole(globalRole)) return true;
  const projectRole = getUserProjectRole(project, userId);
  return projectRole === 'owner' || projectRole === 'admin';
}
