import type { MedvexRole } from '../data/dashboardData';

export type SettingsCategoryId =
  | 'general'
  | 'profile'
  | 'account'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'users'
  | 'integrations'
  | 'ai'
  | 'audit'
  | 'backup';

export interface SettingsCategoryMeta {
  id: SettingsCategoryId;
  navLabel: string;
  selectLabel: string;
  adminOnly: boolean;
}

export type NotificationWorkflowKey =
  | 'appointments'
  | 'clinical'
  | 'billing'
  | 'announcements';

export interface NotificationChannelConfig {
  inApp: boolean;
  email: boolean;
  sms: boolean;
}

export interface IntegrationConnectorItem {
  id: string;
  name: string;
  detail: string;
  connected: boolean;
}

export interface SettingsAuditEntry {
  id: string;
  summary: string;
  actor: string;
  timestamp: string;
}

export interface MedvexSettingsState {
  general: {
    appName: string;
    orgName: string;
    contact: string;
    address: string;
    timezone: string;
    language: string;
  };
  profile: {
    fullName: string;
    email: string;
    phone: string;
    titleAndDept: string;
  };
  account: {
    verifiedEmail: string;
    activeDevicesCount: number;
  };
  security: {
    mfaEnabled: boolean;
    sessionTimeout: string;
    currentPassword: string;
    newPassword: string;
  };
  notifications: Record<NotificationWorkflowKey, NotificationChannelConfig>;
  appearance: {
    themeMode: string;
    density: string;
  };
  usersConfig: {
    defaultInviteMethod: string;
    requireAdminApproval: boolean;
  };
  integrations: IntegrationConnectorItem[];
  ai: {
    enabled: boolean;
    mandatoryClinicianReview: true;
  };
  backup: {
    lastVerifiedBackup: string;
    retentionPolicy: string;
  };
}

export const SETTINGS_CATEGORIES: SettingsCategoryMeta[] = [
  { id: 'general', navLabel: '01. General Settings', selectLabel: '01. General Settings', adminOnly: false },
  { id: 'profile', navLabel: '02. Profile Settings', selectLabel: '02. Profile Settings', adminOnly: false },
  { id: 'account', navLabel: '03. Account Settings', selectLabel: '03. Account Settings', adminOnly: false },
  { id: 'security', navLabel: '04. Security & Privacy', selectLabel: '04. Security & Privacy', adminOnly: false },
  { id: 'notifications', navLabel: '05. Notification Settings', selectLabel: '05. Notification Settings', adminOnly: false },
  { id: 'appearance', navLabel: '06. Appearance Settings', selectLabel: '06. Appearance Settings', adminOnly: false },
  { id: 'users', navLabel: '07. User & Role Settings', selectLabel: '07. User & Role Settings', adminOnly: true },
  { id: 'integrations', navLabel: '08. Integration Settings', selectLabel: '08. Integration Settings', adminOnly: true },
  { id: 'ai', navLabel: '09. AI Configuration', selectLabel: '09. AI Configuration', adminOnly: true },
  { id: 'audit', navLabel: '10. Audit & Activity', selectLabel: '10. Audit & Activity', adminOnly: true },
  { id: 'backup', navLabel: '11. Backup & Data', selectLabel: '11. Backup & Data Management', adminOnly: true },
];

export const NOTIFICATION_ROWS: { key: NotificationWorkflowKey; label: string }[] = [
  { key: 'appointments', label: 'Appointments & Registrations' },
  { key: 'clinical', label: 'Clinical & Lab Results' },
  { key: 'billing', label: 'Prescriptions & Billing' },
  { key: 'announcements', label: 'System Announcements' },
];

export const INITIAL_SETTINGS_AUDIT_LOGS: SettingsAuditEntry[] = [
  {
    id: 'SET-AUD-1',
    summary: 'Session Timeout Updated (15 min)',
    actor: 'Marcus Sterling',
    timestamp: 'Dec 03, 09:10 AM',
  },
  {
    id: 'SET-AUD-2',
    summary: 'HL7 FHIR Token Rotated',
    actor: 'System Admin',
    timestamp: 'Dec 01, 04:45 PM',
  },
];

export function isAdminSettingsRole(role: MedvexRole): boolean {
  return role === 'System Administrator' || role === 'Hospital Administrator';
}

