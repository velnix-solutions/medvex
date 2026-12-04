export type BillingTab =
  | 'overview'
  | 'invoices'
  | 'payments'
  | 'claims'
  | 'reports';

export type InvoiceStatus =
  | 'Paid'
  | 'Partially Paid'
  | 'Pending'
  | 'Overdue'
  | 'Draft';

export type PaymentMethod =
  | 'Card'
  | 'Bank Transfer'
  | 'Cash'
  | 'Online Payment'
  | 'Insurance';

export type ClaimStatus = 'Under Review' | 'Approved' | 'Submitted' | 'Denied';

export interface BillingInvoice {
  id: string;
  patientName: string;
  patientId: string;
  department: string;
  serviceDescription: string;
  date: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  insuranceCoverage: number;
  status: InvoiceStatus;
}

export interface PaymentTransaction {
  id: string;
  invoiceId: string;
  patientName: string;
  patientId: string;
  date: string;
  method: string;
  amount: number;
  status: 'Completed' | 'Pending';
}

export interface InsuranceClaim {
  id: string;
  patientName: string;
  patientId: string;
  provider: string;
  policyNumber: string;
  invoiceId: string;
  amount: number;
  status: ClaimStatus;
}

export interface BillingMetrics {
  totalRevenue: number;
  revenueGrowthPct: string;
  pendingPaymentsTotal: number;
  pendingInvoicesCount: number;
  paidInvoicesCount: number;
  outstandingTotal: number;
  pendingClaimsCount: number;
  pendingClaimsValue: number;
  recordedPaymentsTotal: number;
}

export const INITIAL_INVOICES: BillingInvoice[] = [
  {
    id: 'INV-2026-0914',
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    department: 'Cardiology · #ENC-905',
    serviceDescription: 'Cardiology Consultation + Troponin I',
    date: '2026-12-03',
    dueDate: '2026-12-17',
    totalAmount: 1600,
    paidAmount: 0,
    balance: 1600,
    insuranceCoverage: 1280,
    status: 'Pending',
  },
  {
    id: 'INV-2026-0910',
    patientName: 'Marcus Chen',
    patientId: '#MV-4818',
    department: 'General Medicine',
    serviceDescription: 'Comprehensive Metabolic & Lipid Panel',
    date: '2026-12-03',
    dueDate: '2026-12-17',
    totalAmount: 420,
    paidAmount: 420,
    balance: 0,
    insuranceCoverage: 0,
    status: 'Paid',
  },
  {
    id: 'INV-2026-0908',
    patientName: 'Amara Okafor',
    patientId: '#MV-4817',
    department: 'Internal Medicine',
    serviceDescription: 'Abdominal Ultrasound & Follow-Up Visit',
    date: '2026-12-02',
    dueDate: '2026-12-16',
    totalAmount: 620,
    paidAmount: 310,
    balance: 310,
    insuranceCoverage: 0,
    status: 'Partially Paid',
  },
  {
    id: 'INV-2026-0899',
    patientName: 'Sophia Martinez',
    patientId: '#MV-4816',
    department: 'Neurology',
    serviceDescription: 'Neurology Consult & CBC Workup',
    date: '2026-11-15',
    dueDate: '2026-11-29',
    totalAmount: 285,
    paidAmount: 0,
    balance: 285,
    insuranceCoverage: 0,
    status: 'Overdue',
  },
];

export const INITIAL_PAYMENTS: PaymentTransaction[] = [
  {
    id: 'TXN-8841',
    invoiceId: 'INV-2026-0910',
    patientName: 'Marcus Chen',
    patientId: '#MV-4818',
    date: '2026-12-03',
    method: 'Card (•••• 4219)',
    amount: 420,
    status: 'Completed',
  },
  {
    id: 'TXN-8839',
    invoiceId: 'INV-2026-0908',
    patientName: 'Amara Okafor',
    patientId: '#MV-4817',
    date: '2026-12-02',
    method: 'Bank Transfer',
    amount: 310,
    status: 'Completed',
  },
];

