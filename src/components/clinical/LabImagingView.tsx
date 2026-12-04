import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  FlaskConical,
  MessageSquareWarning,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  advanceLabOrderStatus,
  computeLabMetrics,
  createDiagnosticOrder,
  filterLabOrders,
  labOrdersToCsv,
  type LabCategoryTab,
  type LabDiagnosticOrder,
  type LabOrderPriority,
  type LabOrderStatus,
  type LabOrderType,
} from '../../utils/labImaging';

interface LabImagingViewProps {
  orders: LabDiagnosticOrder[];
  patients: DashboardPatient[];
  doctorName: string;
  onUpdateOrders: (
    updater: (prev: LabDiagnosticOrder[]) => LabDiagnosticOrder[],
  ) => void;
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function getOrderStatusBadgeClass(status: LabOrderStatus): string {
  switch (status) {
    case 'Approved':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Awaiting Review':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Processing':
    case 'Sample Collected':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'Ordered':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function getParamFlagBadgeClass(
  flag: LabDiagnosticOrder['parameters'][number]['flag'],
): string {
  switch (flag) {
    case 'Abnormal (High)':
    case 'Abnormal (Low)':
      return 'bg-light-error-container text-light-on-error-container';
    case 'Normal':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Pending':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

export function LabImagingView({
  orders,
  patients,
  doctorName,
  onUpdateOrders,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: LabImagingViewProps) {
  const [activeTab, setActiveTab] = useState<LabCategoryTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.id ?? 'LAB-904',
  );
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Create order modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newPatientId, setNewPatientId] = useState(
    patients[0]?.id ?? '#MV-4821',
  );
  const [newType, setNewType] = useState<LabOrderType>('Laboratory');
  const [newPriority, setNewPriority] = useState<LabOrderPriority>('Routine');
  const [newTestName, setNewTestName] = useState('');
  const [formError, setFormError] = useState('');

  // Approve modal state
  const [approveOpen, setApproveOpen] = useState(false);

  useEffect(() => {
    if (!createOpen && !approveOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCreateOpen(false);
        setApproveOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [createOpen, approveOpen]);

  const metrics = computeLabMetrics(orders);
  const criticalOrder = orders.find(
    (o) => o.hasCriticalAlert && o.status !== 'Approved',
  );

  const filteredOrders = filterLabOrders(orders, {
    tab: activeTab,
    query: searchQuery,
    status: statusFilter,
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pagedOrders = filteredOrders.slice(pageStart, pageStart + pageSize);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ??
    filteredOrders[0] ??
    orders[0];

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setActiveTab('all');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const csv = labOrdersToCsv(filteredOrders);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'medvex-lab-imaging-orders.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback for non-browser test runners
    }
    onNotify(`Exported ${filteredOrders.length} diagnostic order(s) to CSV.`);
  };

  const handleOpenCreateModal = () => {
    setNewPatientId(patients[0]?.id ?? '#MV-4821');
    setNewType('Laboratory');
    setNewPriority('Routine');
    setNewTestName('');
    setFormError('');
    setCreateOpen(true);
  };

  const handleCreateOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    const pt = patients.find((p) => p.id === newPatientId) ?? patients[0];
    const result = createDiagnosticOrder(orders, {
      patientId: pt?.id ?? '#MV-4821',
      patientName: pt?.name ?? 'Hannah Abbott',
      type: newType,
      priority: newPriority,
      testName: newTestName,
      doctor: doctorName,
    });
    if (result.error || !result.order) {
      setFormError(result.error ?? 'Test or Procedure Name is required.');
      return;
    }

    const created = result.order;
    onUpdateOrders((prev) => [created, ...prev]);
    setSelectedOrderId(created.id);
    setActiveTab('all');
    setCurrentPage(1);
    setCreateOpen(false);
    onNotify(`Diagnostic order #${created.id} submitted to ${created.type} queue.`);
  };

  const handleAdvanceStatus = (
    order: LabDiagnosticOrder,
    nextStatus: LabOrderStatus,
    toastMsg: string,
  ) => {
    onUpdateOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? advanceLabOrderStatus(o, nextStatus, doctorName)
          : o,
      ),
    );
    onNotify(toastMsg);
  };

  const handleConfirmApproveReport = () => {
    if (!selectedOrder) return;
    handleAdvanceStatus(
      selectedOrder,
      'Approved',
      `Diagnostic report #${selectedOrder.id} approved and logged.`,
    );
    setApproveOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Breadcrumb */}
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
            <span className="text-light-on-surface">Lab &amp; Imaging</span>
          </nav>

          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface">
            Lab &amp; Imaging
          </h1>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
            Manage diagnostic orders, laboratory tests, and imaging reports.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container shadow-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Create New Order</span>
          </button>
        </div>
      </section>

      {/* Critical-Result Escalation Alert */}
      {criticalOrder && (
        <section
          aria-label="Critical result alert"
          className="rounded-md border border-light-error bg-light-error-container/60 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-light-on-error-container"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="w-5 h-5 text-light-error shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-[13px] leading-[19px]">
              <strong className="font-semibold">Critical Result Notification: </strong>
              {criticalOrder.criticalSummary}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedOrderId(criticalOrder.id);
              setActiveTab('all');
            }}
            className="px-3.5 py-1.5 rounded bg-light-error text-light-on-error text-[12px] font-medium hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Review Report
          </button>
        </section>
      )}

      {/* 6 Diagnostic Statistics Cards */}
      <section
        aria-label="Diagnostic order statistics"
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 items-stretch"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Total Orders
            </span>
            <ClipboardList className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.totalOrders}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Tests
            </span>
            <Clock className="w-4 h-4 text-light-warning shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.pendingTests}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Collected
            </span>
            <FlaskConical className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.collected}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Processing
            </span>
            <RefreshCw className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.processing}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Completed
            </span>
            <CheckCircle2 className="w-4 h-4 text-light-success shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.completed}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Awaiting Review
            </span>
            <MessageSquareWarning className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.awaitingReview}
          </span>
        </article>
      </section>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Diagnostic order categories"
        className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest self-start"
      >
        {(
          [
            { id: 'all', label: 'All Orders' },
            { id: 'Laboratory', label: 'Laboratory' },
            { id: 'Imaging', label: 'Imaging' },
            { id: 'reports', label: 'Results & Reports' },
          ] as { id: LabCategoryTab; label: string }[]
        ).map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentPage(1);
              }}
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

      {/* Main Content Grid: Orders Table (left 7) + Result/Report Review & AI Panel (right 5) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          {/* Search & Filters */}
          <section
            aria-label="Search and filter orders"
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 shadow-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Order ID, patient, test..."
                  aria-label="Search diagnostic orders"
                  className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by order status"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <option value="all">All Statuses</option>
                <option value="Ordered">Ordered</option>
                <option value="Sample Collected">Sample Collected</option>
                <option value="Processing">Processing</option>
                <option value="Awaiting Review">Awaiting Review</option>
                <option value="Approved">Approved</option>
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </section>

          {/* Empty State or Table */}
          {pagedOrders.length === 0 ? (
            <section className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center flex flex-col items-center gap-2.5">
              <FlaskConical
                className="w-8 h-8 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                No diagnostic orders found
              </h2>
              <p className="text-[13px] text-light-on-surface-variant">
                Try clearing your search or status filter to view orders.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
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
                      <th className="py-2.5 px-3 whitespace-nowrap">Order ID</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Patient</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Test / Procedure</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Priority</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[13px]">
                    {pagedOrders.map((order) => {
                      const isActive = selectedOrder?.id === order.id;
                      return (
                        <tr
                          key={order.id}
                          className={`transition-colors ${
                            isActive
                              ? 'bg-light-surface-container-low'
                              : 'hover:bg-light-surface-container-low/60'
                          }`}
                        >
                          <td className="py-3 px-3 font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                            #{order.id}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenPatientProfile(order.patientId)}
                              className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                            >
                              <div className="font-medium text-light-on-surface group-hover:text-light-primary">
                                {order.patientName}
                              </div>
                              <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                                {order.patientId}
                              </div>
                            </button>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-light-on-surface font-medium">
                              {order.testName}
                            </div>
                            <div className="text-[12px] text-light-on-surface-variant">
                              {order.type}
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
                                order.priority === 'Urgent'
                                  ? 'bg-light-error-container text-light-on-error-container'
                                  : 'bg-light-surface-container text-light-on-surface-variant'
                              }`}
                            >
                              {order.priority}
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${getOrderStatusBadgeClass(order.status)}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className={`px-3 py-1.5 rounded border text-[12px] font-medium cursor-pointer ${
                                isActive
                                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low'
                              }`}
                            >
                              {order.status === 'Awaiting Review' ? 'Review' : 'View'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-light-outline-variant text-[12px] text-light-on-surface-variant">
                <span className="tabular-nums">
                  Showing {pageStart + 1}–{Math.min(pageStart + pageSize, filteredOrders.length)} of{' '}
                  {filteredOrders.length} orders
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Selected Result & Report Review + AI Assistant */}
        <div className="xl:col-span-5 flex flex-col gap-4">
          {selectedOrder && (
            <>
              <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
                <div className="flex items-start justify-between gap-2 border-b border-light-outline-variant pb-2.5">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                      {selectedOrder.type === 'Imaging' ? 'Imaging Report' : 'Lab Report'} #
                      {selectedOrder.id} · {selectedOrder.testName}
                    </h2>
                    <p className="text-[12px] text-light-on-surface-variant mt-0.5">
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(selectedOrder.patientId)}
                        className="text-light-primary hover:underline cursor-pointer"
                      >
                        {selectedOrder.patientName} ({selectedOrder.patientId})
                      </button>{' '}
                      · {selectedOrder.specimenOrModality} · {selectedOrder.date}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getOrderStatusBadgeClass(selectedOrder.status)}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>

                {/* Measured Results vs Reference Range */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[11px] font-medium">
                        <th className="py-1.5 pr-2">Parameter</th>
                        <th className="py-1.5 px-2 whitespace-nowrap">Measured</th>
                        <th className="py-1.5 px-2 whitespace-nowrap">Reference Range</th>
                        <th className="py-1.5 pl-2">Flag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {selectedOrder.parameters.map((param) => (
                        <tr key={param.parameter}>
                          <td className="py-2 pr-2 font-medium text-light-on-surface">
                            {param.parameter}
                          </td>
                          <td
                            className={`py-2 px-2 tabular-nums font-medium whitespace-nowrap ${
                              param.flag.startsWith('Abnormal')
                                ? 'text-light-error'
                                : 'text-light-on-surface'
                            }`}
                          >
                            {param.measured}
                          </td>
                          <td className="py-2 px-2 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                            {param.referenceRange}
                          </td>
                          <td className="py-2 pl-2">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getParamFlagBadgeClass(param.flag)}`}
                            >
                              {param.flag}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 rounded bg-light-surface-container-low text-[12px]">
                  <div className="font-medium text-light-on-surface-variant">
                    Laboratory / Radiology Technician Note (Draft Validation)
                  </div>
                  <div className="text-light-on-surface mt-0.5">
                    {selectedOrder.technicianComment}
                  </div>
                </div>

                {/* Contextual Workflow Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                  {selectedOrder.status === 'Ordered' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceStatus(
                          selectedOrder,
                          'Sample Collected',
                          `Order #${selectedOrder.id} marked as Sample Collected.`,
                        )
                      }
                      className="w-full py-2 px-3.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      Log Sample / Study Collected
                    </button>
                  )}

                  {selectedOrder.status === 'Sample Collected' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceStatus(
                          selectedOrder,
                          'Processing',
                          `Order #${selectedOrder.id} moved to Processing queue.`,
                        )
                      }
                      className="w-full py-2 px-3.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      Start Processing
                    </button>
                  )}

                  {selectedOrder.status === 'Processing' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAdvanceStatus(
                          selectedOrder,
                          'Awaiting Review',
                          `Draft results for #${selectedOrder.id} submitted for clinician review.`,
                        )
                      }
                      className="w-full py-2 px-3.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      Submit Results for Clinician Review
                    </button>
                  )}

                  {selectedOrder.status === 'Awaiting Review' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdvanceStatus(
                            selectedOrder,
                            'Processing',
                            `Report #${selectedOrder.id} returned to laboratory for correction.`,
                          )
                        }
                        className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                      >
                        Return for Correction
                      </button>
                      <button
                        type="button"
                        onClick={() => setApproveOpen(true)}
                        className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                      >
                        Approve Report
                      </button>
                    </>
                  )}

                  {selectedOrder.status === 'Approved' && (
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-success">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Report Signed Off &amp; Released to Patient Timeline</span>
                    </div>
                  )}
                </div>

                <div className="text-[12px] text-light-on-surface-variant">
                  {selectedOrder.auditTrail}
                </div>
              </article>

              {/* AI-Assisted Diagnostic Documentation Panel */}
              <aside
                aria-label="AI diagnostic documentation assistant"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                    <h2 className="font-title text-[14px] font-semibold text-light-on-surface">
                      AI Report Assistant
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-light-warning">
                    Draft Summary Only
                  </span>
                </div>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  {selectedOrder.aiDraftSummary}
                </p>
              </aside>
            </>
          )}
        </div>
      </div>

      {/* Create New Diagnostic Order Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-order-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateOrderSubmit}
            className="w-full max-w-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="create-order-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Create New Diagnostic Order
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
              <div className="sm:col-span-2">
                <label
                  htmlFor="ord-patient"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Patient
                </label>
                <select
                  id="ord-patient"
                  value={newPatientId}
                  onChange={(e) => setNewPatientId(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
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
                  htmlFor="ord-type"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Order Type
                </label>
                <select
                  id="ord-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as LabOrderType)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="Laboratory">Laboratory</option>
                  <option value="Imaging">Imaging</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="ord-priority"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Priority
                </label>
                <select
                  id="ord-priority"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as LabOrderPriority)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="Routine">Routine</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="ord-test"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Test or Procedure Name *
                </label>
                <input
                  id="ord-test"
                  type="text"
                  value={newTestName}
                  onChange={(e) => {
                    setNewTestName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="e.g., Repeat Troponin I or Transthoracic Echocardiogram"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium"
              >
                {formError}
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
                Submit Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Approve Report Confirmation Modal */}
      {approveOpen && selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="approve-report-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <h3
              id="approve-report-title"
              className="font-title text-[18px] font-semibold text-light-on-surface"
            >
              Approve Diagnostic Report?
            </h3>
            <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
              Confirm authorized clinical sign-off for{' '}
              <strong className="text-light-on-surface tabular-nums">
                #{selectedOrder.id}
              </strong>{' '}
              ({selectedOrder.patientName}). Approval will be logged in the audit trail.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setApproveOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApproveReport}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
