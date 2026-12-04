import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_SETTINGS_AUDIT_LOGS,
  SETTINGS_CATEGORIES,
  canAccessSettingsCategory,
  clearPasswordFields,
  createDefaultSettingsState,
  enforceMandatoryAiReview,
  hasUnsavedSettingsChanges,
  isAdminSettingsRole,
  validateSettingsSection,
} from './settingsManagement.ts';

describe('settingsManagement pure logic', () => {
  it('defines all 11 settings categories and enforces admin RBAC cleanly', () => {
    assert.equal(SETTINGS_CATEGORIES.length, 11);
    assert.equal(INITIAL_SETTINGS_AUDIT_LOGS.length, 2);

    assert.equal(isAdminSettingsRole('System Administrator'), true);
    assert.equal(isAdminSettingsRole('Hospital Administrator'), true);
    assert.equal(isAdminSettingsRole('Doctor'), false);
    assert.equal(isAdminSettingsRole('Patient'), false);

    assert.equal(canAccessSettingsCategory('Doctor', 'general'), true);
    assert.equal(canAccessSettingsCategory('Doctor', 'profile'), true);
    assert.equal(canAccessSettingsCategory('Doctor', 'security'), true);
    assert.equal(canAccessSettingsCategory('Doctor', 'integrations'), false);
    assert.equal(canAccessSettingsCategory('Doctor', 'ai'), false);
    assert.equal(canAccessSettingsCategory('Doctor', 'backup'), false);
    assert.equal(canAccessSettingsCategory('System Administrator', 'backup'), true);
    assert.equal(canAccessSettingsCategory('Hospital Administrator', 'audit'), true);
  });

  it('detects unsaved changes accurately across draft and saved snapshots', () => {
    const saved = createDefaultSettingsState('Marcus Sterling', 'System Administrator');
    const draft = createDefaultSettingsState('Marcus Sterling', 'System Administrator');
    assert.equal(hasUnsavedSettingsChanges(draft, saved), false);

    draft.general.orgName = 'Metro General Hospital';
    assert.equal(hasUnsavedSettingsChanges(draft, saved), true);
  });

  it('validates general, profile, and password security constraints', () => {
    const state = createDefaultSettingsState();

    state.general.orgName = '   ';
    assert.equal(validateSettingsSection('general', state).valid, false);

    const profileCheckState = createDefaultSettingsState();
    profileCheckState.profile.email = 'invalid-email';
    assert.equal(validateSettingsSection('profile', profileCheckState).valid, false);

    const securityShortPw = createDefaultSettingsState();
    securityShortPw.security.currentPassword = 'OldSecurePassword123!';
    securityShortPw.security.newPassword = 'short';
    assert.equal(validateSettingsSection('security', securityShortPw).valid, false);

    securityShortPw.security.newPassword = 'VeryStrongMedicalPassword2026!';
    assert.equal(validateSettingsSection('security', securityShortPw).valid, true);

    const cleared = clearPasswordFields(securityShortPw);
    assert.equal(cleared.security.currentPassword, '');
    assert.equal(cleared.security.newPassword, '');
  });

  it('keeps mandatory clinician AI review permanently enforced and API keys masked', () => {
    const state = createDefaultSettingsState();
    const enforced = enforceMandatoryAiReview(state);
    assert.equal(enforced.ai.mandatoryClinicianReview, true);
    for (const connector of state.integrations) {
      assert.ok(!connector.detail.includes('sk_'));
      assert.ok(!connector.detail.includes('AIza'));
    }
  });
});
