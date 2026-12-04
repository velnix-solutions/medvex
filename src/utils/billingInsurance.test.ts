import assert from 'node:assert/strict';
import test from 'node:test';
import {
  approveInsuranceClaim,
  computeBillingMetrics,
  createInvoice,
  filterInvoices,
  INITIAL_CLAIMS,
  INITIAL_INVOICES,
  INITIAL_PAYMENTS,
  invoicesToCsv,
  nextInvoiceId,
  recordPaymentForInvoice,
} from './billingInsurance';

test('filterInvoices matches query by ID, patient name, PID and filters by status', () => {
  const byQuery = filterInvoices(INITIAL_INVOICES, {
    query: 'Hannah',
    status: 'all',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, 'INV-2026-0914');

  const byStatus = filterInvoices(INITIAL_INVOICES, {
    query: '',
    status: 'Overdue',
  });
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].patientName, 'Sophia Martinez');
});

test('computeBillingMetrics computes exact financial KPI baseline and tracks updates', () => {
  const baseline = computeBillingMetrics(
    INITIAL_INVOICES,
    INITIAL_PAYMENTS,
    INITIAL_CLAIMS,
  );
  assert.equal(baseline.totalRevenue, 148920);
  assert.equal(baseline.pendingPaymentsTotal, 18450);
  assert.equal(baseline.pendingInvoicesCount, 24);
  assert.equal(baseline.paidInvoicesCount, 312);
  assert.equal(baseline.outstandingTotal, 12340);
  assert.equal(baseline.pendingClaimsCount, 19);
  assert.equal(baseline.pendingClaimsValue, 27600);
});

test('createInvoice validates inputs, increments ID to INV-2026-0915 and calculates insurance split', () => {
  assert.equal(nextInvoiceId(INITIAL_INVOICES), 'INV-2026-0915');

  const bad = createInvoice(INITIAL_INVOICES, {
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    department: 'Cardiology',
    serviceDescription: '',
    totalAmount: 1000,
    insuranceRate: 0.8,
  });
  assert.ok(bad.error);

  const created = createInvoice(INITIAL_INVOICES, {
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    department: 'Cardiology · #ENC-905',
    serviceDescription: 'Cardiology Consultation + Troponin I',
    totalAmount: 1600,
    insuranceRate: 0.8,
  });
  assert.equal(created.error, undefined);
  assert.equal(created.invoice?.id, 'INV-2026-0915');
  assert.equal(created.invoice?.insuranceCoverage, 1280);
  assert.equal(created.invoice?.balance, 1600);
});

test('recordPaymentForInvoice updates invoice balance, status, transactions and KPIs', () => {
  const overpay = recordPaymentForInvoice(INITIAL_INVOICES, INITIAL_PAYMENTS, {
    invoiceId: 'INV-2026-0908',
    amount: 500,
    method: 'Card',
  });
  assert.ok(overpay.error);

  const paid = recordPaymentForInvoice(INITIAL_INVOICES, INITIAL_PAYMENTS, {
    invoiceId: 'INV-2026-0908',
    amount: 310,
    method: 'Online Payment',
  });
  assert.equal(paid.error, undefined);
  assert.equal(paid.transaction?.id, 'TXN-8842');
  const inv0908 = paid.nextInvoices.find((i) => i.id === 'INV-2026-0908');
  assert.equal(inv0908?.status, 'Paid');
  assert.equal(inv0908?.balance, 0);

  const nextMetrics = computeBillingMetrics(
    paid.nextInvoices,
    paid.nextPayments,
    INITIAL_CLAIMS,
  );
  assert.equal(nextMetrics.totalRevenue, 149230);
  assert.equal(nextMetrics.paidInvoicesCount, 313);
  assert.equal(nextMetrics.outstandingTotal, 12030);
});

test('approveInsuranceClaim updates claim status and decrements pending claims KPI', () => {
  const updatedClaims = approveInsuranceClaim(INITIAL_CLAIMS, 'CLM-4412');
  assert.equal(
    updatedClaims.find((c) => c.id === 'CLM-4412')?.status,
    'Approved',
  );
  const nextMetrics = computeBillingMetrics(
    INITIAL_INVOICES,
    INITIAL_PAYMENTS,
    updatedClaims,
  );
  assert.equal(nextMetrics.pendingClaimsCount, 18);
  assert.equal(nextMetrics.pendingClaimsValue, 26320);

  const csv = invoicesToCsv(INITIAL_INVOICES);
  assert.ok(csv.includes('INV-2026-0914,Hannah Abbott,#MV-4821'));
});
