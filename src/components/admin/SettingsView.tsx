import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { MedvexRole } from '../../data/dashboardData';
import {
  INITIAL_SETTINGS_AUDIT_LOGS,
  NOTIFICATION_ROWS,
  SETTINGS_CATEGORIES,
  canAccessSettingsCategory,
  clearPasswordFields,
  createDefaultSettingsState,
  enforceMandatoryAiReview,
  hasUnsavedSettingsChanges,
  isAdminSettingsRole,
  validateSettingsSection,
  type MedvexSettingsState,
  type NotificationWorkflowKey,
  type SettingsAuditEntry,
  type SettingsCategoryId,
} from '../../utils/settingsManagement';

interface SettingsViewProps {
  role: MedvexRole;
  actorName: string;
  onGoDashboard: () => void;
  onOpenUserManagement: () => void;
  onOpenIntegrations: () => void;
  onNotify: (msg: string) => void;
}

function formatCurrentTimestamp(): string {
  const now = new Date();
  return `Dec 03, ${now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  role,
  actorName,
  onGoDashboard,
  onOpenUserManagement,
  onOpenIntegrations,
  onNotify,
}) => {
  const [activeCategory, setActiveCategory] = useState<SettingsCategoryId>('general');
  const [savedState, setSavedState] = useState<MedvexSettingsState>(() =>
    createDefaultSettingsState(actorName, role)
  );
  const [draftState, setDraftState] = useState<MedvexSettingsState>(() =>
    createDefaultSettingsState(actorName, role)
  );
  const [auditLogs, setAuditLogs] = useState<SettingsAuditEntry[]>(INITIAL_SETTINGS_AUDIT_LOGS);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [profileEditFocused, setProfileEditFocused] = useState(false);

  const profileNameInputRef = useRef<HTMLInputElement | null>(null);

  // Keep actor defaults aligned when user switches demo role unless profile has custom edits
  useEffect(() => {
    const nextDefaults = createDefaultSettingsState(actorName, role);
    setSavedState((prev) => ({
      ...prev,
      profile: nextDefaults.profile,
      account: {
        ...prev.account,
        verifiedEmail: nextDefaults.account.verifiedEmail,
      },
    }));
    setDraftState((prev) => ({
      ...prev,
      profile: nextDefaults.profile,
      account: {
        ...prev.account,
        verifiedEmail: nextDefaults.account.verifiedEmail,
      },
    }));
    setValidationError(null);
  }, [actorName, role]);

  const isDirty = useMemo(
    () => hasUnsavedSettingsChanges(draftState, savedState),
    [draftState, savedState]
  );

  const isAdmin = isAdminSettingsRole(role);
  const hasCategoryAccess = canAccessSettingsCategory(role, activeCategory);

  const appendAudit = (summary: string) => {
    setAuditLogs((prev) => [
      {
        id: `SET-AUD-${Date.now().toString().slice(-4)}`,
        summary,
        actor: actorName,
        timestamp: formatCurrentTimestamp(),
      },
      ...prev,
    ]);
  };

  const handleSaveCategory = (category: SettingsCategoryId, customFeedback?: string) => {
    const validation = validateSettingsSection(category, draftState);
    if (!validation.valid) {
      setValidationError(validation.error ?? 'Please check the highlighted configuration fields.');
      return;
    }

    setValidationError(null);
    const cleaned = clearPasswordFields(enforceMandatoryAiReview(draftState));
    setDraftState(cleaned);
    setSavedState(cleaned);

    const categoryLabel =
      SETTINGS_CATEGORIES.find((c) => c.id === category)?.selectLabel ?? 'Settings';
    const message =
      customFeedback || 'Settings saved successfully and recorded in audit log.';
    appendAudit(`${categoryLabel} Updated`);
    onNotify(message);
  };

  const handleDiscardChanges = () => {
    setDraftState(savedState);
    setValidationError(null);
  };

  const handleResetGeneral = () => {
    const defaults = createDefaultSettingsState(actorName, role);
    setDraftState((prev) => ({ ...prev, general: defaults.general }));
    setSavedState((prev) => ({ ...prev, general: defaults.general }));
    setValidationError(null);
    appendAudit('General Settings Restored to Default');
    onNotify('Section restored to default configuration.');
  };

  const handleSignOutOtherSessions = () => {
    setDraftState((prev) => ({
      ...prev,
      account: { ...prev.account, activeDevicesCount: 1 },
    }));
    setSavedState((prev) => ({
      ...prev,
      account: { ...prev.account, activeDevicesCount: 1 },
    }));
    appendAudit('Signed Out Other Active Sessions');
    onNotify('All other authorized device sessions have been signed out.');
  };

  const handleToggleConnector = (connectorId: string) => {
    const updatedConnectors = draftState.integrations.map((c) =>
      c.id === connectorId ? { ...c, connected: !c.connected } : c
    );
    const target = updatedConnectors.find((c) => c.id === connectorId);
    setDraftState((prev) => ({ ...prev, integrations: updatedConnectors }));
    setSavedState((prev) => ({ ...prev, integrations: updatedConnectors }));
    if (target) {
      appendAudit(
        `${target.name} ${target.connected ? 'Connected' : 'Disconnected'}`
      );
      onNotify(`${target.name} ${target.connected ? 'connected' : 'disconnected'}.`);
    }
  };

  const handleToggleNotification = (
    rowKey: NotificationWorkflowKey,
    channel: 'inApp' | 'email' | 'sms'
  ) => {
    setDraftState((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [rowKey]: {
          ...prev.notifications[rowKey],
          [channel]: !prev.notifications[rowKey][channel],
        },
      },
    }));
  };

  const handleVerifyBackupNow = () => {
    const stamp = `${formatCurrentTimestamp()} · Verified Healthy`;
    setDraftState((prev) => ({
      ...prev,
      backup: { ...prev.backup, lastVerifiedBackup: stamp },
    }));
    setSavedState((prev) => ({
      ...prev,
      backup: { ...prev.backup, lastVerifiedBackup: stamp },
    }));
    appendAudit('Manual Backup Integrity Check Completed');
    onNotify('Backup integrity verified cleanly with zero errors.');
  };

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
            <span className="text-light-on-surface">Settings</span>
          </nav>
          <h1 className="font-headline text-2xl font-bold text-light-on-surface tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-light-on-surface-variant">
            Manage application preferences and system configurations
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-xs font-medium text-light-on-surface self-start lg:self-auto shrink-0">
          {isAdmin ? (
            <ShieldCheck className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          ) : (
            <Lock className="w-4 h-4 text-light-on-surface-variant shrink-0" aria-hidden="true" />
          )}
          <span>
            {role} · {isAdmin ? 'Full Admin Access' : 'Personal Preferences Only'}
          </span>
        </div>
      </div>

      {/* Unsaved Changes Banner */}
      {isDirty && (
        <div
          role="status"
          className="rounded-lg border border-light-outline-variant bg-light-warning-container text-light-on-warning-container px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>You have unsaved configuration changes.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscardChanges}
              className="px-3 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-xs font-medium hover:bg-light-surface-container-low"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={() => handleSaveCategory(activeCategory)}
              className="px-3 py-1 rounded-md bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
            >
              Save Now
            </button>
          </div>
        </div>
      )}

      {/* Validation Error Banner */}
      {validationError && (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-light-error-container text-light-on-error-container px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-xs font-semibold hover:opacity-75 whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Settings Category Menu */}
      <div className="md:hidden">
        <select
          aria-label="Select settings category"
          value={activeCategory}
          onChange={(e) => {
            setActiveCategory(e.target.value as SettingsCategoryId);
            setValidationError(null);
          }}
          className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          {SETTINGS_CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.selectLabel}
            </option>
          ))}
        </select>
      </div>

      {/* Two-Column Settings Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left-Side Category Navigation */}
        <nav
          aria-label="Settings Categories"
          className="hidden md:flex md:col-span-4 lg:col-span-3 flex-col gap-1 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-2 shadow-sm"
        >
          {SETTINGS_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const lockedForRole = cat.adminOnly && !isAdmin;
            return (
              <button
                key={cat.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setValidationError(null);
                }}
                className={`text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="truncate">{cat.navLabel}</span>
                {lockedForRole && (
                  <Lock
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-light-on-primary/80' : 'text-light-on-surface-variant/70'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Settings Content Area */}
        <div className="md:col-span-8 lg:col-span-9 flex flex-col gap-4">
          {!hasCategoryAccess ? (
            <section
              aria-label="Administrator Authorization Required"
              className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8 text-center flex flex-col items-center gap-2.5 shadow-sm"
            >
              <div className="w-11 h-11 rounded-full bg-light-error-container text-light-on-error-container flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-light-on-surface">
                Administrator Authorization Required
              </h2>
              <p className="text-sm text-light-on-surface-variant max-w-md">
                Your current role does not have permission to view or modify system-wide security,
                integration, AI, or backup configurations.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('profile')}
                className="mt-1 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
              >
                Go to Profile Settings
              </button>
            </section>
          ) : (
            <>
              {/* 01. General Settings */}
              {activeCategory === 'general' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      01. General Settings
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Organization identity, regional formats, and system-wide display defaults
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label
                        htmlFor="gen-app-name"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Application Name
                      </label>
                      <input
                        id="gen-app-name"
                        type="text"
                        value={draftState.general.appName}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, appName: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gen-org-name"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Hospital / Organization Name
                      </label>
                      <input
                        id="gen-org-name"
                        type="text"
                        value={draftState.general.orgName}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, orgName: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gen-contact"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Contact Email &amp; Phone
                      </label>
                      <input
                        id="gen-contact"
                        type="text"
                        value={draftState.general.contact}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, contact: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gen-address"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Facility Address
                      </label>
                      <input
                        id="gen-address"
                        type="text"
                        value={draftState.general.address}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, address: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gen-timezone"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Time Zone
                      </label>
                      <select
                        id="gen-timezone"
                        value={draftState.general.timezone}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, timezone: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>America/New_York (EST, UTC-5)</option>
                        <option>America/Chicago (CST, UTC-6)</option>
                        <option>America/Los_Angeles (PST, UTC-8)</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="gen-lang"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Language &amp; Regional Format
                      </label>
                      <select
                        id="gen-lang"
                        value={draftState.general.language}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            general: { ...prev.general, language: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>English (US) · MMM DD, YYYY · 12-hour</option>
                        <option>English (UK) · DD/MM/YYYY · 24-hour</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={handleResetGeneral}
                      className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                    >
                      Reset to Default
                    </button>
                    <button
                      type="button"
                      onClick={handleDiscardChanges}
                      className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('general')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save Changes
                    </button>
                  </div>
                </section>
              )}

              {/* 02. Profile Settings */}
              {activeCategory === 'profile' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
                    <div>
                      <h2 className="text-base font-semibold text-light-on-surface">
                        02. Profile Settings
                      </h2>
                      <p className="text-xs text-light-on-surface-variant">
                        Manage your personal staff profile and contact information
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileEditFocused(true);
                        profileNameInputRef.current?.focus();
                      }}
                      className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      Edit Profile
                    </button>
                  </div>
                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs ${
                      profileEditFocused ? 'ring-1 ring-light-primary/20 rounded-lg p-2 -m-2' : ''
                    }`}
                  >
                    <div>
                      <label
                        htmlFor="prof-name"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        ref={profileNameInputRef}
                        id="prof-name"
                        type="text"
                        value={draftState.profile.fullName}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, fullName: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prof-email"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="prof-email"
                        type="email"
                        value={draftState.profile.email}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, email: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prof-phone"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Phone Number
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        value={draftState.profile.phone}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, phone: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="prof-title"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Job Title &amp; Department
                      </label>
                      <input
                        id="prof-title"
                        type="text"
                        value={draftState.profile.titleAndDept}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            profile: { ...prev.profile, titleAndDept: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => {
                        handleDiscardChanges();
                        setProfileEditFocused(false);
                      }}
                      className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileEditFocused(false);
                        handleSaveCategory('profile');
                      }}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save Changes
                    </button>
                  </div>
                </section>
              )}

              {/* 03. Account Settings */}
              {activeCategory === 'account' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      03. Account Settings
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Account verification status, active sessions, and preferences
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-light-on-surface-variant">
                          Email Verification
                        </span>
                        <strong className="font-semibold text-light-on-surface truncate block">
                          {draftState.account.verifiedEmail}
                        </strong>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-semibold shrink-0">
                        Verified
                      </span>
                    </div>
                    <div className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-light-on-surface-variant">
                          Active Sessions
                        </span>
                        <strong className="font-semibold text-light-on-surface tabular-nums">
                          {draftState.account.activeDevicesCount} authorized{' '}
                          {draftState.account.activeDevicesCount === 1 ? 'device' : 'devices'}
                        </strong>
                      </div>
                      <button
                        type="button"
                        disabled={draftState.account.activeDevicesCount <= 1}
                        onClick={handleSignOutOtherSessions}
                        className="px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-xs font-medium hover:bg-light-surface-container disabled:opacity-45 whitespace-nowrap"
                      >
                        Sign Out Others
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* 04. Security & Privacy */}
              {activeCategory === 'security' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      04. Security &amp; Privacy
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Multi-factor authentication, session timeout, and password updates
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <label className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2 cursor-pointer">
                      <span className="font-medium text-light-on-surface">
                        Multi-Factor Authentication (MFA)
                      </span>
                      <input
                        type="checkbox"
                        checked={draftState.security.mfaEnabled}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            security: { ...prev.security, mfaEnabled: e.target.checked },
                          }))
                        }
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                    </label>
                    <div>
                      <label
                        htmlFor="sec-timeout"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Session Timeout
                      </label>
                      <select
                        id="sec-timeout"
                        value={draftState.security.sessionTimeout}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            security: { ...prev.security, sessionTimeout: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>15 minutes (HIPAA Recommended)</option>
                        <option>30 minutes</option>
                        <option>60 minutes</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="sec-cur-pw"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Current Password
                      </label>
                      <input
                        id="sec-cur-pw"
                        type="password"
                        value={draftState.security.currentPassword}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            security: { ...prev.security, currentPassword: e.target.value },
                          }))
                        }
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sec-new-pw"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        New Password (min 12 chars)
                      </label>
                      <input
                        id="sec-new-pw"
                        type="password"
                        value={draftState.security.newPassword}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            security: { ...prev.security, newPassword: e.target.value },
                          }))
                        }
                        placeholder="••••••••"
                        className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm focus:bg-light-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={handleDiscardChanges}
                      className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('security')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Update Security Settings
                    </button>
                  </div>
                </section>
              )}

              {/* 05. Notification Settings */}
              {activeCategory === 'notifications' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      05. Notification Settings
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Configure In-app, Email, and SMS alerts across hospital workflows
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-light-outline-variant font-semibold text-light-on-surface-variant">
                          <th className="py-2">Notification Category</th>
                          <th className="py-2 text-center">In-App</th>
                          <th className="py-2 text-center">Email</th>
                          <th className="py-2 text-center">SMS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {NOTIFICATION_ROWS.map((row) => {
                          const config = draftState.notifications[row.key];
                          return (
                            <tr key={row.key}>
                              <td className="py-2.5 font-medium text-light-on-surface">
                                {row.label}
                              </td>
                              <td className="py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${row.label} In-App`}
                                  checked={config.inApp}
                                  onChange={() => handleToggleNotification(row.key, 'inApp')}
                                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                                />
                              </td>
                              <td className="py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${row.label} Email`}
                                  checked={config.email}
                                  onChange={() => handleToggleNotification(row.key, 'email')}
                                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                                />
                              </td>
                              <td className="py-2.5 text-center">
                                <input
                                  type="checkbox"
                                  aria-label={`${row.label} SMS`}
                                  checked={config.sms}
                                  onChange={() => handleToggleNotification(row.key, 'sms')}
                                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('notifications')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save Preferences
                    </button>
                  </div>
                </section>
              )}

              {/* 06. Appearance Settings */}
              {activeCategory === 'appearance' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      06. Appearance Settings
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Theme mode, interface density, and sidebar display preferences
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label
                        htmlFor="app-theme"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Theme Mode
                      </label>
                      <select
                        id="app-theme"
                        value={draftState.appearance.themeMode}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            appearance: { ...prev.appearance, themeMode: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>Light Mode (Default Clinical)</option>
                        <option>Dark Mode</option>
                        <option>System Default</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="app-density"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Interface Density
                      </label>
                      <select
                        id="app-density"
                        value={draftState.appearance.density}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            appearance: { ...prev.appearance, density: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>Comfortable (Default)</option>
                        <option>Compact (High-Density Tables)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('appearance')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save Appearance
                    </button>
                  </div>
                </section>
              )}

              {/* 07. User & Role Settings */}
              {activeCategory === 'users' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      07. User &amp; Role Settings
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Staff onboarding defaults and direct shortcuts to User Management
                    </p>
                  </div>
                  <div className="rounded-lg bg-light-surface-container-low p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-light-on-surface">
                      Manage 184 staff accounts, role assignments, and permission matrices.
                    </span>
                    <button
                      type="button"
                      onClick={onOpenUserManagement}
                      className="px-3.5 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-medium hover:bg-light-primary-container whitespace-nowrap"
                    >
                      Open User Management
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label
                        htmlFor="usr-invite-default"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Default Onboarding Method
                      </label>
                      <select
                        id="usr-invite-default"
                        value={draftState.usersConfig.defaultInviteMethod}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            usersConfig: {
                              ...prev.usersConfig,
                              defaultInviteMethod: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>Secure Email Activation Link</option>
                        <option>Hospital SSO Provisioning</option>
                      </select>
                    </div>
                    <label className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2 cursor-pointer self-end">
                      <span className="font-medium text-light-on-surface">
                        Require Admin Approval on Role Elevation
                      </span>
                      <input
                        type="checkbox"
                        checked={draftState.usersConfig.requireAdminApproval}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            usersConfig: {
                              ...prev.usersConfig,
                              requireAdminApproval: e.target.checked,
                            },
                          }))
                        }
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('users')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save User Policies
                    </button>
                  </div>
                </section>
              )}

              {/* 08. Integration Settings */}
              {activeCategory === 'integrations' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
                    <div>
                      <h2 className="text-base font-semibold text-light-on-surface">
                        08. Integration Settings
                      </h2>
                      <p className="text-xs text-light-on-surface-variant">
                        External EHR, Laboratory, Pharmacy, and Payment connectors (API secrets masked)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenIntegrations}
                      className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap"
                    >
                      Open Integrations
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 text-xs">
                    {draftState.integrations.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg bg-light-surface-container-low p-3 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div>
                          <strong className="font-semibold text-light-on-surface block">
                            {item.name}
                          </strong>
                          <span className="text-light-on-surface-variant">{item.detail}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              item.connected
                                ? 'bg-light-success-container text-light-on-success-container'
                                : 'bg-light-surface-container-high text-light-on-surface-variant'
                            }`}
                          >
                            {item.connected ? 'Connected' : 'Disconnected'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleConnector(item.id)}
                            className="px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-xs font-medium hover:bg-light-surface-container"
                          >
                            {item.connected ? 'Disconnect' : 'Connect'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 09. AI Configuration */}
              {activeCategory === 'ai' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      09. AI Configuration
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Govern AI Assistant availability, audit logging, and mandatory clinician review
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 text-xs">
                    <label className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2 cursor-pointer">
                      <span className="font-medium text-light-on-surface">
                        Enable MEDVEX AI Assistant in Clinical &amp; Analytics Modules
                      </span>
                      <input
                        type="checkbox"
                        checked={draftState.ai.enabled}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            ai: { ...prev.ai, enabled: e.target.checked },
                          }))
                        }
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                    </label>
                    <label className="rounded-lg bg-light-surface-container-low p-3.5 flex items-center justify-between gap-2">
                      <span className="font-medium text-light-on-surface">
                        Require Mandatory Clinician Review &amp; Approval on All AI Drafts
                      </span>
                      <input
                        type="checkbox"
                        checked
                        disabled
                        aria-label="Mandatory Clinician Review Enforced"
                        className="rounded border-light-outline text-light-primary opacity-75 cursor-not-allowed"
                      />
                    </label>
                    <p className="text-light-on-surface-variant">
                      Clinical review enforcement cannot be disabled. All AI interactions are logged.
                    </p>
                  </div>
                  <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('ai')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save AI Policy
                    </button>
                  </div>
                </section>
              )}

              {/* 10. Audit & Activity */}
              {activeCategory === 'audit' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-3 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      10. Audit &amp; Activity
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Recent configuration changes, login history, and security events
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 text-xs">
                    {auditLogs.map((entry) => (
                      <li
                        key={entry.id}
                        className="rounded-lg bg-light-surface-container-low p-3 flex flex-wrap justify-between gap-2"
                      >
                        <span>
                          <strong className="font-semibold text-light-on-surface">
                            {entry.summary}
                          </strong>{' '}
                          · {entry.actor}
                        </span>
                        <span className="tabular-nums text-light-on-surface-variant">
                          {entry.timestamp}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 11. Backup & Data Management */}
              {activeCategory === 'backup' && (
                <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4 shadow-sm">
                  <div className="border-b border-light-outline-variant pb-2.5">
                    <h2 className="text-base font-semibold text-light-on-surface">
                      11. Backup &amp; Data Management
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Automated backup schedule configuration, retention policy, and recovery status
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-light-surface-container-low p-3.5">
                      <span className="block text-light-on-surface-variant">
                        Last Verified Backup
                      </span>
                      <strong className="font-semibold text-light-success tabular-nums">
                        {draftState.backup.lastVerifiedBackup}
                      </strong>
                    </div>
                    <div>
                      <label
                        htmlFor="backup-retention"
                        className="block font-medium text-light-on-surface-variant mb-1"
                      >
                        Clinical Data Retention Policy
                      </label>
                      <select
                        id="backup-retention"
                        value={draftState.backup.retentionPolicy}
                        onChange={(e) =>
                          setDraftState((prev) => ({
                            ...prev,
                            backup: { ...prev.backup, retentionPolicy: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      >
                        <option>7 Years (HIPAA Standard)</option>
                        <option>10 Years</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={handleVerifyBackupNow}
                      className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low"
                    >
                      Verify Backup Now
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveCategory('backup')}
                      className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-xs font-medium hover:bg-light-primary-container"
                    >
                      Save Retention Policy
                    </button>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