export const INITIAL_CLAIMS: InsuranceClaim[] = [
  {
    id: 'CLM-4412',
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    provider: 'BlueCross Health',
    policyNumber: 'POL-99214',
    invoiceId: 'INV-2026-0914',
    amount: 1280,
    status: 'Under Review',
  },
  {
    id: 'CLM-4409',
    patientName: 'David Lindqvist',
    patientId: '#MV-4815',
    provider: 'Aetna Care',
    policyNumber: 'POL-77102',
    invoiceId: 'INV-2026-0905',
    amount: 2450,
    status: 'Approved',
  },
];

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatWholeCurrency(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function filterInvoices(
  invoices: BillingInvoice[],
  opts: { query: string; status: string },
): BillingInvoice[] {
  const q = opts.query.trim().toLowerCase();
  const st = opts.status;

  return invoices.filter((inv) => {
    const matchesQuery =
      !q ||
      inv.id.toLowerCase().includes(q) ||
      inv.patientName.toLowerCase().includes(q) ||
      inv.patientId.toLowerCase().includes(q) ||
      inv.department.toLowerCase().includes(q);
    const matchesStatus = st === 'all' || inv.status === st;
    return matchesQuery && matchesStatus;
  });
}

export function computeBillingMetrics(
  invoices: BillingInvoice[],
  payments: PaymentTransaction[],
  claims: InsuranceClaim[],
): BillingMetrics {
  // Baseline hospital ledger anchored on seeded state:
  // Revenue $148,920 (+6.4%), Pending Payments $18,450 (24 inv), Paid Invoices 312, Outstanding $12,340, Pending Claims 19 ($27.6k)
  const seedPaid = INITIAL_PAYMENTS.reduce((sum, p) => sum + p.amount, 0);
  const currentPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const paymentDelta = Math.max(0, currentPaid - seedPaid);

  const seedUnpaidBalance = INITIAL_INVOICES.reduce(
    (sum, i) => sum + i.balance,
    0,
  );
  const currentUnpaidBalance = invoices.reduce((sum, i) => sum + i.balance, 0);
  const unpaidDelta = currentUnpaidBalance - seedUnpaidBalance;

  const seedUnpaidCount = INITIAL_INVOICES.filter((i) => i.balance > 0).length;
  const currentUnpaidCount = invoices.filter((i) => i.balance > 0).length;

  const seedPaidCount = INITIAL_INVOICES.filter(
    (i) => i.status === 'Paid',
  ).length;
  const currentPaidCount = invoices.filter((i) => i.status === 'Paid').length;

  const seedPendingClaimsCount = INITIAL_CLAIMS.filter(
    (c) => c.status === 'Under Review' || c.status === 'Submitted',
  ).length;
  const currentPendingClaimsCount = claims.filter(
    (c) => c.status === 'Under Review' || c.status === 'Submitted',
  ).length;

  const seedPendingClaimsAmt = INITIAL_CLAIMS.filter(
    (c) => c.status === 'Under Review' || c.status === 'Submitted',
  ).reduce((sum, c) => sum + c.amount, 0);
  const currentPendingClaimsAmt = claims
    .filter((c) => c.status === 'Under Review' || c.status === 'Submitted')
    .reduce((sum, c) => sum + c.amount, 0);

  return {
    totalRevenue: 148920 + paymentDelta,
    revenueGrowthPct: '+6.4%',
    pendingPaymentsTotal: Math.max(0, 18450 + unpaidDelta),
    pendingInvoicesCount: Math.max(
      0,
      24 + (currentUnpaidCount - seedUnpaidCount),
    ),
    paidInvoicesCount: Math.max(0, 312 + (currentPaidCount - seedPaidCount)),
    outstandingTotal: Math.max(0, 12340 + unpaidDelta),
    pendingClaimsCount: Math.max(
      0,
      19 + (currentPendingClaimsCount - seedPendingClaimsCount),
    ),
    pendingClaimsValue: Math.max(
      0,
      27600 + (currentPendingClaimsAmt - seedPendingClaimsAmt),
    ),
    recordedPaymentsTotal: 130470 + paymentDelta,
  };
}

export function nextInvoiceId(invoices: BillingInvoice[]): string {
  const maxSeq = invoices.reduce((max, inv) => {
    const match = /(\d+)$/.exec(inv.id);
    return match ? Math.max(max, Number.parseInt(match[1], 10)) : max;
  }, 914);
  return `INV-2026-${String(maxSeq + 1).padStart(4, '0')}`;
}

export function createInvoice(
  invoices: BillingInvoice[],
  draft: {
    patientName: string;
    patientId: string;
    department: string;
    serviceDescription: string;
    totalAmount: number;
    insuranceRate: number;
  },
): { error?: string; invoice?: BillingInvoice; nextInvoices: BillingInvoice[] } {
  const cleanName = draft.patientName.trim();
  const cleanService = draft.serviceDescription.trim();
  if (!cleanName) {
    return {
      error: 'Please select or enter a patient.',
      nextInvoices: invoices,
    };
  }
  if (!cleanService) {
    return {
      error: 'Please describe the billed clinical service.',
      nextInvoices: invoices,
    };
  }
  if (!Number.isFinite(draft.totalAmount) || draft.totalAmount <= 0) {
    return {
      error: 'Invoice total amount must be greater than zero.',
      nextInvoices: invoices,
    };
  }

  const coverage = Math.round(draft.totalAmount * draft.insuranceRate * 100) / 100;
  const id = nextInvoiceId(invoices);
  const invoice: BillingInvoice = {
    id,
    patientName: cleanName,
    patientId: draft.patientId.trim() || '#MV-4821',
    department: draft.department.trim() || 'Cardiology · #ENC-905',
    serviceDescription: cleanService,
    date: '2026-12-03',
    dueDate: '2026-12-17',
    totalAmount: draft.totalAmount,
    paidAmount: 0,
    balance: draft.totalAmount,
    insuranceCoverage: coverage,
    status: 'Pending',
  };

  return {
    invoice,
    nextInvoices: [invoice, ...invoices],
  };
}

export function recordPaymentForInvoice(
  invoices: BillingInvoice[],
  payments: PaymentTransaction[],
  opts: {
    invoiceId: string;
    amount: number;
    method: PaymentMethod;
  },
): {
  error?: string;
  transaction?: PaymentTransaction;
  nextInvoices: BillingInvoice[];
  nextPayments: PaymentTransaction[];
} {
  const target = invoices.find((i) => i.id === opts.invoiceId);
  if (!target) {
    return {
      error: 'Selected invoice could not be found.',
      nextInvoices: invoices,
      nextPayments: payments,
    };
  }
  if (!Number.isFinite(opts.amount) || opts.amount <= 0) {
    return {
      error: 'Payment amount must be greater than zero.',
      nextInvoices: invoices,
      nextPayments: payments,
    };
  }
  if (opts.amount > target.balance + 0.001) {
    return {
      error: `Payment cannot exceed remaining invoice balance (${formatCurrency(target.balance)}).`,
      nextInvoices: invoices,
      nextPayments: payments,
    };
  }

  const applied = Math.min(target.balance, Math.round(opts.amount * 100) / 100);
  const newPaid = Math.round((target.paidAmount + applied) * 100) / 100;
  const newBalance = Math.max(
    0,
    Math.round((target.totalAmount - newPaid) * 100) / 100,
  );
  const nextStatus: InvoiceStatus =
    newBalance === 0 ? 'Paid' : 'Partially Paid';

  const nextInvoices = invoices.map((inv) =>
    inv.id === target.id
      ? {
          ...inv,
          paidAmount: newPaid,
          balance: newBalance,
          status: nextStatus,
        }
      : inv,
  );

  const maxTxn = payments.reduce((max, t) => {
    const match = /\d+/.exec(t.id);
    return match ? Math.max(max, Number.parseInt(match[0], 10)) : max;
  }, 8841);

  const transaction: PaymentTransaction = {
    id: `TXN-${maxTxn + 1}`,
    invoiceId: target.id,
    patientName: target.patientName,
    patientId: target.patientId,
    date: '2026-12-03',
    method: opts.method === 'Card' ? 'Card (•••• 4812)' : opts.method,
    amount: applied,
    status: 'Completed',
  };

  return {
    transaction,
    nextInvoices,
    nextPayments: [transaction, ...payments],
  };
}

export function approveInsuranceClaim(
  claims: InsuranceClaim[],
  claimId: string,
): InsuranceClaim[] {
  return claims.map((c) =>
    c.id === claimId && c.status !== 'Approved'
      ? { ...c, status: 'Approved' }
      : c,
  );
}

export function invoicesToCsv(invoices: BillingInvoice[]): string {
  const header = [
    'Invoice ID',
    'Patient',
    'Patient ID',
    'Department',
    'Date',
    'Due Date',
    'Total',
    'Paid',
    'Balance',
    'Status',
  ];
  const escape = (val: string) =>
    /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;

  const lines = invoices.map((i) =>
    [
      i.id,
      i.patientName,
      i.patientId,
      i.department,
      i.date,
      i.dueDate,
      formatCurrency(i.totalAmount),
      formatCurrency(i.paidAmount),
      formatCurrency(i.balance),
      i.status,
    ]
      .map((cell) => escape(String(cell)))
      .join(','),
  );
  return [header.join(','), ...lines].join('\n');
}
