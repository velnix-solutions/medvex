import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Pill,
  Plus,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  PHARMACY_OPTIONS,
  computeEPrescriptionMetrics,
  ePrescriptionsToCsv,
  evaluateAllergyAndInteractions,
  filterEPrescriptions,
  getPatientRxContext,
  nextPrescriptionId,
  validateEPrescriptionDraft,
  type EPrescriptionRecord,
  type EPrescriptionStatus,
  type FulfillmentPreference,
  type MedicationLineItem,
} from '../../utils/ePrescriptions';

interface EPrescriptionsViewProps {
  prescriptions: EPrescriptionRecord[];
  patients: DashboardPatient[];
  doctorName: string;
  onUpdatePrescriptions: (
    updater: (prev: EPrescriptionRecord[]) => EPrescriptionRecord[],
  ) => void;
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

type WorkspaceMode = 'list' | 'editor';

function getRxStatusBadgeClass(status: EPrescriptionStatus): string {
  switch (status) {
    case 'Dispensed':
    case 'Approved':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Pending Review':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Issued':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'Cancelled':
      return 'bg-light-error-container text-light-on-error-container';
    case 'Draft':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function createBlankMedication(): MedicationLineItem {
  return {
    id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    strengthForm: '',
    doseFrequency: '',
    durationQty: '',
    refillsStart: '1 refill · Dec 03, 2026',
    route: 'Oral (PO)',
  };
}

export function EPrescriptionsView({
  prescriptions,
  patients,
  doctorName,
  onUpdatePrescriptions,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: EPrescriptionsViewProps) {
  const [mode, setMode] = useState<WorkspaceMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(
    patients[0]?.id ?? '#MV-4821',
  );
  const [rxId, setRxId] = useState('RX-2026-0843');
  const [rxDate, setRxDate] = useState('2026-12-03');
  const [rxClinician, setRxClinician] = useState(doctorName);
  const [rxDepartment, setRxDepartment] = useState('Cardiology');
  const [rxStatus, setRxStatus] = useState<EPrescriptionStatus>('Draft');
  const [medications, setMedications] = useState<MedicationLineItem[]>([
    {
      id: 'med-new-1',
      name: 'Lisinopril',
      strengthForm: '10 mg · Oral Tablet',
      doseFrequency: '1 tablet once daily',
      durationQty: '30 days · Qty: 30',
      refillsStart: '2 refills · Dec 03, 2026',
      route: 'Oral (PO)',
    },
  ]);
  const [instructions, setInstructions] = useState(
    'Take in the morning with water. Monitor blood pressure daily and report dizziness.',
  );
  const [pharmacyShortName, setPharmacyShortName] = useState('MEDVEX Central');
  const [fulfillmentPreference, setFulfillmentPreference] =
    useState<FulfillmentPreference>('Clinic Pickup');
  const [formError, setFormError] = useState('');
  const [approveModalOpen, setApproveModalOpen] = useState(false);

  useEffect(() => {
    if (!approveModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setApproveModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [approveModalOpen]);

  const metrics = computeEPrescriptionMetrics(prescriptions);

  const filteredRows = filterEPrescriptions(prescriptions, {
    query: searchQuery,
    status: statusFilter,
    department: deptFilter,
  });

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * rowsPerPage;
  const pagedRows = filteredRows.slice(pageStart, pageStart + rowsPerPage);

  const allPagedSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.includes(r.id));

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const patientContext = selectedPatient
    ? getPatientRxContext(selectedPatient)
    : {
        patientId: '#MV-4821',
        patientName: 'Hannah Abbott',
        patientDobAge: 'Apr 18, 1992 (34 yrs)',
        recordedAllergy: 'Penicillin (Confirmed — Moderate reaction)',
        clinicalHistory: 'Intermittent Hypertension',
        priorRegimenNote:
          'Confirmed Penicillin allergy on file. Verify dosing prior to issuing.',
      };

  const safetyCheck = evaluateAllergyAndInteractions(
    patientContext.recordedAllergy,
    medications,
  );

  const selectedPharmacyObj =
    PHARMACY_OPTIONS.find((p) => p.shortName === pharmacyShortName) ??
    PHARMACY_OPTIONS[0];

  const openCreateEditor = () => {
    const defaultPatient = patients[0];
    setEditingId(null);
    setSelectedPatientId(defaultPatient?.id ?? '#MV-4821');
    setRxId(nextPrescriptionId(prescriptions));
    setRxDate('2026-12-03');
    setRxClinician(doctorName);
    setRxDepartment(defaultPatient?.department || 'Cardiology');
    setRxStatus('Draft');
    setMedications([createBlankMedication()]);
    setInstructions(
      'Take as directed with water. Contact clinic if adverse effects occur.',
    );
    setPharmacyShortName('MEDVEX Central');
    setFulfillmentPreference('Clinic Pickup');
    setFormError('');
    setMode('editor');
  };

  const openReviewEditor = (record: EPrescriptionRecord) => {
    setEditingId(record.id);
    setSelectedPatientId(record.patientId);
    setRxId(record.id);
    setRxDate(record.date);
    setRxClinician(record.clinician);
    setRxDepartment(record.department);
    setRxStatus(record.status);
    setMedications(record.medications.map((m) => ({ ...m })));
    setInstructions(record.instructions);
    setPharmacyShortName(record.pharmacy);
    setFulfillmentPreference(record.fulfillmentPreference);
    setFormError('');
    setMode('editor');
  };

  const handleToggleSelectAll = () => {
    if (allPagedSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !pagedRows.some((r) => r.id === id)),
      );
    } else {
      setSelectedIds((prev) => [
        ...new Set([...prev, ...pagedRows.map((r) => r.id)]),
      ]);
    }
  };

  const handleToggleRowSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleApproveSelected = () => {
    if (selectedIds.length === 0) return;
    onUpdatePrescriptions((prev) =>
      prev.map((row) =>
        selectedIds.includes(row.id) &&
        (row.status === 'Pending Review' || row.status === 'Draft')
          ? { ...row, status: 'Approved' }
          : row,
      ),
    );
    onNotify(`Approved ${selectedIds.length} selected prescription(s).`);
    setSelectedIds([]);
  };

  const handleExportCsv = (rowsToExport: EPrescriptionRecord[]) => {
    const csv = ePrescriptionsToCsv(rowsToExport);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'medvex-e-prescriptions.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback for non-browser environments
    }
    onNotify(`Exported ${rowsToExport.length} e-prescription record(s) to CSV.`);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setDeptFilter('all');
    setCurrentPage(1);
  };

  const handleAddMedication = () => {
    setMedications((prev) => [...prev, createBlankMedication()]);
  };

  const handleRemoveMedication = (medId: string) => {
    setMedications((prev) =>
      prev.length > 1 ? prev.filter((m) => m.id !== medId) : prev,
    );
  };

  const handleUpdateMedication = (
    medId: string,
    field: keyof MedicationLineItem,
    value: string,
  ) => {
    setFormError('');
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, [field]: value } : m)),
    );
  };

  const buildRecordFromEditor = (
    targetStatus: EPrescriptionStatus,
  ): EPrescriptionRecord => ({
    id: rxId,
    patientId: patientContext.patientId,
    patientName: patientContext.patientName,
    patientDobAge: patientContext.patientDobAge,
    recordedAllergy: patientContext.recordedAllergy,
    clinicalHistory: patientContext.clinicalHistory,
    clinician: rxClinician,
    department: rxDepartment,
    date: rxDate,
    pharmacy: pharmacyShortName,
    fulfillmentPreference,
    instructions: instructions.trim() || 'Follow standard outpatient dosing instructions.',
    status: targetStatus,
    medications: medications.map((m) => ({
      ...m,
      name: m.name.trim(),
      strengthForm: m.strengthForm.trim() || 'Standard Strength',
      doseFrequency: m.doseFrequency.trim(),
      durationQty: m.durationQty.trim(),
      refillsStart: m.refillsStart.trim() || '0 refills',
      route: m.route.trim() || 'Oral (PO)',
    })),
  });

  const handleSaveDraft = () => {
    const validationErr = validateEPrescriptionDraft({
      patientName: patientContext.patientName,
      date: rxDate,
      medications,
      recordedAllergy: patientContext.recordedAllergy,
    });
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    const record = buildRecordFromEditor('Draft');
    onUpdatePrescriptions((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists
        ? prev.map((r) => (r.id === record.id ? record : r))
        : [record, ...prev];
    });
    setRxStatus('Draft');
    setEditingId(record.id);
    onNotify(`Prescription ${record.id} saved as draft.`);
  };

  const handleRequestApproval = () => {
    const validationErr = validateEPrescriptionDraft({
      patientName: patientContext.patientName,
      date: rxDate,
      medications,
      recordedAllergy: patientContext.recordedAllergy,
    });
    if (validationErr) {
      setFormError(validationErr);
      return;
    }
    setFormError('');
    setApproveModalOpen(true);
  };

  const handleConfirmApproval = () => {
    const record = buildRecordFromEditor('Issued');
    onUpdatePrescriptions((prev) => {
      const exists = prev.some((r) => r.id === record.id);
      return exists
        ? prev.map((r) => (r.id === record.id ? record : r))
        : [record, ...prev];
    });
    setRxStatus('Issued');
    setEditingId(record.id);
    setApproveModalOpen(false);
    setMode('list');
    onNotify(`Prescription ${record.id} approved and issued to ${record.pharmacy}.`);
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
            <span className="text-light-on-surface">E-Prescriptions</span>
          </nav>

          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface">
            E-Prescription Management
          </h1>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
            Create, screen for allergies, and issue electronic prescriptions.
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <div
            className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5 shrink-0"
            role="tablist"
            aria-label="E-Prescription workspace view"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'list'}
              onClick={() => setMode('list')}
              className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'list'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Prescription List
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'editor'}
              onClick={() => {
                if (!editingId) {
                  openCreateEditor();
                } else {
                  setMode('editor');
                }
              }}
              className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'editor'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {editingId ? `Review ${rxId}` : 'Create Prescription'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleExportCsv(filteredRows)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={openCreateEditor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container shadow-xs whitespace-nowrap cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Create Prescription</span>
          </button>
        </div>
      </section>

      {/* 4 Summary KPI Cards */}
      <section
        aria-label="Prescription statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Total Prescriptions
            </span>
            <span className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
            {metrics.total.toLocaleString()}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Review
            </span>
            <span className="w-8 h-8 rounded bg-light-warning-container text-light-on-warning-container flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
            {metrics.pendingReview.toLocaleString()}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Approved Prescriptions
            </span>
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
            {metrics.approvedOrIssued.toLocaleString()}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Dispensed Prescriptions
            </span>
            <span className="w-8 h-8 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
            {metrics.dispensed.toLocaleString()}
          </span>
        </article>
      </section>

      {mode === 'list' ? (
        <div className="flex flex-col gap-4">
          {/* Search & Filters */}
          <section
            aria-label="Search and filter prescriptions"
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div>
                <label
                  htmlFor="rx-search"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Search
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="rx-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="RX ID, patient, clinician, drug..."
                    className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="rx-status-filter"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Status
                </label>
                <select
                  id="rx-status-filter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="all">All Statuses</option>
                  <option value="Draft">Draft</option>
                  <option value="Pending Review">Pending Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Issued">Issued</option>
                  <option value="Dispensed">Dispensed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="rx-dept-filter"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Department
                </label>
                <select
                  id="rx-dept-filter"
                  value={deptFilter}
                  onChange={(e) => {
                    setDeptFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="all">All Departments</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Pediatrics">Pediatrics</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              </div>
            </div>

            {selectedIds.length > 0 && (
              <div className="mt-3 pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface tabular-nums">
                  {selectedIds.length} prescription(s) selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleApproveSelected}
                    className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                  >
                    Approve Selected
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleExportCsv(
                        prescriptions.filter((r) => selectedIds.includes(r.id)),
                      )
                    }
                    className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                  >
                    Export Selected
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Empty State or Table */}
          {pagedRows.length === 0 ? (
            <section className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center flex flex-col items-center gap-2.5">
              <Pill className="w-8 h-8 text-light-on-surface-variant" aria-hidden="true" />
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                No prescriptions found
              </h2>
              <p className="text-[13px] text-light-on-surface-variant max-w-md">
                No electronic prescriptions match your search or department filters.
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
                      <th className="py-3 px-3 w-10">
                        <input
                          type="checkbox"
                          checked={allPagedSelected}
                          onChange={handleToggleSelectAll}
                          aria-label="Select all prescriptions"
                          className="rounded border-light-outline-variant text-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                        />
                      </th>
                      <th className="py-3 px-3 whitespace-nowrap">Prescription ID</th>
                      <th className="py-3 px-3 whitespace-nowrap">Patient</th>
                      <th className="py-3 px-3 whitespace-nowrap">Clinician</th>
                      <th className="py-3 px-3 whitespace-nowrap">Date</th>
                      <th className="py-3 px-3 whitespace-nowrap">Medication Items</th>
                      <th className="py-3 px-3 whitespace-nowrap">Pharmacy</th>
                      <th className="py-3 px-3 whitespace-nowrap">Status</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[13px]">
                    {pagedRows.map((row) => {
                      const leadMed = row.medications[0]?.name || 'Medication';
                      return (
                        <tr
                          key={row.id}
                          className="hover:bg-light-surface-container-low/70 transition-colors"
                        >
                          <td className="py-3 px-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(row.id)}
                              onChange={() => handleToggleRowSelect(row.id)}
                              aria-label={`Select ${row.id}`}
                              className="rounded border-light-outline-variant text-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                            />
                          </td>
                          <td className="py-3 px-3 font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                            {row.id}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenPatientProfile(row.patientId)}
                              className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                            >
                              <div className="font-medium text-light-on-surface group-hover:text-light-primary">
                                {row.patientName}
                              </div>
                              <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                                {row.patientId}
                              </div>
                            </button>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="text-light-on-surface">{row.clinician}</div>
                            <div className="text-[12px] text-light-on-surface-variant">
                              {row.department}
                            </div>
                          </td>
                          <td className="py-3 px-3 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                            {row.date}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="font-medium text-light-on-surface tabular-nums">
                              {row.medications.length}{' '}
                              {row.medications.length === 1 ? 'item' : 'items'}
                            </span>
                            <span className="block text-[12px] text-light-on-surface-variant">
                              {leadMed}
                              {row.medications.length > 1
                                ? ` +${row.medications.length - 1} more`
                                : ''}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-light-on-surface-variant whitespace-nowrap">
                            {row.pharmacy}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${getRxStatusBadgeClass(row.status)}`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openReviewEditor(row)}
                              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                            >
                              {row.status === 'Pending Review' || row.status === 'Draft'
                                ? 'Review'
                                : 'Open'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-light-outline-variant bg-light-surface-container-lowest text-[12px] text-light-on-surface-variant">
                <div className="flex items-center gap-2">
                  <span>Rows per page:</span>
                  <select
                    aria-label="Rows per page"
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                  </select>
                  <span className="tabular-nums">
                    Showing {pageStart + 1}–{Math.min(pageStart + rowsPerPage, filteredRows.length)} of{' '}
                    {filteredRows.length}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="px-2 font-medium text-light-on-surface tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      ) : (
        /* VIEW 2: STRUCTURED PRESCRIPTION FORM + REVIEW & APPROVAL + AI SUPPORT */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Left / Center: Sections A–E */}
          <div className="xl:col-span-8 flex flex-col gap-4">
            {/* A. Patient Information */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                  A. Patient Information
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenPatientProfile(patientContext.patientId)}
                  className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                >
                  Open Patient Profile ({patientContext.patientId})
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px]">
                <div>
                  <label
                    htmlFor="cr-patient-select"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Select Patient
                  </label>
                  <select
                    id="cr-patient-select"
                    value={patientContext.patientId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedPatientId(nextId);
                      const pt = patients.find((p) => p.id === nextId);
                      if (pt?.department) setRxDepartment(pt.department);
                      setFormError('');
                    }}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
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
                    htmlFor="cr-pt-id"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Patient ID
                  </label>
                  <input
                    id="cr-pt-id"
                    type="text"
                    readOnly
                    value={patientContext.patientId}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface tabular-nums focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cr-pt-dob"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="cr-pt-dob"
                    type="text"
                    readOnly
                    value={patientContext.patientDobAge}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none"
                  />
                </div>
              </div>

              <div
                className={`p-2.5 rounded flex items-center gap-2 text-[13px] ${
                  patientContext.recordedAllergy.includes('NKDA')
                    ? 'bg-light-surface-container-low text-light-on-surface-variant'
                    : 'bg-light-error-container/70 text-light-on-error-container'
                }`}
              >
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 ${
                    patientContext.recordedAllergy.includes('NKDA')
                      ? 'text-light-on-surface-variant'
                      : 'text-light-error'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  <strong>Recorded Allergy:</strong> {patientContext.recordedAllergy} ·{' '}
                  History: {patientContext.clinicalHistory}
                </span>
              </div>
            </article>

            {/* B. Prescription Information */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface border-b border-light-outline-variant pb-2">
                B. Prescription Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
                <div>
                  <label
                    htmlFor="cr-rx-id"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Prescription ID
                  </label>
                  <input
                    id="cr-rx-id"
                    type="text"
                    readOnly
                    value={rxId}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low tabular-nums focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cr-rx-date"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Prescription Date
                  </label>
                  <input
                    id="cr-rx-date"
                    type="date"
                    value={rxDate}
                    onChange={(e) => setRxDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cr-rx-clinician"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Prescribing Clinician
                  </label>
                  <input
                    id="cr-rx-clinician"
                    type="text"
                    value={rxClinician}
                    onChange={(e) => setRxClinician(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cr-rx-dept"
                    className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="cr-rx-dept"
                    value={rxDepartment}
                    onChange={(e) => setRxDepartment(e.target.value)}
                    className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Internal Medicine">Internal Medicine</option>
                  </select>
                </div>
              </div>
            </article>

            {/* C. Medication Details */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                  C. Medication Details
                </h2>
                <button
                  type="button"
                  onClick={handleAddMedication}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary text-[12px] font-medium hover:bg-light-surface-container cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Add Medication</span>
                </button>
              </div>

              {/* Clinical Allergy & Interaction Screening Banner */}
              <div
                role="status"
                className={`p-3 rounded border flex items-start gap-2.5 text-[13px] ${
                  safetyCheck.level === 'danger'
                    ? 'border-light-error bg-light-error-container text-light-on-error-container'
                    : safetyCheck.level === 'warning'
                      ? 'border-light-warning bg-light-warning-container/60 text-light-on-warning-container'
                      : 'border-light-success/40 bg-light-success-container/50 text-light-on-success-container'
                }`}
              >
                {safetyCheck.level === 'danger' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-light-error" aria-hidden="true" />
                ) : safetyCheck.level === 'warning' ? (
                  <Pill className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-light-success" aria-hidden="true" />
                )}
                <span>
                  <strong>{safetyCheck.title}:</strong> {safetyCheck.message}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {medications.map((med, idx) => (
                  <div
                    key={med.id}
                    className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[13px]"
                  >
                    <div>
                      <label
                        htmlFor={`med-name-${med.id}`}
                        className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                      >
                        Medication Name #{idx + 1}
                      </label>
                      <input
                        id={`med-name-${med.id}`}
                        type="text"
                        value={med.name}
                        onChange={(e) =>
                          handleUpdateMedication(med.id, 'name', e.target.value)
                        }
                        placeholder="e.g., Lisinopril"
                        className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`med-strength-${med.id}`}
                        className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                      >
                        Strength &amp; Form
                      </label>
                      <input
                        id={`med-strength-${med.id}`}
                        type="text"
                        value={med.strengthForm}
                        onChange={(e) =>
                          handleUpdateMedication(med.id, 'strengthForm', e.target.value)
                        }
                        placeholder="e.g., 10 mg · Oral Tablet"
                        className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`med-dose-${med.id}`}
                        className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                      >
                        Dose &amp; Frequency
                      </label>
                      <input
                        id={`med-dose-${med.id}`}
                        type="text"
                        value={med.doseFrequency}
                        onChange={(e) =>
                          handleUpdateMedication(med.id, 'doseFrequency', e.target.value)
                        }
                        placeholder="e.g., 1 tablet once daily"
                        className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`med-duration-${med.id}`}
                        className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                      >
                        Duration &amp; Qty
                      </label>
                      <input
                        id={`med-duration-${med.id}`}
                        type="text"
                        value={med.durationQty}
                        onChange={(e) =>
                          handleUpdateMedication(med.id, 'durationQty', e.target.value)
                        }
                        placeholder="e.g., 30 days · Qty: 30"
                        className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`med-refills-${med.id}`}
                        className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                      >
                        Refills &amp; Start Date
                      </label>
                      <input
                        id={`med-refills-${med.id}`}
                        type="text"
                        value={med.refillsStart}
                        onChange={(e) =>
                          handleUpdateMedication(med.id, 'refillsStart', e.target.value)
                        }
                        placeholder="e.g., 2 refills · Dec 03, 2026"
                        className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                      />
                    </div>

                    <div className="flex items-end justify-between gap-2">
                      <div className="flex-1">
                        <label
                          htmlFor={`med-route-${med.id}`}
                          className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                        >
                          Route
                        </label>
                        <input
                          id={`med-route-${med.id}`}
                          type="text"
                          value={med.route}
                          onChange={(e) =>
                            handleUpdateMedication(med.id, 'route', e.target.value)
                          }
                          placeholder="Oral (PO)"
                          className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                        />
                      </div>

                      {medications.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMedication(med.id)}
                          aria-label={`Remove medication #${idx + 1}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-error text-[12px] font-medium hover:bg-light-error-container cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* D. Additional Instructions & E. Pharmacy Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
                <label
                  htmlFor="cr-instructions"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  D. Additional Instructions
                </label>
                <textarea
                  id="cr-instructions"
                  rows={4}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                />
              </article>

              <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5 shadow-xs">
                <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                  E. Pharmacy Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px]">
                  <div>
                    <label
                      htmlFor="cr-pharmacy-select"
                      className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                    >
                      Target Pharmacy
                    </label>
                    <select
                      id="cr-pharmacy-select"
                      value={pharmacyShortName}
                      onChange={(e) => setPharmacyShortName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      {PHARMACY_OPTIONS.map((ph) => (
                        <option key={ph.shortName} value={ph.shortName}>
                          {ph.shortName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="cr-fulfillment-select"
                      className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                    >
                      Fulfillment Preference
                    </label>
                    <select
                      id="cr-fulfillment-select"
                      value={fulfillmentPreference}
                      onChange={(e) =>
                        setFulfillmentPreference(e.target.value as FulfillmentPreference)
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <option value="Clinic Pickup">Clinic Pickup</option>
                      <option value="Home Delivery">Home Delivery</option>
                      <option value="Ward Dispatch">Ward Dispatch</option>
                    </select>
                  </div>
                </div>

                <div className="text-[12px] text-light-on-surface-variant pt-1">
                  <div className="font-medium text-light-on-surface">
                    {selectedPharmacyObj.name}
                  </div>
                  <div>{selectedPharmacyObj.address}</div>
                </div>
              </article>
            </div>
          </div>

          {/* Right Column: Review & Approval + AI Support */}
          <div className="xl:col-span-4 flex flex-col gap-4">
            <aside
              aria-label="Prescription review and approval"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                  Review &amp; Approval
                </h2>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${getRxStatusBadgeClass(rxStatus)}`}
                >
                  {rxStatus}
                </span>
              </div>

              <div className="text-[13px] flex flex-col gap-1.5 text-light-on-surface">
                <div>
                  <span className="text-light-on-surface-variant">Patient: </span>
                  <strong>
                    {patientContext.patientName} ({patientContext.patientId})
                  </strong>
                </div>
                <div>
                  <span className="text-light-on-surface-variant">Medications:</span>
                  <ul className="mt-1 space-y-1 text-[12px] text-light-on-surface">
                    {medications.map((m) => (
                      <li key={m.id} className="truncate">
                        • {m.name.trim() || 'Unspecified agent'}{' '}
                        {m.strengthForm ? `(${m.strengthForm})` : ''} ·{' '}
                        {m.doseFrequency || 'Dosing pending'}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-light-on-surface-variant">Allergy Alert: </span>
                  <strong
                    className={
                      patientContext.recordedAllergy.includes('NKDA')
                        ? 'text-light-on-surface'
                        : 'text-light-error'
                    }
                  >
                    {patientContext.recordedAllergy}
                  </strong>
                </div>
                <div>
                  <span className="text-light-on-surface-variant">Clinician: </span>
                  <span>{rxClinician} (Authorized)</span>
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

              <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={handleRequestApproval}
                  className="w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  Approve &amp; Issue Prescription
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('list')}
                    className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-error hover:bg-light-error-container cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </aside>

            <aside
              aria-label="AI prescription support"
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2.5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <h2 className="font-title text-[14px] font-semibold text-light-on-surface">
                    AI Prescription Support
                  </h2>
                </div>
                <span className="text-[11px] font-medium text-light-warning">
                  Clinician Control Only
                </span>
              </div>
              <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                {patientContext.priorRegimenNote} Automated screening checks allergy
                cross-reactivity only; the prescribing clinician retains full sign-off
                authority.
              </p>
            </aside>
          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      {approveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rx-approve-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="rx-approve-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Approve &amp; Issue Prescription?
              </h3>
              <button
                type="button"
                aria-label="Close confirmation modal"
                onClick={() => setApproveModalOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
              Confirm clinician authorization to issue{' '}
              <strong className="text-light-on-surface tabular-nums">{rxId}</strong> for{' '}
              <strong className="text-light-on-surface">
                {patientContext.patientName} ({patientContext.patientId})
              </strong>{' '}
              to {selectedPharmacyObj.name}.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setApproveModalOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApproval}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm &amp; Issue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