export function canAccessSettingsCategory(
  role: MedvexRole,
  categoryId: SettingsCategoryId
): boolean {
  const category = SETTINGS_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return false;
  if (!category.adminOnly) return true;
  return isAdminSettingsRole(role);
}

export function createDefaultSettingsState(
  actorName = 'Marcus Sterling',
  role: MedvexRole = 'System Administrator'
): MedvexSettingsState {
  const slug = actorName.toLowerCase().replace(/^dr\.\s+/i, '').replace(/[^a-z0-9]+/g, '.');
  const email = slug ? `${slug}@medvex.org` : 'staff@medvex.org';

  return {
    general: {
      appName: 'MEDVEX HIMS',
      orgName: 'St. Jude Regional Medical Center',
      contact: 'admin@medvex.org · +1 (555) 200-4400',
      address: '420 Medical Center Pkwy, Boston, MA',
      timezone: 'America/New_York (EST, UTC-5)',
      language: 'English (US) · MMM DD, YYYY · 12-hour',
    },
    profile: {
      fullName: actorName,
      email,
      phone: '+1 (555) 234-8910',
      titleAndDept: `${role} · Clinical Operations`,
    },
    account: {
      verifiedEmail: email,
      activeDevicesCount: 2,
    },
    security: {
      mfaEnabled: true,
      sessionTimeout: '15 minutes (HIPAA Recommended)',
      currentPassword: '',
      newPassword: '',
    },
    notifications: {
      appointments: { inApp: true, email: true, sms: false },
      clinical: { inApp: true, email: true, sms: true },
      billing: { inApp: true, email: true, sms: false },
      announcements: { inApp: true, email: true, sms: false },
    },
    appearance: {
      themeMode: 'Light Mode (Default Clinical)',
      density: 'Comfortable (Default)',
    },
    usersConfig: {
      defaultInviteMethod: 'Secure Email Activation Link',
      requireAdminApproval: true,
    },
    integrations: [
      {
        id: 'int-fhir',
        name: 'HL7 FHIR EHR Bridge',
        detail: 'Key: ••••••••••••9F4A',
        connected: true,
      },
      {
        id: 'int-lab',
        name: 'Quest Diagnostics Lab Link',
        detail: 'Key: ••••••••••••3C12',
        connected: true,
      },
      {
        id: 'int-pay',
        name: 'External Payment Gateway',
        detail: 'Sandbox mode disabled',
        connected: false,
      },
    ],
    ai: {
      enabled: true,
      mandatoryClinicianReview: true,
    },
    backup: {
      lastVerifiedBackup: 'Dec 03, 2026 · 02:00 AM (Healthy)',
      retentionPolicy: '7 Years (HIPAA Standard)',
    },
  };
}

export function hasUnsavedSettingsChanges(
  draft: MedvexSettingsState,
  saved: MedvexSettingsState
): boolean {
  return JSON.stringify(draft) !== JSON.stringify(saved);
}

export function validateSettingsSection(
  categoryId: SettingsCategoryId,
  state: MedvexSettingsState
): { valid: boolean; error?: string } {
  if (categoryId === 'general') {
    if (!state.general.appName.trim() || !state.general.orgName.trim()) {
      return {
        valid: false,
        error: 'Application Name and Hospital / Organization Name cannot be empty.',
      };
    }
  }

  if (categoryId === 'profile') {
    if (!state.profile.fullName.trim()) {
      return { valid: false, error: 'Full Name is required.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.profile.email.trim())) {
      return { valid: false, error: 'Please provide a valid organizational email address.' };
    }
  }

  if (categoryId === 'security') {
    const nextPw = state.security.newPassword.trim();
    if (nextPw.length > 0) {
      if (!state.security.currentPassword.trim()) {
        return {
          valid: false,
          error: 'Enter your current password to set a new password.',
        };
      }
      if (nextPw.length < 12) {
        return {
          valid: false,
          error: 'New password must be at least 12 characters long.',
        };
      }
    }
  }

  return { valid: true };
}

export function clearPasswordFields(state: MedvexSettingsState): MedvexSettingsState {
  return {
    ...state,
    security: {
      ...state.security,
      currentPassword: '',
      newPassword: '',
    },
  };
}

export function enforceMandatoryAiReview(state: MedvexSettingsState): MedvexSettingsState {
  return {
    ...state,
    ai: {
      ...state.ai,
      mandatoryClinicianReview: true,
    },
  };
}
