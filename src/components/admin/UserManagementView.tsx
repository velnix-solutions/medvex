import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  MailWarning,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from 'lucide-react';
import type { MedvexRole } from '../../data/dashboardData';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_MANAGED_USERS,
  PERMISSION_ACTIONS,
  PERMISSION_CATEGORIES,
  ROLE_DESCRIPTIONS,
  USER_DEPARTMENTS,
  USER_ROLES,
  addOrUpdateManagedUser,
  canAccessUserManagement,
  computeUserStats,
  createAllRoleMatrices,
  filterManagedUsers,
  getUserInitials,
  isPermissionCellDisabled,
  sanitizePermissionMatrixForRole,
  updateUsersStatus,
  usersToCsv,
  validateUserForm,
  type AuditLogEntry,
  type ManagedUser,
  type ManagedUserStatus,
  type PermissionAction,
  type PermissionCategory,
  type RolePermissionMatrix,
  type UserFilters,
  type UserFormInput,
} from '../../utils/userManagement';

interface UserManagementViewProps {
  role: MedvexRole;
  actorName: string;
  onGoDashboard: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_BADGE_CLASSES: Record<ManagedUserStatus, string> = {
  Active: 'bg-light-success-container text-light-on-success-container',
  Pending: 'bg-light-warning-container text-light-on-warning-container',
  Inactive: 'bg-light-surface-container-high text-light-on-surface-variant',
  Suspended: 'bg-light-error-container text-light-on-error-container',
};

const AVATAR_TONE_CLASSES: Record<ManagedUserStatus, string> = {
  Active: 'bg-light-primary text-light-on-primary',
  Pending: 'bg-light-warning-container text-light-on-warning-container',
  Inactive: 'bg-light-surface-container-high text-light-on-surface',
  Suspended: 'bg-light-error-container text-light-on-error-container',
};

function formatNowTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

const EMPTY_FORM: UserFormInput = {
  name: '',
  email: '',
  phone: '',
  employeeId: '',
  department: 'Cardiology',
  role: 'Doctor',
  inviteMethod: 'Secure Email Activation Link',
};

export const UserManagementView: React.FC<UserManagementViewProps> = ({
  role,
  actorName,
  onGoDashboard,
  onNotify,
}) => {
  const [users, setUsers] = useState<ManagedUser[]>(INITIAL_MANAGED_USERS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [selectedUserId, setSelectedUserId] = useState<string>(INITIAL_MANAGED_USERS[0].id);

  // Filters & pagination
  const [draftFilters, setDraftFilters] = useState<UserFilters>({
    search: '',
    role: 'all',
    status: 'all',
    department: 'all',
  });
  const [appliedFilters, setAppliedFilters] = useState<UserFilters>({
    search: '',
    role: 'all',
    status: 'all',
    department: 'all',
  });
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [page, setPage] = useState<number>(1);

  // Bulk selection
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  // Role permission matrix
  const [matrixRole, setMatrixRole] = useState<MedvexRole>('Doctor');
  const [roleMatrices, setRoleMatrices] =
    useState<Record<MedvexRole, RolePermissionMatrix>>(createAllRoleMatrices);

  // Inline toast banner inside module (mirrors reference feedback pattern cleanly)
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Add / Edit User Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState<UserFormInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof UserFormInput, string>>>({});

  // Confirm Account Action Modal
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    targetIds: string[];
    nextStatus: ManagedUserStatus;
    title: string;
    message: string;
    auditTitle: string;
  } | null>(null);

  const hasAccess = canAccessUserManagement(role);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (confirmState?.open) {
        setConfirmState(null);
      } else if (userModalOpen) {
        setUserModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, userModalOpen]);

  const stats = useMemo(() => computeUserStats(users), [users]);

