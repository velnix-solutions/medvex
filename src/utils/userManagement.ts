import type { MedvexRole } from '../data/dashboardData';

export type ManagedUserStatus = 'Active' | 'Inactive' | 'Pending' | 'Suspended';

export type PermissionCategory =
  | 'Dashboard & Analytics'
  | 'Patient Management'
  | 'Appointments'
  | 'Clinical Records'
  | 'Prescriptions'
  | 'Administration';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve';

export type PermissionRowState = Record<PermissionAction, boolean>;
export type RolePermissionMatrix = Record<PermissionCategory, PermissionRowState>;

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  role: MedvexRole;
  department: string;
  status: ManagedUserStatus;
  phone: string;
  joined: string;
  lastLogin: string;
  lastLoginShort: string;
  inviteMethod?: 'Secure Email Activation Link' | 'Hospital SSO Provisioning';
}

export interface AuditLogEntry {
  id: string;
  title: string;
  timestamp: string;
  actor: string;
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  pending: number;
  administrators: number;
}

export interface UserFilters {
  search: string;
  role: 'all' | MedvexRole;
  status: 'all' | ManagedUserStatus;
  department: string;
}

export interface UserFormInput {
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  role: MedvexRole;
  inviteMethod: 'Secure Email Activation Link' | 'Hospital SSO Provisioning';
}

export const PERMISSION_CATEGORIES: PermissionCategory[] = [
  'Dashboard & Analytics',
  'Patient Management',
  'Appointments',
  'Clinical Records',
  'Prescriptions',
  'Administration',
];

export const PERMISSION_ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Approve' },
];

export const USER_ROLES: MedvexRole[] = [
  'Doctor',
  'System Administrator',
  'Hospital Administrator',
  'Nurse',
  'Receptionist',
  'Pharmacist',
  'Lab Technician',
  'Patient',
];

export const USER_DEPARTMENTS: string[] = [
  'Administration',
  'Cardiology',
  'Emergency',
  'Pharmacy',
  'Laboratory',
];

export const ROLE_DESCRIPTIONS: Record<MedvexRole, string> = {
  'System Administrator':
    'System Administrator: Overall system administration. Clinical approval restricted.',
  'Hospital Administrator':
    'Hospital Administrator: Hospital operations management. Clinical approval restricted.',
  Doctor: 'Doctor: Patient consultation and clinical records.',
  Nurse:
    'Nurse: Nursing workflows and patient care records. Final prescription approval restricted.',
  Receptionist: 'Receptionist: Patient registration and appointments.',
  Pharmacist: 'Pharmacist: Pharmacy and medication workflows.',
  'Lab Technician': 'Lab Technician: Laboratory operations and results.',
  Patient: 'Patient: Access to permitted personal health information only.',
};

