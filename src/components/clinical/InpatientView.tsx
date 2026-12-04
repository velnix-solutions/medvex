import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRightLeft,
  BedDouble,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Hotel,
  LogOut,
  PieChart,
  RotateCcw,
  Search,
  Stethoscope,
  UserPlus,
  X,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  admissionsToCsv,
  admitPatientToBed,
  computeInpatientMetrics,
  dischargeInpatient,
  filterAdmissions,
  markBedAvailable,
  transferPatientToBed,
  type AdmissionRequest,
  type AdmissionStatus,
  type BedStatus,
  type HospitalBed,
  type InpatientAdmission,
  type InpatientTab,
  type TransferRecord,
} from '../../utils/inpatientManagement';

interface InpatientViewProps {
  admissions: InpatientAdmission[];
  beds: HospitalBed[];
  admissionRequests: AdmissionRequest[];
  transfers: TransferRecord[];
  patients: DashboardPatient[];
  doctorName: string;
  onUpdateAdmissions: (next: InpatientAdmission[]) => void;
  onUpdateBeds: (next: HospitalBed[]) => void;
  onUpdateRequests: (next: AdmissionRequest[]) => void;
  onUpdateTransfers: (next: TransferRecord[]) => void;
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function getAdmissionBadgeClass(status: AdmissionStatus): string {
  switch (status) {
    case 'Admitted':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Discharge Pending':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Transferred':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'Discharged':
    case 'Pending':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function getBedBadgeClass(status: BedStatus): string {
  switch (status) {
    case 'Available':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Occupied':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'Cleaning':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Reserved':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

export function InpatientView({
  admissions,
  beds,
  admissionRequests,
  transfers,
  patients,
  doctorName,
  onUpdateAdmissions,
  onUpdateBeds,
  onUpdateRequests,
  onUpdateTransfers,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: InpatientViewProps) {
  const [activeTab, setActiveTab] = useState<InpatientTab>('admitted');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');

  // Admit modal state
  const [admitOpen, setAdmitOpen] = useState(false);
  const [admitPatientId, setAdmitPatientId] = useState('#MV-4820');
  const [admitBedId, setAdmitBedId] = useState('');
  const [admitDoctor, setAdmitDoctor] = useState(doctorName);
  const [admitExpDate, setAdmitExpDate] = useState('2026-12-06');
  const [admitError, setAdmitError] = useState('');

  // Transfer modal state
  const [transferTarget, setTransferTarget] = useState<InpatientAdmission | null>(null);
  const [transferBedId, setTransferBedId] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [transferError, setTransferError] = useState('');

  // Discharge confirmation modal state
  const [dischargeTarget, setDischargeTarget] =
    useState<InpatientAdmission | null>(null);

  const availableBeds = beds.filter((b) => b.status === 'Available');
  const metrics = computeInpatientMetrics(admissions, beds, admissionRequests);
  const filteredAdmissions = filterAdmissions(admissions, {
    query: searchQuery,
    status: statusFilter,
  });
  const filteredBeds =
    wardFilter === 'all' ? beds : beds.filter((b) => b.ward === wardFilter);

  const pendingClinicalAlertAdmission = admissions.find(
    (a) => a.id === 'ADM-2041' && a.status !== 'Discharged',
  );

  useEffect(() => {
    if (!admitOpen && !transferTarget && !dischargeTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAdmitOpen(false);
        setTransferTarget(null);
        setDischargeTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [admitOpen, transferTarget, dischargeTarget]);

  const handleOpenAdmitModal = (opts?: {
    patientId?: string;
    bedId?: string;
  }) => {
    const defaultPatient =
      patients.find((p) => p.id === (opts?.patientId ?? '#MV-4820')) ??
      patients[0];
    setAdmitPatientId(defaultPatient?.id ?? '#MV-4820');
    setAdmitBedId(opts?.bedId ?? availableBeds[0]?.id ?? '');
    setAdmitDoctor(doctorName);
    setAdmitExpDate('2026-12-06');
    setAdmitError('');
    setAdmitOpen(true);
  };

  const handleAdmitSubmit = (e: FormEvent) => {
    e.preventDefault();
    const patient =
      patients.find((p) => p.id === admitPatientId) ?? patients[0];
    const targetBed = beds.find((b) => b.id === admitBedId);

    const result = admitPatientToBed(admissions, beds, admissionRequests, {
      patientName: patient?.name ?? 'Lucas Bennett',
      patientId: patient?.id ?? '#MV-4820',
      ward: targetBed?.ward ?? 'ICU Step-Down',
      bedId: admitBedId,
      doctor: admitDoctor,
      expectedDischargeDate: admitExpDate,
    });

    if (result.error || !result.admission) {
      setAdmitError(
        result.error ?? 'Select an available bed to complete admission.',
      );
      return;
    }

    onUpdateAdmissions(result.nextAdmissions);
    onUpdateBeds(result.nextBeds);
    onUpdateRequests(result.nextRequests);
    setAdmitOpen(false);
    setActiveTab('admitted');
    onNotify(
      `Admission #${result.admission.id} confirmed for ${result.admission.patientName} in Bed ${result.admission.bedId}.`,
    );
  };

  const handleOpenTransferModal = (admission: InpatientAdmission) => {
    setTransferTarget(admission);
    setTransferBedId(availableBeds[0]?.id ?? '');
    setTransferReason('');
    setTransferError('');
  };

  const handleTransferSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!transferTarget) return;

    const result = transferPatientToBed(admissions, beds, transfers, {
      admissionId: transferTarget.id,
      targetBedId: transferBedId,
      reason: transferReason,
    });

    if (result.error) {
      setTransferError(result.error);
      return;
    }

    onUpdateAdmissions(result.nextAdmissions);
    onUpdateBeds(result.nextBeds);
    onUpdateTransfers(result.nextTransfers);
    const ptName = transferTarget.patientName;
    setTransferTarget(null);
    onNotify(
      `${ptName} transferred to Bed ${transferBedId}; prior bed queued for cleaning.`,
    );
  };

  const handleConfirmDischarge = () => {
    if (!dischargeTarget) return;
    const { nextAdmissions, nextBeds } = dischargeInpatient(
      admissions,
      beds,
      dischargeTarget.id,
    );
    onUpdateAdmissions(nextAdmissions);
    onUpdateBeds(nextBeds);
    const ptName = dischargeTarget.patientName;
    const bedId = dischargeTarget.bedId;
    setDischargeTarget(null);
    onNotify(
      `${ptName} discharged and Bed ${bedId} transitioned to Cleaning status.`,
    );
  };

  const handleMarkBedReady = (bedId: string) => {
    onUpdateBeds(markBedAvailable(beds, bedId));
    onNotify(`Bed ${bedId} cleared by housekeeping and marked Available.`);
  };

  const handleExportCsv = () => {
    const csv = admissionsToCsv(filteredAdmissions);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'medvex-inpatient-census.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Non-browser fallback
    }
    onNotify(
      `Exported ${filteredAdmissions.length} inpatient record(s) to CSV.`,
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Actions */}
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
            <span className="text-light-on-surface">Inpatient Management</span>
          </nav>

          <h1 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface">
            Inpatient Management
          </h1>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
            Manage hospital admissions, beds, transfers, and inpatient stays.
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
            onClick={() => setActiveTab('beds')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
          >
            <BedDouble className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Bed Management</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAdmitModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container shadow-xs whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Admit Patient</span>
          </button>
        </div>
      </section>

      {/* Administrative vs Clinical Alerts */}
      <section
        aria-label="Inpatient alerts"
        className="grid grid-cols-1 lg:grid-cols-2 gap-3"
      >
        <div className="rounded-md border border-light-warning bg-light-warning-container/60 p-3 flex items-center justify-between gap-2.5 text-light-on-warning-container text-[13px]">
          <div className="flex items-start gap-2.5">
            <Building2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Administrative Alert: </strong>
              ICU Step-Down at {metrics.occupancyRate}% capacity ·{' '}
              {metrics.cleaningBedsCount === 0
                ? 'All ward beds cleared of housekeeping hold.'
                : `${metrics.cleaningBedsCount} ${metrics.cleaningBedsCount === 1 ? 'bed' : 'beds'} currently in Cleaning status.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('beds')}
            className="text-[12px] font-medium underline shrink-0 cursor-pointer"
          >
            View Beds
          </button>
        </div>

        {pendingClinicalAlertAdmission ? (
          <div className="rounded-md border border-light-error bg-light-error-container/60 p-3 flex items-center justify-between gap-2.5 text-light-on-error-container text-[13px]">
            <div className="flex items-start gap-2.5">
              <Stethoscope
                className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold">Clinical Alert: </strong>
                {pendingClinicalAlertAdmission.patientName} (#
                {pendingClinicalAlertAdmission.id}) awaiting repeat Troponin I
                prior to discharge clearance.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenPatientProfile(pendingClinicalAlertAdmission.patientId)
              }
              className="text-[12px] font-medium underline shrink-0 cursor-pointer"
            >
              Profile
            </button>
          </div>
        ) : (
          <div className="rounded-md border border-light-success/40 bg-light-success-container/50 p-3 flex items-center gap-2.5 text-light-on-success-container text-[13px]">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Clinical Clearance: </strong>
              All active critical escalation alerts for admitted stays are
              resolved.
            </span>
          </div>
        )}
      </section>

      {/* 6 Inpatient Statistics Cards */}
      <section
        aria-label="Inpatient statistics"
        className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 items-stretch"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Admitted
            </span>
            <ClipboardCheck
              className="w-4 h-4 text-light-primary shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.admittedCount}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Available Beds
            </span>
            <BedDouble
              className="w-4 h-4 text-light-success shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.availableBeds}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Occupied Beds
            </span>
            <Hotel
              className="w-4 h-4 text-light-secondary shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.occupiedBeds}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Admits
            </span>
            <Clock
              className="w-4 h-4 text-light-warning shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.pendingAdmits}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Exp. Discharges
            </span>
            <LogOut
              className="w-4 h-4 text-light-primary shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.expectedDischarges}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5 flex flex-col justify-between gap-1.5 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Occupancy Rate
            </span>
            <PieChart
              className="w-4 h-4 text-light-warning shrink-0"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface tabular-nums">
            {metrics.occupancyRate}%
          </span>
        </article>
      </section>

      {/* 5 Inpatient Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Inpatient management views"
        className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest self-start"
      >
        {(
          [
            { id: 'admitted', label: 'Admitted Patients' },
            { id: 'beds', label: 'Bed Management' },
            { id: 'admissions', label: 'Admissions' },
            { id: 'transfers', label: 'Patient Transfers' },
            { id: 'discharges', label: 'Discharges' },
          ] as { id: InpatientTab; label: string }[]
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

      {/* TAB 1: ADMITTED PATIENTS */}
      {activeTab === 'admitted' && (
        <div className="flex flex-col gap-4">
          <section
            aria-label="Search and filter admitted patients"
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
                placeholder="Search by patient, admission ID, ward, bed, doctor..."
                aria-label="Search admitted patients"
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by admission status"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <option value="all">All Statuses</option>
              <option value="Admitted">Admitted</option>
              <option value="Discharge Pending">Discharge Pending</option>
              <option value="Transferred">Transferred</option>
              <option value="Discharged">Discharged</option>
            </select>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </section>

          {filteredAdmissions.length === 0 ? (
            <section className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-10 text-center flex flex-col items-center gap-2.5">
              <BedDouble
                className="w-8 h-8 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                No admitted patients match
              </h2>
              <p className="text-[13px] text-light-on-surface-variant">
                Clear your search or status filter to view all hospital stays.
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
                      <th className="py-2.5 px-3 whitespace-nowrap">Admission ID</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Patient</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Ward / Room / Bed</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Responsible Doctor</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Admitted</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Exp. Discharge</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[13px]">
                    {filteredAdmissions.map((adm) => {
                      const isDischarged = adm.status === 'Discharged';
                      return (
                        <tr
                          key={adm.id}
                          className="hover:bg-light-surface-container-low/60 transition-colors"
                        >
                          <td className="py-3 px-3 font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                            #{adm.id}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenPatientProfile(adm.patientId)}
                              className="text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                            >
                              <div className="font-medium text-light-on-surface group-hover:text-light-primary">
                                {adm.patientName}
                              </div>
                              <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                                {adm.patientId}
                              </div>
                            </button>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-light-on-surface">
                              {adm.ward}
                            </div>
                            <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                              {adm.room} · Bed {adm.bedId}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-light-on-surface whitespace-nowrap">
                            {adm.doctor}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                            {adm.admittedDate}
                          </td>
                          <td className="py-3 px-3 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                            {adm.expectedDischargeDate}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${getAdmissionBadgeClass(adm.status)}`}
                            >
                              {adm.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {isDischarged ? (
                              <span className="text-[12px] text-light-on-surface-variant">
                                Completed
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenTransferModal(adm)}
                                  className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                                >
                                  Transfer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDischargeTarget(adm)}
                                  className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                                >
                                  Discharge
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* TAB 2: BED MANAGEMENT */}
      {activeTab === 'beds' && (
        <div className="flex flex-col gap-4">
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 shadow-xs">
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
                Main Pavilion · Floor 4 · Cardiology, ICU Step-Down &amp; General Med
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
                <span className="px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container">
                  Available
                </span>
                <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
                  Occupied
                </span>
                <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container">
                  Cleaning
                </span>
                <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant">
                  Reserved
                </span>
              </div>
            </div>

            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              aria-label="Filter beds by ward"
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              <option value="all">All Wards ({beds.length})</option>
              <option value="ICU Step-Down">ICU Step-Down</option>
              <option value="Cardiology 4A">Cardiology 4A</option>
              <option value="General Med 3B">General Med 3B</option>
            </select>
          </section>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredBeds.map((bed) => (
              <article
                key={bed.id}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-3 shadow-xs"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[15px] font-semibold text-light-on-surface tabular-nums">
                      Bed {bed.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${getBedBadgeClass(bed.status)}`}
                    >
                      {bed.status}
                    </span>
                  </div>
                  <div className="text-[12px] text-light-on-surface-variant">
                    {bed.ward} · {bed.room}
                  </div>
                  <div className="text-[13px] font-medium text-light-on-surface">
                    {bed.patientId ? (
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(bed.patientId!)}
                        className="text-light-primary hover:underline cursor-pointer text-left"
                      >
                        {bed.occupantLabel}
                      </button>
                    ) : (
                      bed.occupantLabel
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-light-outline-variant">
                  {bed.status === 'Available' && (
                    <button
                      type="button"
                      onClick={() => handleOpenAdmitModal({ bedId: bed.id })}
                      className="w-full py-1.5 px-3 rounded border border-light-primary text-light-primary text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Admit to Bed {bed.id}
                    </button>
                  )}
                  {bed.status === 'Cleaning' && (
                    <button
                      type="button"
                      onClick={() => handleMarkBedReady(bed.id)}
                      className="w-full py-1.5 px-3 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      Mark Bed Available
                    </button>
                  )}
                  {bed.status === 'Occupied' && (
                    <button
                      type="button"
                      onClick={() => {
                        const adm = admissions.find((a) => a.bedId === bed.id);
                        if (adm) handleOpenTransferModal(adm);
                      }}
                      className="w-full py-1.5 px-3 rounded border border-light-outline-variant text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Transfer Occupant
                    </button>
                  )}
                  {bed.status === 'Reserved' && (
                    <button
                      type="button"
                      onClick={() => handleMarkBedReady(bed.id)}
                      className="w-full py-1.5 px-3 rounded border border-light-outline-variant text-light-on-surface-variant text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Release Reservation
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ADMISSIONS */}
      {activeTab === 'admissions' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Pending &amp; Approved Admission Requests
            </h2>
            <span className="text-[12px] text-light-on-surface-variant">
              {admissionRequests.length} request(s)
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {admissionRequests.map((req) => (
              <div
                key={req.id}
                className="p-3.5 rounded bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3 text-[13px]"
              >
                <div className="flex flex-col gap-0.5">
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenPatientProfile(req.patientId)}
                      className="font-semibold text-light-on-surface hover:text-light-primary cursor-pointer"
                    >
                      {req.patientName} ({req.patientId})
                    </button>
                    <span className="text-light-on-surface-variant">
                      {' '}
                      · {req.department} · Requested {req.requestedDate}
                    </span>
                  </div>
                  {req.assignedBed && (
                    <span className="text-[12px] text-light-on-surface-variant tabular-nums">
                      Allocated Bed: {req.assignedBed}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-medium ${
                      req.status === 'Pending Bed Allocation'
                        ? 'bg-light-warning-container text-light-on-warning-container'
                        : 'bg-light-success-container text-light-on-success-container'
                    }`}
                  >
                    {req.status}
                  </span>
                  {req.status === 'Pending Bed Allocation' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenAdmitModal({ patientId: req.patientId })
                      }
                      className="px-3 py-1 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      Allocate Bed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: PATIENT TRANSFERS */}
      {activeTab === 'transfers' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Transfer History &amp; Requests
            </h2>
            <span className="text-[12px] text-light-on-surface-variant">
              {transfers.length} transfer(s) logged
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {transfers.map((trf) => (
              <div
                key={trf.id}
                className="p-3.5 rounded bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3 text-[13px]"
              >
                <div className="flex items-start gap-2.5">
                  <ArrowRightLeft
                    className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenPatientProfile(trf.patientId)}
                        className="font-semibold text-light-on-surface hover:text-light-primary cursor-pointer"
                      >
                        {trf.patientName} (#{trf.admissionId})
                      </button>
                      <span className="text-light-on-surface-variant">
                        {' '}
                        · {trf.fromLocation} → {trf.toLocation} · {trf.date}
                      </span>
                    </div>
                    <span className="text-[12px] text-light-on-surface-variant">
                      Reason: {trf.reason}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium">
                  {trf.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: DISCHARGES */}
      {activeTab === 'discharges' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
          <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
            Expected &amp; Pending Discharges
          </h2>

          <div className="flex flex-col gap-2.5">
            {admissions
              .filter(
                (a) =>
                  a.status === 'Discharge Pending' || a.status === 'Discharged',
              )
              .map((adm) => (
                <div
                  key={adm.id}
                  className="p-3.5 rounded bg-light-surface-container-low flex flex-wrap items-center justify-between gap-3 text-[13px]"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenPatientProfile(adm.patientId)}
                      className="font-semibold text-light-on-surface hover:text-light-primary cursor-pointer"
                    >
                      {adm.patientName} (#{adm.id})
                    </button>
                    <span className="text-light-on-surface-variant">
                      {' '}
                      · {adm.ward} · Bed {adm.bedId} · {adm.doctor} · Billing:{' '}
                      {adm.billingCleared ? 'Cleared' : 'Pending Review'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium ${getAdmissionBadgeClass(adm.status)}`}
                    >
                      {adm.status}
                    </span>
                    {adm.status === 'Discharge Pending' && (
                      <button
                        type="button"
                        onClick={() => setDischargeTarget(adm)}
                        className="px-3 py-1 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                      >
                        Finalize Discharge
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Admit Patient Modal */}
      {admitOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admit-modal-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAdmitSubmit}
            className="w-full max-w-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="admit-modal-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Admit Patient
              </h3>
              <button
                type="button"
                aria-label="Close admit modal"
                onClick={() => setAdmitOpen(false)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="sm:col-span-2">
                <label
                  htmlFor="adm-patient"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Patient
                </label>
                <select
                  id="adm-patient"
                  value={admitPatientId}
                  onChange={(e) => setAdmitPatientId(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="adm-bed"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Available Bed Only
                </label>
                <select
                  id="adm-bed"
                  value={admitBedId}
                  onChange={(e) => {
                    setAdmitBedId(e.target.value);
                    setAdmitError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                >
                  {availableBeds.length === 0 ? (
                    <option value="">No available beds currently open</option>
                  ) : (
                    availableBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bed {b.id} · {b.ward} ({b.room}) — Available
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="adm-doctor"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Responsible Doctor
                </label>
                <input
                  id="adm-doctor"
                  type="text"
                  value={admitDoctor}
                  onChange={(e) => setAdmitDoctor(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="adm-exp-discharge"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Expected Discharge
                </label>
                <input
                  id="adm-exp-discharge"
                  type="date"
                  value={admitExpDate}
                  onChange={(e) => setAdmitExpDate(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low tabular-nums focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            {admitError && (
              <div
                role="alert"
                className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium"
              >
                {admitError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setAdmitOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm Admission
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Transfer Patient Modal */}
      {transferTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transfer-modal-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleTransferSubmit}
            className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="transfer-modal-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Transfer Patient · #{transferTarget.id}
              </h3>
              <button
                type="button"
                aria-label="Close transfer modal"
                onClick={() => setTransferTarget(null)}
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[13px] text-light-on-surface-variant">
              Transferring <strong className="text-light-on-surface">{transferTarget.patientName}</strong> from{' '}
              {transferTarget.ward} (Bed {transferTarget.bedId}).
            </p>

            <div className="flex flex-col gap-3 text-[13px]">
              <div>
                <label
                  htmlFor="trf-bed"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Destination Available Bed
                </label>
                <select
                  id="trf-bed"
                  value={transferBedId}
                  onChange={(e) => {
                    setTransferBedId(e.target.value);
                    setTransferError('');
                  }}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-medium text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {availableBeds.length === 0 ? (
                    <option value="">No available beds</option>
                  ) : (
                    availableBeds.map((b) => (
                      <option key={b.id} value={b.id}>
                        Bed {b.id} · {b.ward} ({b.room})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="trf-reason"
                  className="block text-[11px] font-medium text-light-on-surface-variant mb-1"
                >
                  Transfer Reason
                </label>
                <input
                  id="trf-reason"
                  type="text"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  placeholder="e.g., Telemetry step-down clearance"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            {transferError && (
              <div
                role="alert"
                className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium"
              >
                {transferError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setTransferTarget(null)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm Transfer
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Discharge Confirmation Modal */}
      {dischargeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="discharge-modal-title"
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <h3
              id="discharge-modal-title"
              className="font-title text-[18px] font-semibold text-light-on-surface"
            >
              Confirm Inpatient Discharge?
            </h3>
            <p className="text-[14px] leading-[20px] text-light-on-surface-variant">
              Authorize discharge for{' '}
              <strong className="text-light-on-surface">
                {dischargeTarget.patientName} (#{dischargeTarget.id})
              </strong>{' '}
              from {dischargeTarget.ward} Bed {dischargeTarget.bedId}. The bed
              will move to Cleaning status.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setDischargeTarget(null)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDischarge}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm Discharge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