  const filteredUsers = useMemo(
    () => filterManagedUsers(users, appliedFilters),
    [users, appliedFilters]
  );

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * rowsPerPage;
    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, safePage, rowsPerPage]);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) ?? users[0],
    [users, selectedUserId]
  );

  const visibleIds = useMemo(() => paginatedUsers.map((u) => u.id), [paginatedUsers]);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedRowIds.includes(id));

  const appendAudit = (title: string) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      title,
      timestamp: `Dec 03, ${formatNowTime()}`,
      actor: `By ${actorName} (${role})`,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const emitFeedback = (msg: string) => {
    setBannerMessage(msg);
    onNotify(msg);
  };

  const handleSearchChange = (value: string) => {
    setDraftFilters((prev) => ({ ...prev, search: value }));
    setAppliedFilters((prev) => ({ ...prev, search: value }));
    setPage(1);
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    const clean: UserFilters = {
      search: '',
      role: 'all',
      status: 'all',
      department: 'all',
    };
    setDraftFilters(clean);
    setAppliedFilters(clean);
    setPage(1);
  };

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedRowIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedRowIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedRowIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openAddModal = () => {
    setEditingUserId(null);
    setUserForm(EMPTY_FORM);
    setFormErrors({});
    setUserModalOpen(true);
  };

  const openEditModal = (user: ManagedUser) => {
    setEditingUserId(user.id);
    setUserForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      employeeId: user.employeeId,
      department: user.department,
      role: user.role,
      inviteMethod: user.inviteMethod || 'Secure Email Activation Link',
    });
    setFormErrors({});
    setUserModalOpen(true);
  };

  const handleSubmitUserForm = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateUserForm(userForm, users, editingUserId);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const result = addOrUpdateManagedUser(users, userForm, editingUserId);
    setUsers(result.users);
    setSelectedUserId(result.user.id);
    setUserModalOpen(false);
    setPage(1);

    if (result.isNew) {
      appendAudit(`Invitation Sent: ${result.user.name}`);
      emitFeedback(`Secure activation invitation sent to ${result.user.name}.`);
    } else {
      appendAudit(`Profile Updated: ${result.user.name}`);
      emitFeedback(`Account details updated for ${result.user.name}.`);
    }
  };

  const openDeactivateConfirm = (user: ManagedUser) => {
    const willReactivate = user.status === 'Inactive' || user.status === 'Suspended';
    const nextStatus: ManagedUserStatus = willReactivate ? 'Active' : 'Inactive';
    setConfirmState({
      open: true,
      targetIds: [user.id],
      nextStatus,
      title: 'Confirm Account Action',
      message: willReactivate
        ? `Reactivate ${user.name}'s account? System access will be restored for their assigned role (${user.role}).`
        : `Deactivate ${user.name}'s account? Active sessions will be revoked immediately and logged.`,
      auditTitle: willReactivate
        ? `Account Reactivated: ${user.name}`
        : `Account Deactivated: ${user.name}`,
    });
  };

  const openBulkDeactivateConfirm = () => {
    if (selectedRowIds.length === 0) return;
    setConfirmState({
      open: true,
      targetIds: selectedRowIds,
      nextStatus: 'Inactive',
      title: 'Confirm Account Action',
      message: `Deactivate ${selectedRowIds.length} selected user account${selectedRowIds.length === 1 ? '' : 's'}? This will be recorded in the security audit log.`,
      auditTitle: `Bulk Account Deactivation (${selectedRowIds.length} accounts)`,
    });
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;
    setUsers((prev) => updateUsersStatus(prev, confirmState.targetIds, confirmState.nextStatus));
    if (confirmState.targetIds.length > 1) {
      setSelectedRowIds([]);
    }
    appendAudit(confirmState.auditTitle);
    emitFeedback(`${confirmState.auditTitle} and recorded in audit log.`);
    setConfirmState(null);
  };

  const handleBulkResendInvite = () => {
    if (selectedRowIds.length === 0) return;
    const count = selectedRowIds.length;
    setSelectedRowIds([]);
    appendAudit(`Activation Resent (${count} selected)`);
    emitFeedback(`Activation invitations resent to ${count} selected account${count === 1 ? '' : 's'}.`);
  };

  const handleResetAccess = (user: ManagedUser) => {
    appendAudit(`Access Reset Triggered: ${user.name}`);
    emitFeedback(`Secure access reset link sent to ${user.name}.`);
  };

  const handleTogglePermission = (category: PermissionCategory, action: PermissionAction) => {
    if (isPermissionCellDisabled(matrixRole, category, action)) return;
    setRoleMatrices((prev) => {
      const current = prev[matrixRole];
      const updated = sanitizePermissionMatrixForRole(matrixRole, {
        ...current,
        [category]: {
          ...current[category],
          [action]: !current[category][action],
        },
      });
      return { ...prev, [matrixRole]: updated };
    });
  };

  const handleSavePermissions = () => {
    appendAudit(`Permissions Updated: ${matrixRole}`);
    emitFeedback(`Permissions updated for ${matrixRole}.`);
  };

  const handleExportUsers = () => {
    const csv = usersToCsv(filteredUsers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'medvex-users-export.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    appendAudit('User Directory Exported (CSV)');
    emitFeedback('User directory exported (passwords and sensitive fields excluded).');
  };

  if (!hasAccess) {
    return (
      <div className="rounded-xl border border-light-error/30 bg-light-error-container text-light-on-error-container p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h1 className="font-headline text-title-lg font-semibold">
              Access Restricted — User Management
            </h1>
            <p className="text-sm mt-1">
              Access Denied: User Management is restricted to authorized hospital staff and
              administrators. Switch to an administrative or clinical role to inspect directory
              controls.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onGoDashboard}
          className="px-4 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant text-sm font-medium hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const activeMatrix = roleMatrices[matrixRole];
  const isDefaultUnfiltered =
    appliedFilters.search === '' &&
    appliedFilters.role === 'all' &&
    appliedFilters.status === 'all' &&
    appliedFilters.department === 'all';
  const startIdx = filteredUsers.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1;
  const endIdx = Math.min(safePage * rowsPerPage, filteredUsers.length);
  const totalLabelCount = isDefaultUnfiltered ? stats.total : filteredUsers.length;
  const selectedIsInactive =
    selectedUser.status === 'Inactive' || selectedUser.status === 'Suspended';

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-light-on-surface-variant mb-1 flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">User Management</span>
          </nav>
          <h1 className="font-headline text-2xl font-bold text-light-on-surface tracking-tight">
            User Management
          </h1>
          <p className="text-sm text-light-on-surface-variant">
            Manage system users, roles, and access permissions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportUsers}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium text-light-on-surface hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export Users</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-sm font-medium hover:bg-light-primary-container shadow-sm transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {bannerMessage && (
        <div
          role="status"
          className="rounded-lg border border-light-outline-variant bg-light-success-container text-light-on-success-container px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            aria-label="Dismiss message"
            className="text-xs font-semibold hover:opacity-75 whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 5 User Statistics Cards */}
      <section
        aria-label="User Statistics"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4"
      >
        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="block text-xs font-medium text-light-on-surface-variant">
              Total Users
            </span>
            <span className="font-headline text-2xl font-bold text-light-on-surface tabular-nums">
              {stats.total}
            </span>
          </div>
          <span
            className="w-10 h-10 rounded-lg bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Users className="w-5 h-5" />
          </span>
        </article>

        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="block text-xs font-medium text-light-on-surface-variant">
              Active Users
            </span>
            <span className="font-headline text-2xl font-bold text-light-success tabular-nums">
              {stats.active}
            </span>
          </div>
          <span
            className="w-10 h-10 rounded-lg bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <UserCheck className="w-5 h-5" />
          </span>
        </article>

        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="block text-xs font-medium text-light-on-surface-variant">
              Inactive Users
            </span>
            <span className="font-headline text-2xl font-bold text-light-on-surface-variant tabular-nums">
              {stats.inactive}
            </span>
          </div>
          <span
            className="w-10 h-10 rounded-lg bg-light-surface-container-high text-light-on-surface-variant flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <UserX className="w-5 h-5" />
          </span>
        </article>

        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="block text-xs font-medium text-light-on-surface-variant">
              Pending Invitations
            </span>
            <span className="font-headline text-2xl font-bold text-light-warning tabular-nums">
              {stats.pending}
            </span>
          </div>
          <span
            className="w-10 h-10 rounded-lg bg-light-warning-container text-light-on-warning-container flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <MailWarning className="w-5 h-5" />
          </span>
        </article>

        <article className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="block text-xs font-medium text-light-on-surface-variant">
              Administrators
            </span>
            <span className="font-headline text-2xl font-bold text-light-primary tabular-nums">
              {stats.administrators}
            </span>
          </div>
          <span
            className="w-10 h-10 rounded-lg bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ShieldCheck className="w-5 h-5" />
          </span>
        </article>
      </section>

      {/* Search & Filter Bar + User Directory */}
      <section
        aria-label="User Directory"
        className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="relative col-span-2 sm:flex-1 sm:min-w-[210px]">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={draftFilters.search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search name, email, employee ID, or phone..."
                aria-label="Search users"
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <select
              aria-label="Filter by role"
              value={draftFilters.role}
              onChange={(e) => {
                const nextRole = e.target.value as 'all' | MedvexRole;
                setDraftFilters((prev) => ({ ...prev, role: nextRole }));
                setAppliedFilters((prev) => ({ ...prev, role: nextRole }));
                setPage(1);
              }}
              className="w-full sm:w-auto px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-xs font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Roles</option>
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by account status"
              value={draftFilters.status}
              onChange={(e) => {
                const nextStatus = e.target.value as 'all' | ManagedUserStatus;
                setDraftFilters((prev) => ({ ...prev, status: nextStatus }));
                setAppliedFilters((prev) => ({ ...prev, status: nextStatus }));
                setPage(1);
              }}
              className="w-full sm:w-auto px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-xs font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>

            <select
              aria-label="Filter by department"
              value={draftFilters.department}
              onChange={(e) => {
                const nextDept = e.target.value;
                setDraftFilters((prev) => ({ ...prev, department: nextDept }));
                setAppliedFilters((prev) => ({ ...prev, department: nextDept }));
                setPage(1);
              }}
              className="col-span-2 sm:w-auto px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-xs font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Departments</option>
              {USER_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handleApplyFilters}
              className="px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container whitespace-nowrap"
            >
              Apply Filters
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedRowIds.length > 0 && (
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-light-on-surface tabular-nums">
              {selectedRowIds.length} user{selectedRowIds.length === 1 ? '' : 's'} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBulkResendInvite}
                className="px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-xs font-medium hover:bg-light-surface-container whitespace-nowrap"
              >
                Resend Activation
              </button>
              <button
                type="button"
                onClick={openBulkDeactivateConfirm}
                className="px-2.5 py-1 rounded-md bg-light-error-container text-light-on-error-container text-xs font-medium hover:opacity-90 whitespace-nowrap"
              >
                Deactivate Selected
              </button>
            </div>
          </div>
        )}

        {filteredUsers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low/50 p-8 text-center flex flex-col items-center gap-2">
            <Users className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
            <h2 className="text-base font-semibold text-light-on-surface">
              No users match your current filters
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-md">
              Clear your search query or reset role, department, and status filters to view all
              system accounts.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-1 px-3.5 py-1.5 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                    <th className="py-2.5 px-2 w-8">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAllVisible}
                        aria-label="Select all users"
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                    </th>
                    <th className="py-2.5 px-2">User ID</th>
                    <th className="py-2.5 px-2">User Name</th>
                    <th className="py-2.5 px-2">Email</th>
                    <th className="py-2.5 px-2">Role</th>
                    <th className="py-2.5 px-2">Department</th>
                    <th className="py-2.5 px-2">Last Login</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-xs">
                  {paginatedUsers.map((user) => {
                    const isSelected = user.id === selectedUser.id;
                    const isChecked = selectedRowIds.includes(user.id);
                    return (
                      <tr
                        key={user.id}
                        className={`transition-colors ${
                          isSelected
                            ? 'bg-light-surface-container-low/70'
                            : 'hover:bg-light-surface-container-low/40'
                        }`}
                      >
                        <td className="py-2.5 px-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectRow(user.id)}
                            aria-label={`Select ${user.name}`}
                            className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                          />
                        </td>
                        <td className="py-2.5 px-2 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                          {user.id}
                        </td>
                        <td className="py-2.5 px-2">
                          <button
                            type="button"
                            onClick={() => setSelectedUserId(user.id)}
                            className="flex items-center gap-2 text-left hover:text-light-primary"
                          >
                            <span
                              className={`w-7 h-7 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${AVATAR_TONE_CLASSES[user.status]}`}
                            >
                              {getUserInitials(user.name)}
                            </span>
                            <span className="font-semibold text-light-on-surface whitespace-nowrap">
                              {user.name}
                            </span>
                          </button>
                        </td>
                        <td className="py-2.5 px-2 text-light-on-surface-variant whitespace-nowrap">
                          {user.email}
                        </td>
                        <td className="py-2.5 px-2 font-medium text-light-on-surface whitespace-nowrap">
                          {user.role}
                        </td>
                        <td className="py-2.5 px-2 text-light-on-surface whitespace-nowrap">
                          {user.department}
                        </td>
                        <td className="py-2.5 px-2 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                          {user.lastLoginShort}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE_CLASSES[user.status]}`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`View ${user.name}`}
                              onClick={() => setSelectedUserId(user.id)}
                              className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                            >
                              View
                            </button>
                            <button
                              type="button"
                              aria-label={`Edit ${user.name}`}
                              onClick={() => {
                                setSelectedUserId(user.id);
                                openEditModal(user);
                              }}
                              className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile User Cards */}
            <div className="md:hidden flex flex-col gap-2">
              {paginatedUsers.map((user) => {
                const isChecked = selectedRowIds.includes(user.id);
                return (
                  <div
                    key={user.id}
                    className={`rounded-lg border p-3 flex items-center justify-between gap-2 ${
                      user.id === selectedUser.id
                        ? 'border-light-primary bg-light-surface-container-low/60'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelectRow(user.id)}
                        aria-label={`Select ${user.name}`}
                        className="mt-1 rounded border-light-outline text-light-primary focus:ring-light-primary shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-light-on-surface truncate">
                          {user.name} ·{' '}
                          <span
                            className={
                              user.status === 'Active'
                                ? 'text-light-success'
                                : user.status === 'Pending'
                                  ? 'text-light-warning'
                                  : user.status === 'Suspended'
                                    ? 'text-light-error'
                                    : 'text-light-on-surface-variant'
                            }
                          >
                            {user.status}
                          </span>
                        </div>
                        <div className="text-xs text-light-on-surface-variant truncate">
                          {user.role} · {user.department}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Manage ${user.name}`}
                        onClick={() => setSelectedUserId(user.id)}
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        aria-label={`Edit ${user.name}`}
                        onClick={() => {
                          setSelectedUserId(user.id);
                          openEditModal(user);
                        }}
                        className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant text-xs text-light-on-surface-variant">
              <span className="tabular-nums">
                Showing {startIdx}–{endIdx} of {totalLabelCount} accounts
              </span>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Rows per page"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-xs font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value={5}>5 rows</option>
                  <option value={10}>10 rows</option>
                  <option value={25}>25 rows</option>
                </select>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Two-Column Grid: Role & Permission Matrix (7 cols) | User Profile & Security Audit (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Role & Permission Matrix */}
        <section
          aria-label="Role and Permission Management"
          className="xl:col-span-7 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
            <div>
              <h2 className="text-base font-semibold text-light-on-surface">
                Role &amp; Permission Matrix
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                Least-privilege access control · Clinical approval restricted to licensed clinicians
              </p>
            </div>
            <select
              aria-label="Select role to configure permissions"
              value={matrixRole}
              onChange={(e) => setMatrixRole(e.target.value as MedvexRole)}
              className="px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-xs font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {USER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                  <th className="py-2 px-2">Permission Category</th>
                  {PERMISSION_ACTIONS.map((act) => (
                    <th key={act.key} className="py-2 px-2 text-center">
                      {act.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-xs">
                {PERMISSION_CATEGORIES.map((category) => (
                  <tr key={category}>
                    <td className="py-2.5 px-2 font-medium text-light-on-surface whitespace-nowrap">
                      {category}
                    </td>
                    {PERMISSION_ACTIONS.map((act) => {
                      const disabled = isPermissionCellDisabled(matrixRole, category, act.key);
                      const checked = activeMatrix[category][act.key];
                      return (
                        <td key={act.key} className="py-2.5 px-2 text-center">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => handleTogglePermission(category, act.key)}
                            aria-label={`${category} ${act.label}${disabled ? ' restricted' : ''}`}
                            className={`rounded border-light-outline text-light-primary focus:ring-light-primary ${
                              disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
            <span className="text-xs text-light-on-surface-variant">
              {ROLE_DESCRIPTIONS[matrixRole]}
            </span>
            <button
              type="button"
              onClick={handleSavePermissions}
              className="px-3.5 py-1.5 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container whitespace-nowrap"
            >
              Save Role Permissions
            </button>
          </div>
        </section>

        {/* Right Column: Selected User Profile + Security & Audit Logs */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          {/* Selected User Profile & Account Details */}
          <aside
            aria-label="Selected User Account Details"
            className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 ${AVATAR_TONE_CLASSES[selectedUser.status]}`}
                >
                  {getUserInitials(selectedUser.name)}
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-light-on-surface truncate">
                    {selectedUser.name}
                  </h2>
                  <p className="text-xs text-light-on-surface-variant truncate">
                    {selectedUser.role} · {selectedUser.department}
                  </p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${STATUS_BADGE_CLASSES[selectedUser.status]}`}
              >
                {selectedUser.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-light-surface-container-low p-2.5">
                <span className="block text-light-on-surface-variant">Employee ID</span>
                <span className="font-semibold text-light-on-surface tabular-nums">
                  {selectedUser.employeeId}
                </span>
              </div>
              <div className="rounded-lg bg-light-surface-container-low p-2.5">
                <span className="block text-light-on-surface-variant">Joined</span>
                <span className="font-semibold text-light-on-surface tabular-nums">
                  {selectedUser.joined}
                </span>
              </div>
              <div className="col-span-2 rounded-lg bg-light-surface-container-low p-2.5">
                <span className="block text-light-on-surface-variant">Last Login &amp; Email</span>
                <span className="font-semibold text-light-on-surface tabular-nums break-all">
                  {selectedUser.email} · {selectedUser.lastLogin}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => openEditModal(selectedUser)}
                className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Edit User
              </button>
              <button
                type="button"
                onClick={() => handleResetAccess(selectedUser)}
                className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
              >
                Reset Access
              </button>
              <button
                type="button"
                onClick={() => openDeactivateConfirm(selectedUser)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium hover:opacity-90 whitespace-nowrap ${
                  selectedIsInactive
                    ? 'bg-light-success-container text-light-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                {selectedIsInactive ? 'Reactivate Account' : 'Deactivate Account'}
              </button>
            </div>
            <p className="text-xs text-light-on-surface-variant flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Passwords are encrypted and never visible to administrators.</span>
            </p>
          </aside>

          {/* Security & Audit Logs */}
          <section
            aria-label="Security and Audit Logs"
            className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h2 className="text-sm font-semibold text-light-on-surface">
                Security &amp; Audit Logs
              </h2>
              <span className="text-[11px] font-medium text-light-on-surface-variant">
                Immutable
              </span>
            </div>
            <ul className="flex flex-col gap-2 text-xs max-h-72 overflow-y-auto pr-0.5">
              {auditLogs.map((log) => (
                <li
                  key={log.id}
                  className="rounded-lg bg-light-surface-container-low p-2.5 flex flex-col gap-0.5"
                >
                  <div className="flex justify-between gap-2">
                    <strong className="font-semibold text-light-on-surface">{log.title}</strong>
                    <span className="tabular-nums text-light-on-surface-variant shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                  <span className="text-light-on-surface-variant">{log.actor}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUserModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2 id="user-modal-title" className="text-base font-semibold text-light-on-surface">
                {editingUserId ? 'Edit User Account' : 'Add New User'}
              </h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                aria-label="Close user form"
                className="p-1 rounded text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitUserForm} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label
                  htmlFor="um-full-name"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="um-full-name"
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Dr. Priya Nair"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                {formErrors.name && (
                  <p className="text-light-error mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="um-email"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="um-email"
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="name@medvex.org"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                {formErrors.email && (
                  <p className="text-light-error mt-1">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="um-phone"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Phone Number
                </label>
                <input
                  id="um-phone"
                  type="tel"
                  value={userForm.phone}
                  onChange={(e) => setUserForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="um-emp-id"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Employee ID
                </label>
                <input
                  id="um-emp-id"
                  type="text"
                  value={userForm.employeeId}
                  onChange={(e) =>
                    setUserForm((prev) => ({ ...prev, employeeId: e.target.value }))
                  }
                  placeholder="EMP-2401"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                {formErrors.employeeId && (
                  <p className="text-light-error mt-1">{formErrors.employeeId}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="um-dept"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Department
                </label>
                <select
                  id="um-dept"
                  value={userForm.department}
                  onChange={(e) =>
                    setUserForm((prev) => ({ ...prev, department: e.target.value }))
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {USER_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="um-role"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Assigned Role *
                </label>
                <select
                  id="um-role"
                  value={userForm.role}
                  onChange={(e) =>
                    setUserForm((prev) => ({ ...prev, role: e.target.value as MedvexRole }))
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {USER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="um-invite-method"
                  className="block font-medium text-light-on-surface-variant mb-1"
                >
                  Invitation Method
                </label>
                <select
                  id="um-invite-method"
                  value={userForm.inviteMethod}
                  onChange={(e) =>
                    setUserForm((prev) => ({
                      ...prev,
                      inviteMethod: e.target.value as
                        | 'Secure Email Activation Link'
                        | 'Hospital SSO Provisioning',
                    }))
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="Secure Email Activation Link">
                    Secure Email Activation Link
                  </option>
                  <option value="Hospital SSO Provisioning">Hospital SSO Provisioning</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container whitespace-nowrap"
                >
                  {editingUserId ? 'Save Account Changes' : 'Send Invitation & Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmState?.open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="um-confirm-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmState(null);
          }}
        >
          <div className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-xl flex flex-col gap-3">
            <h2 id="um-confirm-title" className="text-base font-semibold text-light-on-surface">
              {confirmState.title}
            </h2>
            <p className="text-sm text-light-on-surface-variant">{confirmState.message}</p>
            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-4 py-2 rounded-lg text-xs font-medium hover:opacity-90 whitespace-nowrap ${
                  confirmState.nextStatus === 'Active'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-error text-light-on-error'
                }`}
              >
                Confirm &amp; Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