export const INITIAL_MANAGED_USERS: ManagedUser[] = [
  {
    id: 'USR-101',
    name: 'Dr. Elena Vance',
    email: 'e.vance@medvex.org',
    employeeId: 'EMP-2041',
    role: 'Doctor',
    department: 'Cardiology',
    status: 'Active',
    phone: '+1 (555) 234-8910',
    joined: '2023-04-12',
    lastLogin: 'Dec 03, 2026 · 09:42 AM',
    lastLoginShort: 'Dec 03, 09:42 AM',
  },
  {
    id: 'USR-102',
    name: 'Clara Diaz',
    email: 'c.diaz@medvex.org',
    employeeId: 'EMP-2198',
    role: 'Nurse',
    department: 'Emergency',
    status: 'Active',
    phone: '+1 (555) 391-4420',
    joined: '2024-01-18',
    lastLogin: 'Dec 03, 2026 · 08:15 AM',
    lastLoginShort: 'Dec 03, 08:15 AM',
  },
  {
    id: 'USR-103',
    name: 'Dr. Samir Patel',
    email: 's.patel@medvex.org',
    employeeId: 'EMP-2310',
    role: 'Pharmacist',
    department: 'Pharmacy',
    status: 'Pending',
    phone: '+1 (555) 602-7714',
    joined: '2026-12-01',
    lastLogin: 'Never (Invite sent)',
    lastLoginShort: 'Invite pending',
  },
  {
    id: 'USR-104',
    name: 'Hannah Brooks',
    email: 'h.brooks@medvex.org',
    employeeId: 'EMP-1872',
    role: 'Lab Technician',
    department: 'Laboratory',
    status: 'Inactive',
    phone: '+1 (555) 784-1190',
    joined: '2022-09-04',
    lastLogin: 'Oct 19, 2026 · 04:10 PM',
    lastLoginShort: 'Oct 19, 04:10 PM',
  },
  {
    id: 'USR-105',
    name: 'Jordan Reed',
    email: 'j.reed@medvex.org',
    employeeId: 'EMP-2094',
    role: 'Receptionist',
    department: 'Administration',
    status: 'Suspended',
    phone: '+1 (555) 442-9081',
    joined: '2024-06-15',
    lastLogin: 'Nov 28, 2026 · 01:05 PM',
    lastLoginShort: 'Nov 28, 01:05 PM',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-301',
    title: 'Account Suspended: Jordan Reed',
    timestamp: 'Nov 29, 11:20 AM',
    actor: 'By Marcus Sterling (System Admin)',
  },
  {
    id: 'AUD-302',
    title: 'Invitation Sent: Dr. Samir Patel',
    timestamp: 'Dec 01, 09:05 AM',
    actor: 'By Marcus Sterling (System Admin)',
  },
  {
    id: 'AUD-303',
    title: 'Login Verified: Dr. Elena Vance',
    timestamp: 'Dec 03, 09:42 AM',
    actor: 'SSO + MFA · Cardiology Terminal',
  },
];

// Directory baseline offsets representing archived/background staff accounts outside the paginated view
const BASELINE_TOTAL_OFFSET = 179;
const BASELINE_ACTIVE_OFFSET = 160;
const BASELINE_INACTIVE_OFFSET = 8;
const BASELINE_PENDING_OFFSET = 7;
const BASELINE_ADMIN_OFFSET = 5;

export function canAccessUserManagement(role: MedvexRole): boolean {
  return role !== 'Patient';
}

