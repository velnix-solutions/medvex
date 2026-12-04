import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_MANAGED_USERS,
  INITIAL_AUDIT_LOGS,
  addOrUpdateManagedUser,
  canAccessUserManagement,
  computeUserStats,
  createDefaultPermissionMatrixForRole,
  filterManagedUsers,
  isPermissionCellDisabled,
  sanitizePermissionMatrixForRole,
  updateUsersStatus,
  usersToCsv,
  validateUserForm,
} from './userManagement.ts';

describe('userManagement pure logic', () => {
  it('computes initial baseline user statistics accurately', () => {
    const stats = computeUserStats(INITIAL_MANAGED_USERS);
    assert.equal(stats.total, 184);
    assert.equal(stats.active, 162);
    assert.equal(stats.inactive, 9);
    assert.equal(stats.pending, 8);
    assert.equal(stats.administrators, 5);
    assert.equal(INITIAL_AUDIT_LOGS.length, 3);
  });

  it('filters directory users across search, role, status, and department', () => {
    const bySearch = filterManagedUsers(INITIAL_MANAGED_USERS, {
      search: 'EMP-2310',
      role: 'all',
      status: 'all',
      department: 'all',
    });
    assert.equal(bySearch.length, 1);
    assert.equal(bySearch[0].id, 'USR-103');

    const byRoleStatus = filterManagedUsers(INITIAL_MANAGED_USERS, {
      search: '',
      role: 'Nurse',
      status: 'Active',
      department: 'Emergency',
    });
    assert.equal(byRoleStatus.length, 1);
    assert.equal(byRoleStatus[0].name, 'Clara Diaz');

    const noMatch = filterManagedUsers(INITIAL_MANAGED_USERS, {
      search: 'nonexistent-query',
      role: 'all',
      status: 'all',
      department: 'all',
    });
    assert.equal(noMatch.length, 0);
  });

  it('validates user form inputs and prevents duplicate emails', () => {
    const missing = validateUserForm(
      {
        name: '',
        email: 'bad-email',
        phone: '',
        employeeId: '',
        department: 'Cardiology',
        role: 'Doctor',
        inviteMethod: 'Secure Email Activation Link',
      },
      INITIAL_MANAGED_USERS
    );
    assert.equal(missing.valid, false);
    assert.ok(missing.errors.name);
    assert.ok(missing.errors.email);

    const duplicate = validateUserForm(
      {
        name: 'Duplicate User',
        email: 'e.vance@medvex.org',
        phone: '+1 (555) 111-2222',
        employeeId: 'EMP-2041',
        department: 'Cardiology',
        role: 'Doctor',
        inviteMethod: 'Secure Email Activation Link',
      },
      INITIAL_MANAGED_USERS
    );
    assert.equal(duplicate.valid, false);
    assert.ok(duplicate.errors.email);
    assert.ok(duplicate.errors.employeeId);
  });

  it('adds a new user, updates stats, and supports editing & deactivation', () => {
    const created = addOrUpdateManagedUser(INITIAL_MANAGED_USERS, {
      name: 'Dr. Priya Nair',
      email: 'p.nair@medvex.org',
      phone: '+1 (555) 890-1234',
      employeeId: 'EMP-2412',
      department: 'Cardiology',
      role: 'Hospital Administrator',
      inviteMethod: 'Secure Email Activation Link',
    });

    assert.equal(created.isNew, true);
    assert.equal(created.user.status, 'Pending');
    assert.equal(created.users.length, 6);

    const afterAddStats = computeUserStats(created.users);
    assert.equal(afterAddStats.total, 185);
    assert.equal(afterAddStats.pending, 9);
    assert.equal(afterAddStats.administrators, 6);

    const updated = addOrUpdateManagedUser(
      created.users,
      {
        name: 'Dr. Priya Nair-Sharma',
        email: 'p.nair@medvex.org',
        phone: '+1 (555) 890-1234',
        employeeId: 'EMP-2412',
        department: 'Administration',
        role: 'Hospital Administrator',
        inviteMethod: 'Secure Email Activation Link',
      },
      created.user.id
    );
    assert.equal(updated.isNew, false);
    assert.equal(updated.user.department, 'Administration');

    const deactivated = updateUsersStatus(updated.users, ['USR-101', 'USR-102'], 'Inactive');
    const afterDeactivateStats = computeUserStats(deactivated);
    assert.equal(afterDeactivateStats.active, 160);
    assert.equal(afterDeactivateStats.inactive, 11);
  });

  it('enforces least-privilege clinical and prescription approval permissions', () => {
    const doctorMatrix = createDefaultPermissionMatrixForRole('Doctor');
    assert.equal(doctorMatrix['Clinical Records'].approve, true);
    assert.equal(doctorMatrix['Clinical Records'].delete, false);
    assert.equal(doctorMatrix.Prescriptions.approve, true);

    const adminMatrix = createDefaultPermissionMatrixForRole('System Administrator');
    assert.equal(adminMatrix['Clinical Records'].approve, false);
    assert.equal(adminMatrix.Prescriptions.approve, false);
    assert.equal(isPermissionCellDisabled('System Administrator', 'Clinical Records', 'approve'), true);
    assert.equal(isPermissionCellDisabled('System Administrator', 'Prescriptions', 'approve'), true);

    const pharmMatrix = createDefaultPermissionMatrixForRole('Pharmacist');
    assert.equal(pharmMatrix['Clinical Records'].approve, false);
    assert.equal(pharmMatrix.Prescriptions.approve, true);
    assert.equal(isPermissionCellDisabled('Pharmacist', 'Prescriptions', 'approve'), false);

    // Attempting to force clinical approval onto System Administrator is stripped
    const tampered = sanitizePermissionMatrixForRole('System Administrator', {
      ...adminMatrix,
      'Clinical Records': { ...adminMatrix['Clinical Records'], approve: true },
    });
    assert.equal(tampered['Clinical Records'].approve, false);
  });

  it('exports safe CSV without credentials and enforces staff-only access gate', () => {
    const csv = usersToCsv(INITIAL_MANAGED_USERS);
    assert.ok(csv.includes('USR-101,EMP-2041,Dr. Elena Vance,e.vance@medvex.org'));
    assert.ok(!csv.toLowerCase().includes('password'));
    assert.equal(canAccessUserManagement('System Administrator'), true);
    assert.equal(canAccessUserManagement('Doctor'), true);
    assert.equal(canAccessUserManagement('Patient'), false);
  });
});
