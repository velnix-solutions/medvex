import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_OPERATIONAL_ROWS,
  OPERATIONAL_MODULE_META,
  computeOperationalMetrics,
  createOperationalEntry,
  filterOperationalRows,
  operationalRowsToCsv,
  transitionOperationalRow,
} from './operationalModules';

test('filterOperationalRows filters by query and exact status', () => {
  const rows = INITIAL_OPERATIONAL_ROWS['lab-imaging'];
  const byQuery = filterOperationalRows(rows, 'Troponin', 'all');
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, '#LAB-904');

  const byStatus = filterOperationalRows(rows, '', 'Completed');
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].id, '#IMG-412');
});

test('transitionOperationalRow updates status and clears completed action', () => {
  const rows = INITIAL_OPERATIONAL_ROWS['billing'];
  const updated = transitionOperationalRow(rows, '#INV-2049');
  const target = updated.find((r) => r.id === '#INV-2049');
  assert.ok(target);
  assert.equal(target.status, 'Settled');
  assert.equal(target.tone, 'success');
  assert.equal(target.actionLabel, undefined);
});

test('transitionOperationalRow removes Pending role tag when approving staff user', () => {
  const rows = INITIAL_OPERATIONAL_ROWS['user-management'];
  const updated = transitionOperationalRow(rows, 'USR-103');
  const approved = updated.find((r) => r.id === 'USR-103');
  assert.ok(approved);
  assert.equal(approved.cells[1], 'Doctor');
  assert.equal(approved.status, 'Verified');
});

test('computeOperationalMetrics reflects live state transitions', () => {
  const before = computeOperationalMetrics(
    'user-management',
    INITIAL_OPERATIONAL_ROWS['user-management'],
  );
  assert.equal(before[1].value, '2 requests');

  const afterRows = transitionOperationalRow(
    INITIAL_OPERATIONAL_ROWS['user-management'],
    'USR-103',
  );
  const after = computeOperationalMetrics('user-management', afterRows);
  assert.equal(after[1].value, '1 requests');
});

test('createOperationalEntry validates required inputs and creates formatted row', () => {
  const invalid = createOperationalEntry(
    'e-prescriptions',
    INITIAL_OPERATIONAL_ROWS['e-prescriptions'],
    { field1: '', field2: 'Atorvastatin', field3: 'Dr. Elena Vance' },
  );
  assert.ok(invalid.error);
  assert.equal(invalid.row, undefined);

  const valid = createOperationalEntry(
    'e-prescriptions',
    INITIAL_OPERATIONAL_ROWS['e-prescriptions'],
    {
      field1: 'Hannah Abbott',
      field2: 'Atorvastatin 20mg PO',
      field3: 'Dr. Elena Vance',
    },
  );
  assert.equal(valid.error, undefined);
  assert.ok(valid.row);
  assert.equal(valid.row.cells[1], 'Hannah Abbott');
  assert.equal(valid.row.status, 'Verification');
});

test('operationalRowsToCsv produces valid CSV without Action column', () => {
  const meta = OPERATIONAL_MODULE_META['reports'];
  const csv = operationalRowsToCsv(meta.columns, INITIAL_OPERATIONAL_ROWS['reports']);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'Report Name,Scope,Generated,Format,Status');
  assert.equal(lines.length, 4);
});