export function getUserInitials(name: string): string {
  const cleaned = name.replace(/^Dr\.\s+/i, '').trim();
  if (!cleaned) return 'US';
  const parts = cleaned.split(/\s+/);
  return parts
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function computeUserStats(users: ManagedUser[]): UserStats {
  const active = users.filter((u) => u.status === 'Active').length;
  const inactive = users.filter((u) => u.status === 'Inactive').length;
  const pending = users.filter((u) => u.status === 'Pending').length;
  const administrators = users.filter(
    (u) => u.role === 'System Administrator' || u.role === 'Hospital Administrator'
  ).length;

  return {
    total: BASELINE_TOTAL_OFFSET + users.length,
    active: BASELINE_ACTIVE_OFFSET + active,
    inactive: BASELINE_INACTIVE_OFFSET + inactive,
    pending: BASELINE_PENDING_OFFSET + pending,
    administrators: BASELINE_ADMIN_OFFSET + administrators,
  };
}

export function filterManagedUsers(users: ManagedUser[], filters: UserFilters): ManagedUser[] {
  const q = filters.search.trim().toLowerCase();
  return users.filter((user) => {
    const matchesQuery =
      q === '' ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.employeeId.toLowerCase().includes(q) ||
      user.phone.toLowerCase().includes(q) ||
      user.id.toLowerCase().includes(q);
    const matchesRole = filters.role === 'all' || user.role === filters.role;
    const matchesStatus = filters.status === 'all' || user.status === filters.status;
    const matchesDept =
      filters.department === 'all' || user.department === filters.department;

    return matchesQuery && matchesRole && matchesStatus && matchesDept;
  });
}

export function isPermissionCellDisabled(
  role: MedvexRole,
  category: PermissionCategory,
  action: PermissionAction
): boolean {
  if ((category === 'Clinical Records' || category === 'Prescriptions') && action === 'delete') {
    return true;
  }
  if (category === 'Clinical Records' && action === 'approve') {
    return role !== 'Doctor';
  }
  if (category === 'Prescriptions' && action === 'approve') {
    return role !== 'Doctor' && role !== 'Pharmacist';
  }
  if (role === 'Patient' && action !== 'view') {
    return true;
  }
  if (role === 'Patient' && category === 'Administration') {
    return true;
  }
  return false;
}

export function sanitizePermissionMatrixForRole(
  role: MedvexRole,
  matrix: RolePermissionMatrix
): RolePermissionMatrix {
  const next = {} as RolePermissionMatrix;
  for (const cat of PERMISSION_CATEGORIES) {
    next[cat] = { ...matrix[cat] };
    for (const act of PERMISSION_ACTIONS) {
      if (isPermissionCellDisabled(role, cat, act.key)) {
        next[cat][act.key] = false;
      }
    }
  }
  return next;
}

export function createDefaultPermissionMatrixForRole(role: MedvexRole): RolePermissionMatrix {
  const base: Record<MedvexRole, RolePermissionMatrix> = {
    Doctor: {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: true, edit: true, delete: false, approve: false },
      Appointments: { view: true, create: true, edit: true, delete: false, approve: false },
      'Clinical Records': { view: true, create: true, edit: true, delete: false, approve: true },
      Prescriptions: { view: true, create: true, edit: true, delete: false, approve: true },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
    'System Administrator': {
      'Dashboard & Analytics': { view: true, create: true, edit: true, delete: false, approve: true },
      'Patient Management': { view: true, create: true, edit: true, delete: true, approve: false },
      Appointments: { view: true, create: true, edit: true, delete: true, approve: false },
      'Clinical Records': { view: false, create: false, edit: false, delete: false, approve: false },
      Prescriptions: { view: false, create: false, edit: false, delete: false, approve: false },
      Administration: { view: true, create: true, edit: true, delete: true, approve: true },
    },
    'Hospital Administrator': {
      'Dashboard & Analytics': { view: true, create: true, edit: true, delete: false, approve: true },
      'Patient Management': { view: true, create: true, edit: true, delete: false, approve: true },
      Appointments: { view: true, create: true, edit: true, delete: true, approve: true },
      'Clinical Records': { view: true, create: false, edit: false, delete: false, approve: false },
      Prescriptions: { view: true, create: false, edit: false, delete: false, approve: false },
      Administration: { view: true, create: true, edit: true, delete: false, approve: true },
    },
    Nurse: {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: true, edit: true, delete: false, approve: false },
      Appointments: { view: true, create: true, edit: true, delete: false, approve: false },
      'Clinical Records': { view: true, create: true, edit: true, delete: false, approve: false },
      Prescriptions: { view: true, create: false, edit: false, delete: false, approve: false },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
    Receptionist: {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: true, edit: true, delete: false, approve: false },
      Appointments: { view: true, create: true, edit: true, delete: true, approve: false },
      'Clinical Records': { view: false, create: false, edit: false, delete: false, approve: false },
      Prescriptions: { view: false, create: false, edit: false, delete: false, approve: false },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
    Pharmacist: {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: false, edit: false, delete: false, approve: false },
      Appointments: { view: true, create: false, edit: false, delete: false, approve: false },
      'Clinical Records': { view: true, create: false, edit: false, delete: false, approve: false },
      Prescriptions: { view: true, create: true, edit: true, delete: false, approve: true },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
    'Lab Technician': {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: false, edit: false, delete: false, approve: false },
      Appointments: { view: true, create: false, edit: false, delete: false, approve: false },
      'Clinical Records': { view: true, create: true, edit: true, delete: false, approve: false },
      Prescriptions: { view: false, create: false, edit: false, delete: false, approve: false },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
    Patient: {
      'Dashboard & Analytics': { view: true, create: false, edit: false, delete: false, approve: false },
      'Patient Management': { view: true, create: false, edit: false, delete: false, approve: false },
      Appointments: { view: true, create: false, edit: false, delete: false, approve: false },
      'Clinical Records': { view: true, create: false, edit: false, delete: false, approve: false },
      Prescriptions: { view: true, create: false, edit: false, delete: false, approve: false },
      Administration: { view: false, create: false, edit: false, delete: false, approve: false },
    },
  };

  return sanitizePermissionMatrixForRole(role, base[role]);
}

export function createAllRoleMatrices(): Record<MedvexRole, RolePermissionMatrix> {
  const result = {} as Record<MedvexRole, RolePermissionMatrix>;
  for (const r of USER_ROLES) {
    result[r] = createDefaultPermissionMatrixForRole(r);
  }
  return result;
}

export function validateUserForm(
  input: UserFormInput,
  existingUsers: ManagedUser[],
  editingUserId: string | null = null
): { valid: boolean; errors: Partial<Record<keyof UserFormInput, string>> } {
  const errors: Partial<Record<keyof UserFormInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim().toLowerCase();
  const trimmedEmp = input.employeeId.trim().toUpperCase();

  if (!trimmedName || trimmedName.length < 2) {
    errors.name = 'Full name is required (at least 2 characters).';
  }
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Valid organizational email address is required.';
  } else {
    const duplicateEmail = existingUsers.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.id !== editingUserId
    );
    if (duplicateEmail) {
      errors.email = `Email already assigned to ${duplicateEmail.name}.`;
    }
  }

  if (trimmedEmp) {
    const duplicateEmp = existingUsers.find(
      (u) => u.employeeId.toUpperCase() === trimmedEmp && u.id !== editingUserId
    );
    if (duplicateEmp) {
      errors.employeeId = `Employee ID already assigned to ${duplicateEmp.name}.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function nextUserId(users: ManagedUser[]): string {
  const maxNum = users.reduce((max, u) => {
    const parsed = Number.parseInt(u.id.replace(/\D/g, ''), 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 100);
  return `USR-${maxNum + 1}`;
}

export function nextEmployeeId(users: ManagedUser[]): string {
  const maxNum = users.reduce((max, u) => {
    const parsed = Number.parseInt(u.employeeId.replace(/\D/g, ''), 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 2400);
  return `EMP-${maxNum + 1}`;
}

export function addOrUpdateManagedUser(
  users: ManagedUser[],
  input: UserFormInput,
  editingUserId: string | null = null,
  todayIso = '2026-12-03'
): { users: ManagedUser[]; user: ManagedUser; isNew: boolean } {
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedPhone = input.phone.trim() || '+1 (555) 010-2400';

  if (editingUserId) {
    let updatedUser: ManagedUser | null = null;
    const nextUsers = users.map((u) => {
      if (u.id !== editingUserId) return u;
      updatedUser = {
        ...u,
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        employeeId: input.employeeId.trim() || u.employeeId,
        department: input.department,
        role: input.role,
        inviteMethod: input.inviteMethod,
      };
      return updatedUser;
    });
    if (updatedUser) {
      return { users: nextUsers, user: updatedUser, isNew: false };
    }
  }

  const isSso = input.inviteMethod === 'Hospital SSO Provisioning';
  const created: ManagedUser = {
    id: nextUserId(users),
    name: trimmedName,
    email: trimmedEmail,
    employeeId: input.employeeId.trim() || nextEmployeeId(users),
    role: input.role,
    department: input.department,
    status: isSso ? 'Active' : 'Pending',
    phone: trimmedPhone,
    joined: todayIso,
    lastLogin: isSso ? 'SSO Provisioned · Ready' : 'Never (Invite sent)',
    lastLoginShort: isSso ? 'SSO Ready' : 'Invite pending',
    inviteMethod: input.inviteMethod,
  };

  return {
    users: [created, ...users],
    user: created,
    isNew: true,
  };
}

export function updateUsersStatus(
  users: ManagedUser[],
  targetIds: string[],
  nextStatus: ManagedUserStatus
): ManagedUser[] {
  const idSet = new Set(targetIds);
  return users.map((u) => (idSet.has(u.id) ? { ...u, status: nextStatus } : u));
}

function escapeCsvField(value: string): string {
  const clean = value.replace(/\r?\n/g, ' ');
  if (clean.includes(',') || clean.includes('"')) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

export function usersToCsv(users: ManagedUser[]): string {
  const headers = [
    'User ID',
    'Employee ID',
    'Full Name',
    'Email',
    'Phone',
    'Role',
    'Department',
    'Status',
    'Joined',
    'Last Login',
  ];
  const lines = [headers.join(',')];
  for (const u of users) {
    lines.push(
      [
        u.id,
        u.employeeId,
        u.name,
        u.email,
        u.phone,
        u.role,
        u.department,
        u.status,
        u.joined,
        u.lastLogin,
      ]
        .map(escapeCsvField)
        .join(',')
    );
  }
  return lines.join('\n');
}
