import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileEdit,
  FilePlus2,
  FlaskConical,
  HelpCircle,
  Hourglass,
  Info,
  Pill,
  ScanLine,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  INITIAL_APPOINTMENTS,
  type AppointmentStatus,
  type DashboardAppointment,
  type DashboardModuleId,
  type DashboardPatient,
} from '../../data/dashboardData';
import {
  INITIAL_DOCTOR_QUEUE,
  computeDoctorWorkspaceMetrics,
  filterDoctorQueue,
  mergeNewBookingsIntoDoctorQueue,
  type DoctorAvailabilityState,
  type DoctorQueueEncounter,
} from '../../utils/doctorWorkspace';

type WorkspaceScreenState = 'default' | 'loading' | 'empty' | 'error';
type ClinicalWorkspaceTab = 'encounter' | 'history' | 'documentation';

interface DoctorWorkspaceViewProps {
  doctorName: string;
  appointments: DashboardAppointment[];
  patients: DashboardPatient[];
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNavigateModule: (moduleId: DashboardModuleId, patientId?: string) => void;
  onUpdateAppointmentStatus: (apptId: string, status: AppointmentStatus) => void;
  onNotify: (message: string) => void;
}

const AVAILABILITY_STATES: DoctorAvailabilityState[] = [
  'Available · In Clinic',
  'In Consultation',
  'On Break',
];

const SEED_APPOINTMENT_IDS = new Set(INITIAL_APPOINTMENTS.map((a) => a.id));

