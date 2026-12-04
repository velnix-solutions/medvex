import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PATIENTS, type MedvexRole } from '../data/dashboardData';
import { INITIAL_EPRESCRIPTIONS } from './ePrescriptions';
import { INITIAL_LAB_ORDERS } from './labImaging';
import {
  applyDraftDecision,
  buildPatientContextSummary,
  createNewConversation,
  INITIAL_AI_CONVERSATIONS,
  isRoleAuthorizedForClinicalAi,
  parseAssistantBullets,
} from './aiAssistant';

test('isRoleAuthorizedForClinicalAi permits clinical and admin staff and blocks Patient and Receptionist', () => {
  const allowed: MedvexRole[] = [
    'Doctor',
    'Nurse',
    'Pharmacist',
    'Lab Technician',
    'System Administrator',
    'Hospital Administrator',
  ];
  const blocked: MedvexRole[] = ['Patient', 'Receptionist'];

  for (const role of allowed) {
    assert.equal(isRoleAuthorizedForClinicalAi(role), true, `Expected ${role} to be authorized`);
  }
  for (const role of blocked) {
    assert.equal(isRoleAuthorizedForClinicalAi(role), false, `Expected ${role} to be blocked`);
  }
});

test('buildPatientContextSummary builds Hannah Abbott clinical context and handles none', () => {
  const hannah = buildPatientContextSummary(
    '#MV-4821',
    INITIAL_PATIENTS,
    INITIAL_LAB_ORDERS,
    INITIAL_EPRESCRIPTIONS,
  );
  assert.ok(hannah);
  assert.equal(hannah.name, 'Hannah Abbott');
  assert.match(hannah.allergies, /Latex \(Unverified\)/);
  assert.match(hannah.recentRecordsSummary, /#LAB-904/);

  const marcus = buildPatientContextSummary(
    '#MV-4818',
    INITIAL_PATIENTS,
    INITIAL_LAB_ORDERS,
    INITIAL_EPRESCRIPTIONS,
  );
  assert.ok(marcus);
  assert.equal(marcus.name, 'Marcus Chen');
  assert.ok(marcus.sourcesUsed.length >= 1);

  const none = buildPatientContextSummary(
    'none',
    INITIAL_PATIENTS,
    INITIAL_LAB_ORDERS,
    INITIAL_EPRESCRIPTIONS,
  );
  assert.equal(none, null);
});

test('applyDraftDecision updates status and audit text deterministically', () => {
  const initialDraft = INITIAL_AI_CONVERSATIONS[0].draft;

  const approved = applyDraftDecision(initialDraft, 'approve', 'Dr. Elena Vance', '10:15 AM');
  assert.equal(approved.status, 'approved');
  assert.equal(approved.auditText, 'Audit: Approved by Dr. Elena Vance at 10:15 AM.');

  const rejected = applyDraftDecision(approved, 'reject', 'Dr. Elena Vance', '10:16 AM');
  assert.equal(rejected.status, 'rejected');
  assert.equal(rejected.auditText, 'Audit: Rejected by Dr. Elena Vance at 10:16 AM.');

  const saved = applyDraftDecision(rejected, 'save', 'Dr. Elena Vance', '10:17 AM');
  assert.equal(saved.status, 'saved');
  assert.match(saved.auditText, /Draft saved locally/);
});

test('createNewConversation initializes empty thread bound to selected patient context', () => {
  const hannah = buildPatientContextSummary(
    '#MV-4821',
    INITIAL_PATIENTS,
    INITIAL_LAB_ORDERS,
    INITIAL_EPRESCRIPTIONS,
  );
  const thread = createNewConversation(hannah, 'Dr. Elena Vance', 1, '11:00 AM');
  assert.equal(thread.patientId, '#MV-4821');
  assert.equal(thread.messages.length, 0);
  assert.equal(thread.draft.status, 'pending');
  assert.match(thread.draft.auditText, /11:00 AM/);
});

test('parseAssistantBullets extracts structured headings and bullet points cleanly', () => {
  const parsed = parseAssistantBullets(
    'Summary from Authorized Records:\n- History: Hypertension on Lisinopril 10 mg.\n- Labs: Troponin I 0.08 ng/mL.',
  );
  assert.equal(parsed.heading, 'Summary from Authorized Records');
  assert.equal(parsed.bullets.length, 2);
  assert.match(parsed.bullets[0], /Lisinopril 10 mg/);
});
