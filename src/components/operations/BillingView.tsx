import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Landmark,
  PlusCircle,
  Receipt,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  approveInsuranceClaim,
  computeBillingMetrics,
  createInvoice,
  filterInvoices,
  formatCurrency,
  formatWholeCurrency,
  invoicesToCsv,
  nextInvoiceId,
  recordPaymentForInvoice,
  type BillingInvoice,
  type BillingTab,
  type ClaimStatus,
  type InsuranceClaim,
  type InvoiceStatus,
  type PaymentMethod,
  type PaymentTransaction,
} from '../../utils/billingInsurance';

interface BillingViewProps {
  invoices: BillingInvoice[];
  payments: PaymentTransaction[];
  claims: InsuranceClaim[];
  patients: DashboardPatient[];
  onUpdateInvoices: (next: BillingInvoice[]) => void;
  onUpdatePayments: (next: PaymentTransaction[]) => void;
  onUpdateClaims: (next: InsuranceClaim[]) => void;
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function getInvoiceBadgeClass(status: InvoiceStatus): string {
  switch (status) {
    case 'Paid':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Partially Paid':
    case 'Pending':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Overdue':
      return 'bg-light-error-container text-light-on-error-container';
    case 'Draft':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function getClaimBadgeClass(status: ClaimStatus): string {
  switch (status) {
    case 'Approved':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Under Review':
    case 'Submitted':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Denied':
    default:
      return 'bg-light-error-container text-light-on-error-container';
  }
}

const MONTHLY_REVENUE_SERIES = [
  { month: 'Jul', amount: '$112k', heightClass: 'h-14', active: false },
  { month: 'Aug', amount: '$121k', heightClass: 'h-18', active: false },
  { month: 'Sep', amount: '$129k', heightClass: 'h-22', active: false },
  { month: 'Oct', amount: '$141k', heightClass: 'h-26', active: true },
  { month: 'Nov', amount: '$136k', heightClass: 'h-24', active: true },
  { month: 'Dec', amount: '$148.9k', heightClass: 'h-full', active: true },
];

export function BillingView({
  invoices,
  payments,
  claims,
  patients,
  onUpdateInvoices,
  onUpdatePayments,
  onUpdateClaims,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: BillingViewProps) {
  const [activeTab, setActiveTab] = useState<BillingTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Create Invoice modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [ciPatientId, setCiPatientId] = useState('#MV-4821');
  const [ciDepartment, setCiDepartment] = useState('Cardiology · #ENC-905');
  const [ciService, setCiService] = useState(
    'Cardiology Consultation + Troponin I',
  );
  const [ciAmountStr, setCiAmountStr] = useState('1600.00');
  const [ciInsuranceRate, setCiInsuranceRate] = useState<number>(0.8);
  const [ciError, setCiError] = useState('');

  // Record Payment modal state
  const [payOpen, setPayOpen] = useState(false);
  const [rpInvoiceId, setRpInvoiceId] = useState('');
  const [rpAmountStr, setRpAmountStr] = useState('');
  const [rpMethod, setRpMethod] = useState<PaymentMethod>('Card');
  const [rpError, setRpError] = useState('');

  const metrics = computeBillingMetrics(invoices, payments, claims);
  const filteredInvoices = filterInvoices(invoices, {
    query: searchQuery,
    status: statusFilter,
  });
  const unpaidInvoices = invoices.filter((i) => i.balance > 0);

  const previewInvoiceId = nextInvoiceId(invoices);
  const parsedCiAmount = Number.parseFloat(ciAmountStr) || 0;
  const previewCoverage =
    Math.round(parsedCiAmount * ciInsuranceRate * 100) / 100;
  const previewPatientShare = Math.max(0, parsedCiAmount - previewCoverage);

  useEffect(() => {
    if (!createOpen && !payOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCreateOpen(false);
        setPayOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createOpen, payOpen]);

  const handleOpenCreateInvoice = () => {
    setCiPatientId(patients[0]?.id ?? '#MV-4821');
    setCiDepartment('Cardiology · #ENC-905');
    setCiService('Cardiology Consultation + Troponin I');
    setCiAmountStr('1600.00');
    setCiInsuranceRate(0.8);
    setCiError('');
    setCreateOpen(true);
  };

  const handleCreateInvoiceSubmit = (e: FormEvent) => {
    e.preventDefault();
    const patient =
      patients.find((p) => p.id === ciPatientId) ?? patients[0];
    const result = createInvoice(invoices, {
      patientName: patient?.name ?? 'Hannah Abbott',
      patientId: patient?.id ?? '#MV-4821',
      department: ciDepartment,
      serviceDescription: ciService,
      totalAmount: Number.parseFloat(ciAmountStr),
      insuranceRate: ciInsuranceRate,
    });
    if (result.error || !result.invoice) {
      setCiError(result.error ?? 'Unable to generate invoice.');
      return;
    }

    onUpdateInvoices(result.nextInvoices);
    setCreateOpen(false);
    setActiveTab('invoices');
    onNotify(
      `Invoice #${result.invoice.id} generated for ${result.invoice.patientName} (${formatCurrency(result.invoice.totalAmount)}).`,
    );
  };

  const handleOpenRecordPayment = (invoice?: BillingInvoice) => {
    const target = invoice ?? unpaidInvoices[0] ?? invoices[0];
    setRpInvoiceId(target?.id ?? '');
    setRpAmountStr(
      target ? target.balance.toFixed(2) : '0.00',
    );
    setRpMethod('Card');
    setRpError('');
    setPayOpen(true);
  };

  const handleRecordPaymentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = recordPaymentForInvoice(invoices, payments, {
      invoiceId: rpInvoiceId,
      amount: Number.parseFloat(rpAmountStr),
      method: rpMethod,
    });
    if (result.error || !result.transaction) {
      setRpError(result.error ?? 'Unable to record payment.');
      return;
    }

    onUpdateInvoices(result.nextInvoices);
    onUpdatePayments(result.nextPayments);
    setPayOpen(false);
    onNotify(
      `Payment of ${formatCurrency(result.transaction.amount)} recorded via ${rpMethod} (#${result.transaction.id}).`,
    );
  };

  const handleApproveClaim = (claim: InsuranceClaim) => {
    onUpdateClaims(approveInsuranceClaim(claims, claim.id));
    onNotify(
      `Insurance claim ${claim.id} (${claim.provider}) marked Approved.`,
    );
  };

  const handleExportCsv = (filename = 'medvex-billing-invoices.csv') => {
    const csv = invoicesToCsv(filteredInvoices);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback for non-browser runners
    }
    onNotify(
      filename.includes('monthly')
        ? 'Monthly financial and claims report exported to CSV.'
        : `Exported ${filteredInvoices.length} invoice(s) to CSV.`,
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant"
          >
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">Billing &amp; Insurance</span>
          </nav>

          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface">
            Billing &amp; Insurance
          </h1>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
            Manage invoices, payments, insurance claims, and monthly revenue statements.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenRecordPayment()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <CreditCard className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Record Payment</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreateInvoice}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container shadow-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Create Invoice</span>
          </button>
        </div>
      </section>

      {/* 5 Financial Statistics Cards */}
      <section
        aria-label="Financial statistics"
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 items-stretch"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Total Revenue
            </span>
            <Landmark className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {formatWholeCurrency(metrics.totalRevenue)}
            </span>
            <span className="text-[11px] font-medium text-light-success tabular-nums">
              {metrics.revenueGrowthPct}
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Payments
            </span>
            <Clock className="w-4 h-4 text-light-warning shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {formatWholeCurrency(metrics.pendingPaymentsTotal)}
            </span>
            <span className="text-[11px] font-medium text-light-on-surface-variant tabular-nums">
              {metrics.pendingInvoicesCount} inv
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Paid Invoices
            </span>
            <CheckCircle2 className="w-4 h-4 text-light-success shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {metrics.paidInvoicesCount}
            </span>
            <span className="text-[11px] font-medium text-light-on-surface-variant">
              Month
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Outstanding
            </span>
            <Receipt className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {formatWholeCurrency(metrics.outstandingTotal)}
            </span>
            <span className="text-[11px] font-medium text-light-error">
              Unpaid
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Claims
            </span>
            <ShieldCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
              {metrics.pendingClaimsCount}
            </span>
            <span className="text-[11px] font-medium text-light-on-surface-variant tabular-nums">
              ${(metrics.pendingClaimsValue / 1000).toFixed(1)}k
            </span>
          </div>
        </article>
      </section>

      {/* 5 Billing Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Billing and insurance views"
        className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest self-start"
      >
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'invoices', label: 'Invoices' },
            { id: 'payments', label: 'Payments' },
            { id: 'claims', label: 'Insurance Claims' },
            { id: 'reports', label: 'Financial Reports' },
          ] as { id: BillingTab; label: string }[]
        ).map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <section className="xl:col-span-7 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3.5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                Recent Financial Activity
              </h2>
              <span className="text-[12px] font-medium text-light-on-surface-variant">
                Recorded vs Pending
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]">
              <div className="p-3 rounded bg-light-success-container/50 text-light-on-success-container">
                <div className="text-[11px] font-medium">Recorded Payments</div>
                <div className="font-title text-[16px] font-semibold tabular-nums mt-0.5">
                  {formatWholeCurrency(metrics.recordedPaymentsTotal)}
                </div>
              </div>
              <div className="p-3 rounded bg-light-warning-container/60 text-light-on-warning-container">
                <div className="text-[11px] font-medium">
                  Pending Insurance Claims
                </div>
                <div className="font-title text-[16px] font-semibold tabular-nums mt-0.5">
                  {formatWholeCurrency(metrics.pendingClaimsValue)}
                </div>
              </div>
              <div className="p-3 rounded bg-light-error-container/50 text-light-on-error-container">
                <div className="text-[11px] font-medium">
                  Unpaid Patient Balances
                </div>
                <div className="font-title text-[16px] font-semibold tabular-nums mt-0.5">
                  {formatWholeCurrency(metrics.outstandingTotal)}
                </div>
              </div>
            </div>

            <div className="divide-y divide-light-outline-variant text-[13px]">
              {payments.slice(0, 2).map((txn) => (
                <div
                  key={txn.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-medium text-light-on-surface">
                      {txn.id} ·{' '}
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(txn.patientId)}
                        className="hover:text-light-primary cursor-pointer"
                      >
                        {txn.patientName} ({txn.patientId})
                      </button>
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant">
                      {txn.method} · Invoice #{txn.invoiceId}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-medium tabular-nums text-light-success">
                      +{formatCurrency(txn.amount)}
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant">
                      {txn.date}
                    </div>
                  </div>
                </div>
              ))}

              {claims.slice(0, 1).map((clm) => (
                <div
                  key={clm.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-medium text-light-on-surface">
                      {clm.id} ·{' '}
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(clm.patientId)}
                        className="hover:text-light-primary cursor-pointer"
                      >
                        {clm.patientName} ({clm.patientId})
                      </button>
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant">
                      {clm.provider} · Invoice #{clm.invoiceId}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-medium tabular-nums text-light-warning">
                      {formatCurrency(clm.amount)}
                    </div>
                    <div className="text-[12px] text-light-on-surface-variant">
                      {clm.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Monthly Revenue Trend */}
          <section className="xl:col-span-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                Monthly Revenue Trend
              </h2>
              <span className="text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                H2 2026
              </span>
            </div>

            <div
              className="flex items-end gap-2.5 h-36 pt-5 px-2 border-b border-light-outline-variant"
              aria-label="Monthly revenue bar chart"
            >
              {MONTHLY_REVENUE_SERIES.map((bar) => (
                <div
                  key={bar.month}
                  className="flex-1 flex flex-col items-center justify-end h-full gap-1"
                >
                  <span className="text-[10px] font-medium text-light-on-surface-variant tabular-nums">
                    {bar.amount}
                  </span>
                  <div
                    className={`w-full rounded-t ${bar.heightClass} ${
                      bar.active
                        ? 'bg-light-primary'
                        : 'bg-light-secondary-container'
                    }`}
                  />
                </div>
              ))}
            </div>

            <div className="flex justify-between text-[11px] font-medium text-light-on-surface-variant px-2">
              {MONTHLY_REVENUE_SERIES.map((bar) => (
                <span key={bar.month} className="flex-1 text-center">
                  {bar.month}
                </span>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="flex flex-col gap-4">
          <section
            aria-label="Search and filter invoices"
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-wrap items-center gap-2.5 shadow-xs"
          >
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Invoice ID, patient name, ID..."
                aria-label="Search invoices"
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by invoice status"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
              <option value="Draft">Draft</option>
            </select>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportCsv('medvex-invoices.csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </section>

          {filteredInvoices.length === 0 ? (
            <section className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center flex flex-col items-center gap-2.5">
              <Receipt
                className="w-8 h-8 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                No invoices found
              </h2>
              <p className="text-[13px] text-light-on-surface-variant">
                Adjust your search or status filter to view billing records.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 px-3.5 py-1.5 rounded border border-light-outline-variant text-[13px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
              >
                Clear Filters
              </button>
            </section>
          ) : (
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-[12px] font-medium">
                      <th className="py-2.5 px-3 whitespace-nowrap">Invoice ID</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Patient</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Date / Due</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Total</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Paid</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Balance</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[13px]">
                    {filteredInvoices.map((inv) => (
                      <tr
                        key={inv.id}
                        className="hover:bg-light-surface-container-low/60 transition-colors"
                      >
                        <td className="py-3 px-3 font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                          #{inv.id}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onOpenPatientProfile(inv.patientId)}
                            className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                          >
                            <div className="font-medium text-light-on-surface group-hover:text-light-primary">
                              {inv.patientName}
                            </div>
                            <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                              {inv.patientId}
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                          {inv.date} / {inv.dueDate}
                        </td>
                        <td className="py-3 px-3 tabular-nums whitespace-nowrap">
                          {formatCurrency(inv.totalAmount)}
                        </td>
                        <td className="py-3 px-3 tabular-nums text-light-success whitespace-nowrap">
                          {formatCurrency(inv.paidAmount)}
                        </td>
                        <td className="py-3 px-3 tabular-nums font-medium whitespace-nowrap">
                          {formatCurrency(inv.balance)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${getInvoiceBadgeClass(inv.status)}`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          {inv.balance > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleOpenRecordPayment(inv)}
                              className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                            >
                              Pay
                            </button>
                          ) : (
                            <span className="text-[12px] text-light-on-surface-variant">
                              Settled
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 3: PAYMENTS */}
      {activeTab === 'payments' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-[12px] font-medium">
                  <th className="py-2.5 px-3 whitespace-nowrap">Transaction ID</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Invoice ID</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Patient</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Date</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Method</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Amount</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {payments.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-light-surface-container-low/60"
                  >
                    <td className="py-3 px-3 tabular-nums font-medium text-light-on-surface whitespace-nowrap">
                      {txn.id}
                    </td>
                    <td className="py-3 px-3 tabular-nums whitespace-nowrap">
                      #{txn.invoiceId}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(txn.patientId)}
                        className="font-medium text-light-on-surface hover:text-light-primary cursor-pointer"
                      >
                        {txn.patientName}
                      </button>
                    </td>
                    <td className="py-3 px-3 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                      {txn.date}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">{txn.method}</td>
                    <td className="py-3 px-3 tabular-nums font-medium text-light-success whitespace-nowrap">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-block px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium">
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 4: INSURANCE CLAIMS */}
      {activeTab === 'claims' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-[12px] font-medium">
                  <th className="py-2.5 px-3 whitespace-nowrap">Claim ID</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Patient</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Provider &amp; Policy</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Invoice</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Amount</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {claims.map((clm) => (
                  <tr
                    key={clm.id}
                    className="hover:bg-light-surface-container-low/60"
                  >
                    <td className="py-3 px-3 tabular-nums font-medium text-light-on-surface whitespace-nowrap">
                      {clm.id}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(clm.patientId)}
                        className="font-medium text-light-on-surface hover:text-light-primary cursor-pointer"
                      >
                        {clm.patientName}
                      </button>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {clm.provider} · {clm.policyNumber}
                    </td>
                    <td className="py-3 px-3 tabular-nums whitespace-nowrap">
                      #{clm.invoiceId}
                    </td>
                    <td className="py-3 px-3 tabular-nums font-medium whitespace-nowrap">
                      {formatCurrency(clm.amount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${getClaimBadgeClass(clm.status)}`}
                      >
                        {clm.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      {clm.status === 'Under Review' ? (
                        <button
                          type="button"
                          onClick={() => handleApproveClaim(clm)}
                          className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                        >
                          Approve Claim
                        </button>
                      ) : (
                        <span className="text-[12px] text-light-on-surface-variant">
                          Cleared
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 5: FINANCIAL REPORTS */}
      {activeTab === 'reports' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Financial &amp; Claims Reports
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">
              Revenue ({formatWholeCurrency(metrics.totalRevenue)}), collection ledger ({formatWholeCurrency(metrics.recordedPaymentsTotal)}), outstanding balance ({formatWholeCurrency(metrics.outstandingTotal)}), and claims reconciliation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleExportCsv('medvex-monthly-financial-report.csv')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export Monthly Report</span>
          </button>
        </section>
      )}

      {/* Create Invoice Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-inv-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateInvoiceSubmit}
            className="w-full max-w-2xl rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="create-inv-title"
                className="font-title text-[18px] font-semibold text-light-on-surface tabular-nums"
              >
                Create Invoice · #{previewInvoiceId}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setCreateOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div>
                <label
                  htmlFor="ci-patient"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Patient
                </label>
                <select
                  id="ci-patient"
                  value={ciPatientId}
                  onChange={(e) => setCiPatientId(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ci-dept"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Department / Encounter
                </label>
                <input
                  id="ci-dept"
                  type="text"
                  value={ciDepartment}
                  onChange={(e) => setCiDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ci-service"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Clinical Service Line Item *
                </label>
                <input
                  id="ci-service"
                  type="text"
                  value={ciService}
                  onChange={(e) => {
                    setCiService(e.target.value);
                    setCiError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ci-amount"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Total Billed Amount ($) *
                </label>
                <input
                  id="ci-amount"
                  type="number"
                  step="0.01"
                  min="1"
                  value={ciAmountStr}
                  onChange={(e) => {
                    setCiAmountStr(e.target.value);
                    setCiError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ci-coverage"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Insurance Coverage Tier
                </label>
                <select
                  id="ci-coverage"
                  value={String(ciInsuranceRate)}
                  onChange={(e) =>
                    setCiInsuranceRate(Number.parseFloat(e.target.value))
                  }
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  <option value="0.8">80% Covered (Standard PPO)</option>
                  <option value="0.5">50% Covered (Partial Plan)</option>
                  <option value="0">0% Covered (Self-Pay)</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded bg-light-surface-container-low text-[13px] flex flex-col gap-1.5">
              <div className="flex justify-between">
                <span>{ciService || 'Clinical Charge'}</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(parsedCiAmount)}
                </span>
              </div>
              <div className="flex justify-between text-light-on-surface-variant">
                <span>
                  Insurance Coverage ({Math.round(ciInsuranceRate * 100)}%)
                </span>
                <span className="tabular-nums">
                  -{formatCurrency(previewCoverage)}
                </span>
              </div>
              <div className="flex justify-between font-title text-[15px] font-semibold pt-1.5 border-t border-light-outline-variant">
                <span>Patient Responsibility</span>
                <span className="tabular-nums">
                  {formatCurrency(previewPatientShare)}
                </span>
              </div>
            </div>

            {ciError && (
              <div
                role="alert"
                className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium"
              >
                {ciError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Generate Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Record Payment Modal */}
      {payOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rec-pay-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleRecordPaymentSubmit}
            className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="rec-pay-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Record Payment
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setPayOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-[13px]">
              <div>
                <label
                  htmlFor="rp-inv"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Invoice &amp; Patient
                </label>
                <select
                  id="rp-inv"
                  value={rpInvoiceId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setRpInvoiceId(nextId);
                    const inv = invoices.find((i) => i.id === nextId);
                    if (inv) setRpAmountStr(inv.balance.toFixed(2));
                    setRpError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  {unpaidInvoices.length === 0 ? (
                    <option value="">All invoices settled</option>
                  ) : (
                    unpaidInvoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        #{inv.id} · {inv.patientName} ({formatCurrency(inv.balance)} due)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="rp-amount"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Payment Amount ($)
                </label>
                <input
                  id="rp-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={rpAmountStr}
                  onChange={(e) => {
                    setRpAmountStr(e.target.value);
                    setRpError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="rp-method"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Payment Method
                </label>
                <select
                  id="rp-method"
                  value={rpMethod}
                  onChange={(e) => setRpMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  <option value="Card">Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Online Payment">Online Payment</option>
                  <option value="Insurance">Insurance</option>
                </select>
              </div>
            </div>

            {rpError && (
              <div
                role="alert"
                className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium"
              >
                {rpError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setPayOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