function getQueueBadgeClass(status: AppointmentStatus): string {
  switch (status) {
    case 'In Progress':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'Checked In':
      return 'bg-light-primary text-light-on-primary';
    case 'Waiting':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'Completed':
      return 'bg-light-success-container text-light-on-success-container';
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

function getAvailabilityBadgeStyle(state: DoctorAvailabilityState) {
  switch (state) {
    case 'Available · In Clinic':
      return {
        pill: 'bg-light-success-container text-light-on-success-container',
        dot: 'bg-light-success',
      };
    case 'In Consultation':
      return {
        pill: 'bg-light-secondary-container text-light-on-secondary-container',
        dot: 'bg-light-primary',
      };
    case 'On Break':
      return {
        pill: 'bg-light-warning-container text-light-on-warning-container',
        dot: 'bg-light-warning',
      };
  }
}

export function DoctorWorkspaceView({
  doctorName,
  appointments,
  patients,
  onGoDashboard,
  onOpenPatientProfile,
  onNavigateModule,
  onUpdateAppointmentStatus,
  onNotify,
}: DoctorWorkspaceViewProps) {
  const [queueState, setQueueState] =
    useState<DoctorQueueEncounter[]>(INITIAL_DOCTOR_QUEUE);
  const [selectedPid, setSelectedPid] = useState<string>('#MV-4821');
  const [screenState, setScreenState] =
    useState<WorkspaceScreenState>('default');
  const [queueSearch, setQueueSearch] = useState('');
  const [queueStatusFilter, setQueueStatusFilter] = useState('all');
  const [availabilityIdx, setAvailabilityIdx] = useState(0);
  const [aiPanelOpen, setAiPanelOpen] = useState(true);
  const [activeTab, setActiveTab] =
    useState<ClinicalWorkspaceTab>('encounter');
  const [approvedNotesByPid, setApprovedNotesByPid] = useState<
    Record<string, string>
  >({});
  const [confirmCompleteOpen, setConfirmCompleteOpen] = useState(false);

  // Sync any newly booked appointments from Appointment Management / Quick Actions into queue
  useEffect(() => {
    setQueueState((prev) =>
      mergeNewBookingsIntoDoctorQueue(
        prev,
        appointments,
        patients,
        SEED_APPOINTMENT_IDS,
      ),
    );
  }, [appointments, patients]);

  const availability = AVAILABILITY_STATES[availabilityIdx];
  const availabilityStyle = getAvailabilityBadgeStyle(availability);

  const filteredQueue = useMemo(() => {
    if (screenState === 'empty') return [];
    return filterDoctorQueue(queueState, queueSearch, queueStatusFilter);
  }, [queueState, queueSearch, queueStatusFilter, screenState]);

  const selectedPatient = useMemo(
    () =>
      queueState.find((item) => item.pid === selectedPid) ?? queueState[0],
    [queueState, selectedPid],
  );

  const approvedIds = useMemo(
    () => Object.keys(approvedNotesByPid),
    [approvedNotesByPid],
  );

  const metrics = useMemo(
    () => computeDoctorWorkspaceMetrics(queueState, approvedIds),
    [queueState, approvedIds],
  );

  const isCurrentNoteApproved = Boolean(
    selectedPatient && approvedNotesByPid[selectedPatient.pid],
  );

  const handleStateChange = (nextState: WorkspaceScreenState) => {
    setScreenState(nextState);
    if (nextState === 'default') {
      setQueueSearch('');
      setQueueStatusFilter('all');
    }
  };

  const handleStartConsultation = () => {
    if (!selectedPatient) return;
    setQueueState((prev) =>
      prev.map((item) =>
        item.pid === selectedPatient.pid
          ? { ...item, status: 'In Progress' }
          : item,
      ),
    );
    onUpdateAppointmentStatus(selectedPatient.id, 'In Progress');
    onNotify(`Consultation started for ${selectedPatient.name}`);
  };

  const handleConfirmComplete = () => {
    if (!selectedPatient) return;
    setConfirmCompleteOpen(false);
    setQueueState((prev) =>
      prev.map((item) =>
        item.pid === selectedPatient.pid
          ? { ...item, status: 'Completed' }
          : item,
      ),
    );
    onUpdateAppointmentStatus(selectedPatient.id, 'Completed');
    onNotify(`Consultation completed for ${selectedPatient.name}`);
  };

  const handleApproveAiDraft = () => {
    if (!selectedPatient) return;
    const timestamp = '10:14 AM';
    setApprovedNotesByPid((prev) => ({
      ...prev,
      [selectedPatient.pid]: timestamp,
    }));
    onNotify('AI draft approved and logged in audit trail.');
  };

  const handleClinicalRoute = (
    moduleId: DashboardModuleId,
    routeLabel: string,
  ) => {
    onNotify(`Routing to ${routeLabel} for ${selectedPatient.pid}`);
    onNavigateModule(moduleId, selectedPatient.pid);
  };

  const isCompleted = selectedPatient?.status === 'Completed';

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
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">Doctor Workspace</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[32px] leading-[32px] sm:leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Doctor Workspace
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium whitespace-nowrap shrink-0">
              Cardiology Department
            </span>
            <button
              type="button"
              onClick={() =>
                setAvailabilityIdx(
                  (prev) => (prev + 1) % AVAILABILITY_STATES.length,
                )
              }
              title="Click to cycle clinic availability"
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${availabilityStyle.pill}`}
            >
              <span
                className={`w-2 h-2 rounded-full ${availabilityStyle.dot}`}
                aria-hidden="true"
              />
              <span>{availability}</span>
            </button>
          </div>

          <p className="text-[14px] text-light-on-surface-variant">
            Welcome back, {doctorName} · Thursday, Dec 3, 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="workspace-state-select" className="sr-only">
            Workspace state preview
          </label>
          <select
            id="workspace-state-select"
            value={screenState}
            onChange={(e) =>
              handleStateChange(e.target.value as WorkspaceScreenState)
            }
            aria-label="Workspace state preview"
            className="pl-3 pr-8 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="default">State: Default</option>
            <option value="loading">State: Loading</option>
            <option value="empty">State: Empty Queue</option>
            <option value="error">State: Error</option>
          </select>

          <button
            type="button"
            aria-expanded={aiPanelOpen}
            onClick={() => setAiPanelOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded border text-[13px] font-medium shadow-xs transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              aiPanelOpen
                ? 'border-light-primary/30 bg-light-surface-container-low text-light-primary hover:bg-light-surface-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            <Sparkles className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>AI Assistant</span>
          </button>
        </div>
      </section>

      {/* Doctor Dashboard Overview (4 KPI Cards) */}
      <section
        aria-label="Doctor dashboard overview"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Today&apos;s Appointments
            </span>
            <span className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
              {metrics.todaysAppointments}
            </span>
            <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium tabular-nums">
              {metrics.remainingText}
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Waiting Patients
            </span>
            <span className="w-8 h-8 rounded bg-light-warning-container text-light-on-warning-container flex items-center justify-center shrink-0">
              <Hourglass className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
              {metrics.waitingPatients}
            </span>
            <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium tabular-nums">
              {metrics.checkedInText}
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Completed Consultations
            </span>
            <span className="w-8 h-8 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
              {metrics.completedConsultations}
            </span>
            <span className="px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium">
              On schedule
            </span>
          </div>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col justify-between gap-2 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Pending Clinical Notes
            </span>
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <FileEdit className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
              {metrics.pendingNotes}
            </span>
            <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container text-[11px] font-medium">
              {metrics.aiDraftLabel}
            </span>
          </div>
        </article>
      </section>

      {/* Loading State */}
      {screenState === 'loading' && (
        <section
          aria-busy="true"
          aria-label="Loading doctor workspace"
          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-col gap-4"
        >
          <div className="h-6 w-56 rounded bg-light-surface-container animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 h-64 rounded bg-light-surface-container-low animate-pulse" />
            <div className="lg:col-span-5 h-64 rounded bg-light-surface-container-low animate-pulse" />
            <div className="lg:col-span-3 h-64 rounded bg-light-surface-container-low animate-pulse" />
          </div>
        </section>
      )}

      {/* Error State */}
      {screenState === 'error' && (
        <section
          role="alert"
          className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-6 h-6 text-light-error shrink-0"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-title text-[16px] font-semibold">
                Unable to sync clinical schedule
              </h2>
              <p className="text-[14px] mt-0.5">
                Temporary connection issue with the EHR appointment service.
                Patient records remain protected.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleStateChange('default')}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shrink-0 cursor-pointer"
          >
            Retry Sync
          </button>
        </section>
      )}

      {/* Default / Active 3-Column Clinical Workspace */}
      {(screenState === 'default' || screenState === 'empty') && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* LEFT: Today's Queue */}
          <section
            aria-label="Today's appointment queue"
            className="xl:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                  Today&apos;s Queue
                </h2>
                <p className="text-[12px] text-light-on-surface-variant">
                  Select a patient to review or consult
                </p>
              </div>
              <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium tabular-nums">
                {filteredQueue.length} patient
                {filteredQueue.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Queue Search & Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={queueSearch}
                  onChange={(e) => {
                    setQueueSearch(e.target.value);
                    if (screenState === 'empty') setScreenState('default');
                  }}
                  placeholder="Filter queue by name or ID..."
                  aria-label="Filter appointment queue"
                  className="w-full pl-8 pr-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[12px] placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>
              <select
                value={queueStatusFilter}
                onChange={(e) => {
                  setQueueStatusFilter(e.target.value);
                  if (screenState === 'empty') setScreenState('default');
                }}
                aria-label="Filter by appointment status"
                className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[12px] font-medium focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="all">All Statuses</option>
                <option value="In Progress">In Progress</option>
                <option value="Checked In">Checked In</option>
                <option value="Waiting">Waiting</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            {/* Queue Empty State */}
            {filteredQueue.length === 0 ? (
              <div className="py-8 px-4 text-center flex flex-col items-center gap-2 rounded border border-dashed border-light-outline-variant bg-light-surface-container-low">
                <CalendarOff
                  className="w-7 h-7 text-light-on-surface-variant"
                  aria-hidden="true"
                />
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  No appointments in queue
                </p>
                <p className="text-[12px] text-light-on-surface-variant">
                  No scheduled consultations match the current filter.
                </p>
                <button
                  type="button"
                  onClick={() => handleStateChange('default')}
                  className="mt-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium hover:bg-light-surface-container cursor-pointer"
                >
                  Reset Queue Filter
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[11px]">
                      <th className="py-2 pr-1.5 font-medium whitespace-nowrap">
                        Time
                      </th>
                      <th className="py-2 px-1.5 font-medium">Patient</th>
                      <th className="py-2 px-1.5 font-medium whitespace-nowrap">
                        Status
                      </th>
                      <th className="py-2 pl-1.5 text-right font-medium whitespace-nowrap">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[12px]">
                    {filteredQueue.map((item) => {
                      const active = item.pid === selectedPatient.pid;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedPid(item.pid)}
                          className={`cursor-pointer transition-colors ${
                            active
                              ? 'bg-light-surface-container-low'
                              : 'hover:bg-light-surface-container-low/70'
                          }`}
                        >
                          <td className="py-2.5 pr-1.5 whitespace-nowrap tabular-nums font-medium text-light-on-surface-variant">
                            {item.time}
                          </td>
                          <td className="py-2.5 px-1.5">
                            <div className="font-medium text-light-on-surface">
                              {item.name}
                            </div>
                            <div className="text-light-on-surface-variant tabular-nums">
                              {item.pid} · {item.type}
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getQueueBadgeClass(
                                item.status,
                              )}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-2.5 pl-1.5 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPid(item.pid);
                              }}
                              aria-label={`View ${item.name} in workspace`}
                              className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-[11px] font-medium hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* CENTER: Patient Information Panel & Clinical Workspace */}
          <section
            aria-label="Patient information and clinical workspace"
            className={`${
              aiPanelOpen ? 'xl:col-span-5' : 'xl:col-span-8'
            } flex flex-col gap-4`}
          >
            {/* Consultation Workflow Progress Bar */}
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    Consultation Workflow
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium ${getQueueBadgeClass(
                      selectedPatient.status,
                    )}`}
                  >
                    {selectedPatient.status}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    isCurrentNoteApproved
                      ? 'bg-light-success-container text-light-on-success-container'
                      : 'bg-light-warning-container text-light-on-warning-container'
                  }`}
                >
                  {isCurrentNoteApproved
                    ? 'Notes Approved'
                    : 'Notes Draft · Pending Review'}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1.5 text-center text-[11px] font-medium">
                <div className="py-1 px-1 rounded bg-light-success-container text-light-on-success-container">
                  1. Queue
                </div>
                <div className="py-1 px-1 rounded bg-light-success-container text-light-on-success-container">
                  2. Review
                </div>
                <div
                  className={`py-1 px-1 rounded ${
                    isCompleted
                      ? 'bg-light-success-container text-light-on-success-container'
                      : 'bg-light-primary text-light-on-primary'
                  }`}
                >
                  3. Consult
                </div>
                <div
                  className={`py-1 px-1 rounded ${
                    isCurrentNoteApproved
                      ? 'bg-light-success-container text-light-on-success-container'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  4. Notes
                </div>
                <div
                  className={`py-1 px-1 rounded ${
                    isCompleted
                      ? 'bg-light-success-container text-light-on-success-container'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  5. Done
                </div>
              </div>
            </div>

            {/* Patient Information Panel */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-light-outline-variant">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[16px] font-semibold shrink-0">
                    {selectedPatient.initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                        {selectedPatient.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium tabular-nums">
                        {selectedPatient.pid}
                      </span>
                    </div>
                    <p className="text-[12px] text-light-on-surface-variant">
                      {selectedPatient.demo}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenPatientProfile(selectedPatient.pid)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <span>View Profile</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {/* Clinical Alerts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2.5 rounded border border-light-error/30 bg-light-error-container/70 text-light-on-error-container flex items-start gap-2 text-[12px]">
                  <AlertTriangle
                    className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-medium">Confirmed Allergy</div>
                    <div>{selectedPatient.confirmedAllergy}</div>
                  </div>
                </div>
                <div className="p-2.5 rounded border border-light-warning/30 bg-light-warning-container/70 text-light-on-warning-container flex items-start gap-2 text-[12px]">
                  <HelpCircle
                    className="w-4 h-4 text-light-warning shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="font-medium">Unverified Report</div>
                    <div>{selectedPatient.unverifiedAllergy}</div>
                  </div>
                </div>
              </div>

              {/* Clinical Overview Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-[12px]">
                <div className="p-2.5 rounded bg-light-surface-container-low">
                  <div className="text-[11px] font-medium text-light-on-surface-variant">
                    Conditions &amp; History
                  </div>
                  <div className="text-light-on-surface mt-0.5">
                    {selectedPatient.conditions}
                  </div>
                </div>
                <div className="p-2.5 rounded bg-light-surface-container-low">
                  <div className="text-[11px] font-medium text-light-on-surface-variant">
                    Current Medications
                  </div>
                  <div className="text-light-on-surface mt-0.5">
                    {selectedPatient.meds}
                  </div>
                </div>
              </div>
            </article>

            {/* Clinical Workspace Tabs */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                <div
                  role="tablist"
                  aria-label="Clinical workspace sections"
                  className="flex flex-wrap items-center gap-1"
                >
                  {(
                    [
                      { id: 'encounter', label: 'Current Encounter' },
                      { id: 'history', label: 'Patient History' },
                      { id: 'documentation', label: 'Clinical Documentation' },
                    ] as const
                  ).map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleStartConsultation}
                  disabled={
                    selectedPatient.status === 'In Progress' ||
                    selectedPatient.status === 'Completed' ||
                    selectedPatient.status === 'Cancelled'
                  }
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  Start Consultation
                </button>
              </div>

              {/* Tab 1: Current Encounter */}
              {activeTab === 'encounter' && (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                    <div className="p-3 rounded bg-light-surface-container-low">
                      <div className="text-[11px] font-medium text-light-on-surface-variant">
                        Appointment &amp; Date
                      </div>
                      <div className="text-[13px] font-medium text-light-on-surface mt-0.5 tabular-nums">
                        #{selectedPatient.id} · Dec 03, 2026 ·{' '}
                        {selectedPatient.time}
                      </div>
                    </div>
                    <div className="p-3 rounded bg-light-surface-container-low">
                      <div className="text-[11px] font-medium text-light-on-surface-variant">
                        Assigned Doctor &amp; Status
                      </div>
                      <div className="text-[13px] font-medium text-light-on-surface mt-0.5">
                        {doctorName} · {selectedPatient.status}
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-lowest">
                    <div className="text-[11px] font-medium text-light-on-surface-variant">
                      Reason for Visit
                    </div>
                    <p className="text-[14px] text-light-on-surface mt-1">
                      {selectedPatient.reason}
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 2: Patient History */}
              {activeTab === 'history' && (
                <div className="flex flex-col gap-2.5 text-[12px]">
                  <div className="p-3 rounded bg-light-surface-container-low flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-light-on-surface">
                        {selectedPatient.historyConsultTitle}
                      </div>
                      <div className="text-light-on-surface-variant mt-0.5">
                        {selectedPatient.historyConsultDetail}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium shrink-0">
                      Signed
                    </span>
                  </div>

                  <div className="p-3 rounded bg-light-surface-container-low flex items-start justify-between gap-2">
                    <div>
                      <div className="font-medium text-light-on-surface">
                        {selectedPatient.historyLabTitle}
                      </div>
                      <div className="text-light-on-surface-variant mt-0.5">
                        {selectedPatient.historyLabDetail}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${
                        selectedPatient.historyLabTone === 'warning'
                          ? 'bg-light-warning-container text-light-on-warning-container'
                          : 'bg-light-success-container text-light-on-success-container'
                      }`}
                    >
                      {selectedPatient.historyLabBadge}
                    </span>
                  </div>
                </div>
              )}

              {/* Tab 3: Clinical Documentation */}
              {activeTab === 'documentation' && (
                <div className="flex flex-col gap-3">
                  <p className="text-[12px] text-light-on-surface-variant">
                    Structured clinical documentation sections (opens full SOAP
                    workflow in Clinical Records):
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[12px] font-medium">
                    {[
                      'Chief Complaint',
                      'History of Present Illness',
                      'Review of Systems',
                      'Physical Examination',
                      'Vital Signs',
                      'Assessment & Plan',
                    ].map((section) => (
                      <div
                        key={section}
                        className="p-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface"
                      >
                        {section}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    <span className="text-[12px] text-light-on-surface-variant">
                      Complete SOAP workflow handled in Clinical Records
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleClinicalRoute(
                          'clinical-records',
                          'Clinical Records (SOAP Notes)',
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4" aria-hidden="true" />
                      <span>Open Clinical Records (SOAP)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Clinical Actions Bar */}
              <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleClinicalRoute('clinical-records', 'SOAP Notes')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FilePlus2
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  <span>Add Clinical Notes</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleClinicalRoute('e-prescriptions', 'E-Prescriptions')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Pill
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  <span>Create Prescription</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleClinicalRoute('lab-imaging', 'Lab Requisition')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FlaskConical
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  <span>Request Lab Test</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleClinicalRoute('lab-imaging', 'Diagnostic Imaging')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <ScanLine
                    className="w-4 h-4 text-light-primary"
                    aria-hidden="true"
                  />
                  <span>Request Imaging</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCompleteOpen(true)}
                  disabled={
                    selectedPatient.status === 'Completed' ||
                    selectedPatient.status === 'Cancelled'
                  }
                  className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-success text-light-on-success text-[12px] font-medium hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Complete Consultation</span>
                </button>
              </div>
            </article>
          </section>

          {/* RIGHT: Optional AI Clinical Assistant Panel */}
          {aiPanelOpen && (
            <aside
              aria-label="AI Clinical Assistant"
              className="xl:col-span-3 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex flex-col gap-1.5 pb-2 border-b border-light-outline-variant">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles
                      className="w-4 h-4 text-light-primary shrink-0"
                      aria-hidden="true"
                    />
                    <h2 className="text-[14px] font-semibold text-light-on-surface">
                      AI Clinical Assistant
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiPanelOpen(false)}
                    aria-label="Collapse AI assistant"
                    className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="inline-block self-start px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
                  AI Draft · Clinician Review Required
                </span>
              </div>

              {/* AI Summary with Source Citations */}
              <div className="p-3 rounded bg-light-surface-container-low flex flex-col gap-2">
                <div className="text-[12px] font-medium text-light-on-surface">
                  History Summary (Draft)
                </div>
                <p className="text-[12px] text-light-on-surface leading-[18px]">
                  {selectedPatient.aiSummary}
                </p>
                <div className="text-[11px] text-light-on-surface-variant">
                  {selectedPatient.aiSources}
                </div>
              </div>

              {/* Missing Documentation & Uncertainty */}
              <div className="flex flex-col gap-1.5">
                <div className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wider">
                  Missing Documentation
                </div>
                <div className="p-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] text-light-on-surface flex items-center gap-2">
                  <Info
                    className="w-4 h-4 text-light-warning shrink-0"
                    aria-hidden="true"
                  />
                  <span>{selectedPatient.missingDocs[0]}</span>
                </div>
                <div className="p-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] text-light-on-surface flex items-center gap-2">
                  <HelpCircle
                    className="w-4 h-4 text-light-warning shrink-0"
                    aria-hidden="true"
                  />
                  <span>{selectedPatient.missingDocs[1]}</span>
                </div>
              </div>

              {/* Suggested Questions */}
              <div className="flex flex-col gap-1.5">
                <div className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wider">
                  Suggested Questions
                </div>
                <ul className="list-disc pl-4 text-[12px] text-light-on-surface-variant flex flex-col gap-1">
                  {selectedPatient.suggestedQuestions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              </div>

              {/* Draft Clinical Note Approval & Audit Trail */}
              <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-medium ${
                      isCurrentNoteApproved
                        ? 'text-light-success'
                        : 'text-light-warning'
                    }`}
                  >
                    {isCurrentNoteApproved
                      ? `Status: Approved by ${doctorName}`
                      : 'Status: Draft (Unapproved)'}
                  </span>
                  <button
                    type="button"
                    onClick={handleApproveAiDraft}
                    disabled={isCurrentNoteApproved}
                    className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    {isCurrentNoteApproved ? 'Approved' : 'Approve Draft'}
                  </button>
                </div>
                <p className="text-[11px] text-light-on-surface-variant">
                  AI cannot autonomously approve notes or submit prescriptions.
                </p>
                <div className="p-2 rounded bg-light-surface-container-low text-[11px] text-light-on-surface-variant">
                  {isCurrentNoteApproved
                    ? `Audit: Approved by ${doctorName} at ${approvedNotesByPid[selectedPatient.pid]} · Added to encounter record.`
                    : `Audit: Draft generated 10:02 AM · Awaiting ${doctorName} review.`}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Complete Consultation Confirmation Dialog */}
      {confirmCompleteOpen && selectedPatient && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmCompleteOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="w-6 h-6 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <h3
                  id="confirm-modal-title"
                  className="font-title text-[18px] font-semibold text-light-on-surface"
                >
                  Complete Consultation?
                </h3>
                <p className="text-[14px] text-light-on-surface-variant mt-1">
                  Confirm that clinical findings, documentation review, and
                  follow-up orders for{' '}
                  <strong className="text-light-on-surface">
                    {selectedPatient.name}
                  </strong>{' '}
                  are complete.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setConfirmCompleteOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmComplete}
                className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm &amp; Complete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
