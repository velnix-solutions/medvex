import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_EPRESCRIPTIONS,
  computeEPrescriptionMetrics,
  ePrescriptionsToCsv,
  evaluateAllergyAndInteractions,
  filterEPrescriptions,
  nextPrescriptionId,
  validateEPrescriptionDraft,
} from './ePrescriptions';

test('filterEPrescriptions filters by query, status, and department', () => {
  const all = INITIAL_EPRESCRIPTIONS;
  assert.equal(
    filterEPrescriptions(all, { query: 'lisinopril', status: 'all', department: 'all' }).length,
    1,
  );
  assert.equal(
    filterEPrescriptions(all, { query: '', status: 'Approved', department: 'Cardiology' }).length,
    1,
  );
  assert.equal(
    filterEPrescriptions(all, { query: 'Amara', status: 'Dispensed', department: 'all' })[0].id,
    'RX-2026-0839',
  );
});

test('computeEPrescriptionMetrics updates counts as prescriptions are added and issued', () => {
  const base = computeEPrescriptionMetrics(INITIAL_EPRESCRIPTIONS);
  assert.deepEqual(base, {
    total: 1248,
    pendingReview: 18,
    approvedOrIssued: 942,
    dispensed: 264,
  });

  const updated = INITIAL_EPRESCRIPTIONS.map((rx) =>
    rx.id === 'RX-2026-0842' ? { ...rx, status: 'Issued' as const } : rx,
  );
  const afterIssue = computeEPrescriptionMetrics(updated);
  assert.equal(afterIssue.pendingReview, 17);
  assert.equal(afterIssue.approvedOrIssued, 943);
});

test('evaluateAllergyAndInteractions catches penicillin cross-reactivity and ACE-i potassium checks', () => {
  const conflict = evaluateAllergyAndInteractions(
    'Penicillin (Confirmed — Moderate reaction)',
    [
      {
        id: 'm1',
        name: 'Amoxicillin',
        strengthForm: '500 mg Capsule',
        doseFrequency: '1 cap TID',
        durationQty: '10 days · Qty 30',
        refillsStart: '0 refills',
        route: 'Oral (PO)',
      },
    ],
  );
  assert.equal(conflict.level, 'danger');
  assert.match(conflict.message, /Amoxicillin conflicts with Penicillin allergy/);

  const warning = evaluateAllergyAndInteractions(
    'Penicillin (Confirmed — Moderate reaction)',
    INITIAL_EPRESCRIPTIONS[0].medications,
  );
  assert.equal(warning.level, 'warning');
  assert.match(warning.message, /potassium/i);
});

test('validateEPrescriptionDraft enforces required fields and allergy safety', () => {
  const missingMed = validateEPrescriptionDraft({
    patientName: 'Hannah Abbott',
    date: '2026-12-03',
    recordedAllergy: 'NKDA',
    medications: [
      {
        id: 'm1',
        name: '',
        strengthForm: '',
        doseFrequency: '',
        durationQty: '',
        refillsStart: '',
        route: 'Oral (PO)',
      },
    ],
  });
  assert.match(missingMed ?? '', /requires Name/);

  const valid = validateEPrescriptionDraft({
    patientName: 'Hannah Abbott',
    date: '2026-12-03',
    recordedAllergy: 'Penicillin (Confirmed)',
    medications: INITIAL_EPRESCRIPTIONS[0].medications,
  });
  assert.equal(valid, null);
});

test('nextPrescriptionId increments sequentially and ePrescriptionsToCsv formats valid CSV', () => {
  assert.equal(nextPrescriptionId(INITIAL_EPRESCRIPTIONS), 'RX-2026-0843');
  const csv = ePrescriptionsToCsv([INITIAL_EPRESCRIPTIONS[0]]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /Prescription ID,Patient ID,Patient Name/);
  assert.match(lines[1], /RX-2026-0842,#MV-4821,Hannah Abbott/);
});
