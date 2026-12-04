import assert from 'node:assert/strict';
import test from 'node:test';
import {
  INITIAL_LAB_ORDERS,
  advanceLabOrderStatus,
  computeLabMetrics,
  createDiagnosticOrder,
  filterLabOrders,
  labOrdersToCsv,
} from './labImaging';

test('filterLabOrders filters by tab, search query, and status', () => {
  assert.equal(
    filterLabOrders(INITIAL_LAB_ORDERS, { tab: 'Imaging', query: '', status: 'all' }).length,
    2,
  );
  assert.equal(
    filterLabOrders(INITIAL_LAB_ORDERS, { tab: 'reports', query: '', status: 'all' }).length,
    2,
  );
  assert.equal(
    filterLabOrders(INITIAL_LAB_ORDERS, { tab: 'all', query: 'Troponin', status: 'all' })[0].id,
    'LAB-904',
  );
});

test('computeLabMetrics computes baseline 6 KPIs and reflects status transitions', () => {
  const base = computeLabMetrics(INITIAL_LAB_ORDERS);
  assert.deepEqual(base, {
    totalOrders: 412,
    pendingTests: 29,
    collected: 18,
    processing: 14,
    completed: 336,
    awaitingReview: 15,
  });

  const approved = INITIAL_LAB_ORDERS.map((o) =>
    o.id === 'LAB-904' ? advanceLabOrderStatus(o, 'Approved', 'Dr. Elena Vance') : o,
  );
  const next = computeLabMetrics(approved);
  assert.equal(next.completed, 337);
  assert.equal(next.awaitingReview, 14);
  assert.equal(approved[0].hasCriticalAlert, false);
});

test('createDiagnosticOrder validates input and increments prefix sequence', () => {
  const invalid = createDiagnosticOrder(INITIAL_LAB_ORDERS, {
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    type: 'Laboratory',
    priority: 'Routine',
    testName: '   ',
    doctor: 'Dr. Elena Vance',
  });
  assert.match(invalid.error ?? '', /required/i);

  const created = createDiagnosticOrder(INITIAL_LAB_ORDERS, {
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    type: 'Imaging',
    priority: 'Urgent',
    testName: 'Transthoracic Echocardiogram',
    doctor: 'Dr. Elena Vance',
  });
  assert.equal(created.order?.id, 'IMG-316');
  assert.equal(created.order?.status, 'Ordered');
});

test('labOrdersToCsv outputs valid CSV rows', () => {
  const csv = labOrdersToCsv([INITIAL_LAB_ORDERS[0]]);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /Order ID,Patient ID,Patient Name/);
  assert.match(lines[1], /LAB-904,#MV-4821,Hannah Abbott/);
});
