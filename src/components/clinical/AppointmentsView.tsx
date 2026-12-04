import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CalendarOff,
  CheckCircle2,
  Download,
  UserCheck,
  UserX,
  X,
  XCircle,
} from 'lucide-react';
import {
  INITIAL_APPOINTMENTS,
  type AppointmentStatus,
  type DashboardAppointment,
  type DashboardPatient,
} from '../../data/dashboardData';
import {
  CLINICIAN_SCHEDULES,
  DEFAULT_APPOINTMENT_FILTERS,
  appointmentsToCsv,
  buildBookedAppointment,
  computeAppointmentStats,
  filterAppointments,
  getDoctorTimeSlots,
  hasAppointmentConflict,
  type AppointmentFilters,
} from '../../utils/appointmentManagement';

type AppointmentViewMode = 'list' | 'calendar' | 'schedule';
type AppointmentScreenState = 'default' | 'loading' | 'empty' | 'error';
type CalendarGranularity = 'daily' | 'weekly' | 'monthly';

interface AppointmentsViewProps {
  appointments: DashboardAppointment[];
  patients: DashboardPatient[];
  onUpdateAppointments: (
    updater: (prev: DashboardAppointment[]) => DashboardAppointment[],
  ) => void;
  onGoDashboard: () => void;
  onOpenRegistration: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

const STATUS_BADGE_MAP: Record<AppointmentStatus, string> = {
  Scheduled: 'bg-light-surface-container text-light-on-surface',
  Confirmed: 'bg-light-secondary-container text-light-on-secondary-container',
  'Checked In': 'bg-light-warning-container text-light-on-warning-container',
  'In Progress': 'bg-light-secondary-container text-light-on-secondary-container',
  Completed: 'bg-light-success-container text-light-on-success-container',
  Cancelled: 'bg-light-error-container text-light-on-error-container',
  'No-Show': 'bg-light-error-container text-light-on-error-container',
  Waiting: 'bg-light-warning-container text-light-on-warning-container',
};

const CALENDAR_DAYS = [
  { date: '2026-12-03', label: 'Thu · Dec 3' },
  { date: '2026-12-04', label: 'Fri · Dec 4' },
  { date: '2026-12-07', label: 'Mon · Dec 7' },
  { date: '2026-12-08', label: 'Tue · Dec 8' },
  { date: '2026-12-10', label: 'Thu · Dec 10' },
];

export function AppointmentsView({
  appointments,
  patients,
  onUpdateAppointments,
  onGoDashboard,
  onOpenRegistration,
  onOpenPatientProfile,
  onNotify,
}: AppointmentsViewProps) {
  const [viewMode, setViewMode] = useState<AppointmentViewMode>('list');
  const [calendarGranularity, setCalendarGranularity] =
    useState<CalendarGranularity>('weekly');
  const [screenState, setScreenState] =
    useState<AppointmentScreenState>('default');
  const [filters, setFilters] = useState<AppointmentFilters>(
    DEFAULT_APPOINTMENT_FILTERS,
  );
  const [bookingSuccessBanner, setBookingSuccessBanner] = useState(false);

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookPatientId, setBookPatientId] = useState('#MV-4821');
  const [bookPatientName, setBookPatientName] = useState('Hannah Abbott');
  const [bookPatientPhone, setBookPatientPhone] = useState('+1 (555) 204-8812');
  const [bookDepartment, setBookDepartment] = useState('Cardiology');
  const [bookDoctor, setBookDoctor] = useState('Dr. Elena Vance');
  const [bookDate, setBookDate] = useState('2026-12-03');
  const [bookType, setBookType] = useState('New Consultation');
  const [bookTime, setBookTime] = useState('10:00 AM');
  const [bookNotes, setBookNotes] = useState('');
  const [conflictWarning, setConflictWarning] = useState(false);
  const [bookingFormError, setBookingFormError] = useState('');

  // Cancellation Dialog State
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);

  const stats = useMemo(
    () => computeAppointmentStats(appointments, INITIAL_APPOINTMENTS),
    [appointments],
  );

  const filteredAppointments = useMemo(
    () => filterAppointments(appointments, filters),
    [appointments, filters],
  );

  const effectiveState: AppointmentScreenState =
    screenState === 'default' && filteredAppointments.length === 0
      ? 'empty'
      : screenState;

  const doctorSlots = useMemo(
    () => getDoctorTimeSlots(appointments, bookDoctor, bookDate),
    [appointments, bookDoctor, bookDate],
  );

  const updateFilter = <K extends keyof AppointmentFilters>(
    key: K,
    val: AppointmentFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: val }));
    if (screenState !== 'default') {
      setScreenState('default');
    }
  };

  const resetFilters = () => {
    setFilters(DEFAULT_APPOINTMENT_FILTERS);
    setScreenState('default');
  };

  const handleExportCsv = () => {
    const csv = appointmentsToCsv(filteredAppointments);
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'medvex-appointments.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback notification in headless contexts
    }
    onNotify(
      `Exported ${filteredAppointments.length} appointment${filteredAppointments.length === 1 ? '' : 's'} to CSV.`,
    );
  };

  const openBookingModal = (preset?: {
    doctor?: string;
    department?: string;
    date?: string;
    time?: string;
  }) => {
    const targetDoc = preset?.doctor ?? 'Dr. Elena Vance';
    const targetDept = preset?.department ?? 'Cardiology';
    const targetDate = preset?.date ?? '2026-12-03';
    const slotsForTarget = getDoctorTimeSlots(
      appointments,
      targetDoc,
      targetDate,
    );
    const firstOpen =
      slotsForTarget.find((s) => s.status === 'available')?.time ?? '10:00 AM';

    setBookDoctor(targetDoc);
    setBookDepartment(targetDept);
    setBookDate(targetDate);
    setBookTime(preset?.time ?? firstOpen);
    setBookNotes('');
    setConflictWarning(false);
    setBookingFormError('');
    setBookingModalOpen(true);
  };

  const handleCheckIn = (apptId: string) => {
    onUpdateAppointments((prev) =>
      prev.map((a) =>
        a.id === apptId ? { ...a, status: 'Checked In' } : a,
      ),
    );
    onNotify(`Marked ${apptId} as Checked In.`);
  };

  const confirmCancellation = () => {
    if (!pendingCancelId) return;
    const cancelledId = pendingCancelId;
    onUpdateAppointments((prev) =>
      prev.map((a) =>
        a.id === cancelledId ? { ...a, status: 'Cancelled' } : a,
      ),
    );
    setPendingCancelId(null);
    onNotify(`Appointment ${cancelledId} cancelled.`);
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !bookPatientId.trim() ||
      !bookPatientName.trim() ||
      !bookPatientPhone.trim() ||
      !bookDate.trim()
    ) {
      setBookingFormError('Please fill in patient ID, name, phone, and date.');
      return;
    }

    if (hasAppointmentConflict(appointments, bookDoctor, bookDate, bookTime)) {
      setConflictWarning(true);
      return;
    }

    const created = buildBookedAppointment(
      {
        patientId: bookPatientId,
        patientName: bookPatientName,
        patientPhone: bookPatientPhone,
        department: bookDepartment,
        doctor: bookDoctor,
        date: bookDate,
        time: bookTime,
        type: bookType,
        notes: bookNotes,
      },
      appointments,
    );

    onUpdateAppointments((prev) => [created, ...prev]);
    setBookingModalOpen(false);
    setConflictWarning(false);
    setBookingFormError('');
    setScreenState('default');
    setBookingSuccessBanner(true);
  };

  const getCalendarBadgeClass = (status: AppointmentStatus) => {
    switch (status) {
      case 'Completed':
        return 'bg-light-success-container text-light-on-success-container';
      case 'In Progress':
      case 'Confirmed':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'Checked In':
      case 'Waiting':
        return 'bg-light-warning-container text-light-on-warning-container';
      case 'Cancelled':
      case 'No-Show':
        return 'bg-light-error-container text-light-on-error-container';
      default:
        return 'bg-light-surface-container text-light-on-surface';
    }
  };

  const findLinkedPatient = (appt: DashboardAppointment) => {
    if (appt.pid) {
      const byId = patients.find((p) => p.id === appt.pid);
      if (byId) return byId;
    }
    return patients.find(
      (p) => p.name.toLowerCase() === appt.patient.toLowerCase(),
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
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
            <span className="text-light-on-surface">Appointments</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[32px] leading-[32px] sm:leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Appointment Management
            </h1>
            <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium whitespace-nowrap shrink-0">
              Demo data
            </span>
          </div>
          <p className="text-[14px] text-light-on-surface-variant">
            Schedule and manage patient appointments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={screenState}
            onChange={(e) =>
              setScreenState(e.target.value as AppointmentScreenState)
            }
            aria-label="Appointment view state"
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="default">State: Default</option>
            <option value="loading">State: Loading</option>
            <option value="empty">State: Empty</option>
            <option value="error">State: Error</option>
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium shadow-xs hover:bg-light-surface-container-low cursor-pointer"
          >
            <Download
              className="w-4 h-4 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => openBookingModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span>Book Appointment</span>
          </button>
        </div>
      </section>

      {/* Booking Success Toast Banner */}
      {bookingSuccessBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-3.5 rounded-md border border-light-success/30 bg-light-success-container text-light-on-success-container"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2
              className="w-5 h-5 text-light-success shrink-0"
              aria-hidden="true"
            />
            <span className="text-[13px] font-medium">
              Appointment confirmed. Confirmation notification sent via SMS &amp;
              Email.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBookingSuccessBanner(false)}
            aria-label="Dismiss confirmation"
            className="w-7 h-7 rounded hover:bg-light-success/10 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Appointment Statistics (5 Cards) */}
      <section
        aria-label="Appointment statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Total Today
            </span>
            <Calendar className="w-4 h-4 text-light-primary" aria-hidden="true" />
          </div>
          <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {stats.totalToday}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Scheduled
            </span>
            <CalendarDays
              className="w-4 h-4 text-light-primary"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {stats.scheduled}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Completed
            </span>
            <CheckCircle2
              className="w-4 h-4 text-light-success"
              aria-hidden="true"
            />
          </div>
          <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {stats.completed}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Cancelled
            </span>
            <XCircle className="w-4 h-4 text-light-error" aria-hidden="true" />
          </div>
          <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {stats.cancelled}
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              No-Show
            </span>
            <UserX className="w-4 h-4 text-light-warning" aria-hidden="true" />
          </div>
          <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
            {stats.noShow}
          </span>
        </article>
      </section>

      {/* Search & Filters */}
      <section
        aria-label="Search and filters"
        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
          <div className="md:col-span-4 flex flex-col gap-1">
            <label
              htmlFor="appt-search"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Search
            </label>
            <input
              id="appt-search"
              type="search"
              value={filters.query}
              onChange={(e) => updateFilter('query', e.target.value)}
              placeholder="Patient, ID, Appointment ID, doctor, phone..."
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="appt-filter-status"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Status
            </label>
            <select
              id="appt-filter-status"
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Checked In">Checked In</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No-Show">No-Show</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="appt-filter-dept"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Department
            </label>
            <select
              id="appt-filter-dept"
              value={filters.department}
              onChange={(e) => updateFilter('department', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All</option>
              <option value="Cardiology">Cardiology</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Neurology">Neurology</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="appt-filter-type"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Type
            </label>
            <select
              id="appt-filter-type"
              value={filters.type}
              onChange={(e) => updateFilter('type', e.target.value)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All types</option>
              <option value="New Consultation">New Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Routine Check-up">Routine Check-up</option>
              <option value="Specialist Consultation">
                Specialist Consultation
              </option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setScreenState('default')}
              className="px-3 py-2 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      </section>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Appointment views"
          className="inline-flex rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-1"
        >
          {(
            [
              { id: 'list', label: 'List View' },
              { id: 'calendar', label: 'Calendar View' },
              { id: 'schedule', label: 'Doctor Schedule' },
            ] as const
          ).map((tab) => {
            const active = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(tab.id)}
                className={`px-3.5 py-1.5 rounded text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error State */}
      {effectiveState === 'error' && (
        <section
          role="alert"
          className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle
              className="w-5 h-5 text-light-error shrink-0"
              aria-hidden="true"
            />
            <span className="text-[14px]">
              Unable to load appointments. Please try again.
            </span>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-[12px] font-medium cursor-pointer"
          >
            Retry
          </button>
        </section>
      )}

      {/* Loading State */}
      {effectiveState === 'loading' && (
        <section
          aria-busy="true"
          aria-label="Loading appointments"
          className="flex flex-col gap-3"
        >
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
        </section>
      )}

      {/* Empty State */}
      {effectiveState === 'empty' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-12 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-md bg-light-surface-container-low flex items-center justify-center text-light-primary">
            <CalendarOff className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
            No appointments found
          </h2>
          <p className="text-[14px] text-light-on-surface-variant">
            No appointments match the current search or filter criteria.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded border border-light-outline-variant text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
          >
            Reset Filters
          </button>
        </section>
      )}

      {/* Default View Content */}
      {effectiveState === 'default' && (
        <div className="flex flex-col gap-4">
          {/* List View */}
          {viewMode === 'list' && (
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-xs">
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-[12px] whitespace-nowrap">
                      <th className="py-3 px-4 font-medium">Appt ID</th>
                      <th className="py-3 px-3 font-medium">Patient</th>
                      <th className="py-3 px-3 font-medium">Doctor</th>
                      <th className="py-3 px-3 font-medium">Department</th>
                      <th className="py-3 px-3 font-medium">Date &amp; Time</th>
                      <th className="py-3 px-3 font-medium">Type</th>
                      <th className="py-3 px-3 font-medium">Status</th>
                      <th className="py-3 px-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant text-[14px]">
                    {filteredAppointments.map((a) => {
                      const linkedPatient = findLinkedPatient(a);
                      const badgeClass =
                        STATUS_BADGE_MAP[a.status] ??
                        'bg-light-surface-container text-light-on-surface';
                      return (
                        <tr
                          key={a.id}
                          className="hover:bg-light-surface-container-low/70 transition-colors"
                        >
                          <td className="py-3 px-4 font-medium tabular-nums whitespace-nowrap">
                            {a.id}
                          </td>
                          <td className="py-3 px-3">
                            {linkedPatient ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenPatientProfile(linkedPatient.id)
                                }
                                className="text-left group cursor-pointer"
                              >
                                <div className="font-medium text-light-on-surface group-hover:text-light-primary group-hover:underline">
                                  {a.patient}
                                </div>
                                <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                                  {a.pid ?? linkedPatient.id}
                                </div>
                              </button>
                            ) : (
                              <div>
                                <div className="font-medium text-light-on-surface">
                                  {a.patient}
                                </div>
                                {a.pid && (
                                  <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                                    {a.pid}
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 text-light-on-surface-variant whitespace-nowrap">
                            {a.doctor}
                          </td>
                          <td className="py-3 px-3 text-light-on-surface-variant whitespace-nowrap">
                            {a.department}
                          </td>
                          <td className="py-3 px-3 tabular-nums whitespace-nowrap">
                            <div className="text-light-on-surface">
                              {a.date ?? '2026-12-03'}
                            </div>
                            <div className="text-[12px] text-light-on-surface-variant">
                              {a.time}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-light-on-surface-variant whitespace-nowrap">
                            {a.type ?? 'Routine Check-up'}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${badgeClass}`}
                            >
                              {a.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleCheckIn(a.id)}
                                disabled={
                                  a.status === 'Checked In' ||
                                  a.status === 'Completed' ||
                                  a.status === 'Cancelled'
                                }
                                title={`Mark ${a.id} Checked In`}
                                aria-label={`Mark ${a.id} (${a.patient}) Checked In`}
                                className="w-8 h-8 rounded hover:bg-light-surface-container text-light-primary inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <UserCheck
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingCancelId(a.id)}
                                disabled={
                                  a.status === 'Completed' ||
                                  a.status === 'Cancelled'
                                }
                                title={`Cancel ${a.id}`}
                                aria-label={`Cancel appointment ${a.id} (${a.patient})`}
                                className="w-8 h-8 rounded hover:bg-light-error-container text-light-error inline-flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <XCircle
                                  className="w-4 h-4"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Compact Cards */}
              <div className="md:hidden divide-y divide-light-outline-variant">
                {filteredAppointments.map((a) => {
                  const badgeClass =
                    STATUS_BADGE_MAP[a.status] ??
                    'bg-light-surface-container text-light-on-surface';
                  return (
                    <div key={a.id} className="p-4 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-medium text-light-on-surface">
                            {a.patient}
                          </div>
                          <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                            {a.id} · {a.pid ?? 'Registry'} · {a.type ?? 'Visit'}
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${badgeClass}`}
                        >
                          {a.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px] text-light-on-surface-variant">
                        <span>
                          {a.doctor} ({a.department})
                        </span>
                        <span className="tabular-nums">
                          {a.date ?? '2026-12-03'} · {a.time}
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handleCheckIn(a.id)}
                          disabled={
                            a.status === 'Checked In' ||
                            a.status === 'Completed' ||
                            a.status === 'Cancelled'
                          }
                          className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium text-light-primary disabled:opacity-40 cursor-pointer"
                        >
                          Check In
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingCancelId(a.id)}
                          disabled={
                            a.status === 'Completed' ||
                            a.status === 'Cancelled'
                          }
                          className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium disabled:opacity-40 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Calendar View */}
          {viewMode === 'calendar' && (
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  December 2026 · Schedule Calendar
                </h2>
                <div className="inline-flex rounded border border-light-outline-variant p-0.5 text-[11px] font-medium">
                  {(
                    [
                      { id: 'daily', label: 'Daily' },
                      { id: 'weekly', label: 'Weekly' },
                      { id: 'monthly', label: 'Monthly' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setCalendarGranularity(g.id)}
                      className={`px-2.5 py-1 rounded cursor-pointer ${
                        calendarGranularity === g.id
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {calendarGranularity === 'daily' && (
                <div className="p-4 rounded border border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-light-on-surface">
                      Thu · Dec 3, 2026
                    </span>
                    <button
                      type="button"
                      onClick={() => openBookingModal({ date: '2026-12-03' })}
                      className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                    >
                      + Add slot on Dec 3
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {filteredAppointments
                      .filter((a) => (a.date ?? '2026-12-03') === '2026-12-03')
                      .map((a) => (
                        <div
                          key={a.id}
                          className={`p-3 rounded text-[12px] flex items-center justify-between gap-2 ${getCalendarBadgeClass(
                            a.status,
                          )}`}
                        >
                          <div>
                            <div className="font-medium tabular-nums">
                              {a.time} · {a.patient}
                            </div>
                            <div className="opacity-85">
                              {a.doctor} · {a.department}
                            </div>
                          </div>
                          <span className="font-medium">{a.status}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {calendarGranularity === 'weekly' && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                  {CALENDAR_DAYS.map((day, idx) => {
                    const dayItems = filteredAppointments.filter(
                      (a) => (a.date ?? '2026-12-03') === day.date,
                    );
                    return (
                      <div
                        key={day.date}
                        className={`p-3 rounded border border-light-outline-variant flex flex-col gap-2 ${
                          idx === 0
                            ? 'bg-light-surface-container-low'
                            : 'bg-light-surface-container-lowest'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-medium text-light-on-surface">
                            {day.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => openBookingModal({ date: day.date })}
                            className="text-[11px] font-medium text-light-primary hover:underline cursor-pointer"
                          >
                            + Book
                          </button>
                        </div>
                        {dayItems.length > 0 ? (
                          dayItems.map((item) => (
                            <div
                              key={item.id}
                              className={`p-2 rounded text-[12px] tabular-nums ${getCalendarBadgeClass(
                                item.status,
                              )}`}
                            >
                              {item.time} · {item.patient} ({item.status})
                            </div>
                          ))
                        ) : (
                          <span className="text-[12px] text-light-on-surface-variant">
                            Open availability
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {calendarGranularity === 'monthly' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {[
                    '2026-12-01',
                    '2026-12-02',
                    '2026-12-03',
                    '2026-12-04',
                    '2026-12-07',
                    '2026-12-08',
                    '2026-12-10',
                  ].map((dateStr) => {
                    const count = filteredAppointments.filter(
                      (a) => (a.date ?? '2026-12-03') === dateStr,
                    ).length;
                    return (
                      <button
                        key={dateStr}
                        type="button"
                        onClick={() => openBookingModal({ date: dateStr })}
                        className="p-3 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-left flex flex-col gap-1 cursor-pointer"
                      >
                        <span className="text-[12px] font-medium text-light-on-surface tabular-nums">
                          {dateStr}
                        </span>
                        <span className="text-[11px] text-light-on-surface-variant tabular-nums">
                          {count > 0
                            ? `${count} visit${count === 1 ? '' : 's'}`
                            : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* Doctor Schedule View */}
          {viewMode === 'schedule' && (
            <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                Doctor Availability · Thursday, Dec 3, 2026
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {CLINICIAN_SCHEDULES.map((doc) => (
                  <article
                    key={doc.doctor}
                    className="p-4 rounded border border-light-outline-variant flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-[16px] font-semibold text-light-on-surface">
                        {doc.doctor}
                      </span>
                      <span className="text-[11px] font-medium text-light-on-surface-variant">
                        {doc.department}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                      {doc.slots.map((slot) => {
                        if (slot.kind !== 'open') {
                          return (
                            <span
                              key={slot.time}
                              className="px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface-variant tabular-nums"
                            >
                              {slot.time} {slot.label}
                            </span>
                          );
                        }
                        const isBooked = appointments.some(
                          (a) =>
                            a.status !== 'Cancelled' &&
                            a.doctor === doc.doctor &&
                            (a.date ?? '2026-12-03') === '2026-12-03' &&
                            a.time === slot.time,
                        );
                        if (isBooked) {
                          return (
                            <span
                              key={slot.time}
                              className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container tabular-nums"
                            >
                              {slot.time} Booked
                            </span>
                          );
                        }
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() =>
                              openBookingModal({
                                doctor: doc.doctor,
                                department: doc.department,
                                date: '2026-12-03',
                                time: slot.time,
                              })
                            }
                            className="px-2.5 py-1 rounded bg-light-success-container text-light-on-success-container hover:opacity-90 cursor-pointer tabular-nums"
                          >
                            {slot.time} Available
                          </button>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Book Appointment Modal */}
      {bookingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBookingModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40 overflow-y-auto"
        >
          <div className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4 my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
              <h2
                id="booking-modal-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                Book Appointment
              </h2>
              <button
                type="button"
                onClick={() => setBookingModalOpen(false)}
                aria-label="Close booking modal"
                className="w-8 h-8 rounded hover:bg-light-surface-container-low inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {conflictWarning && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container text-[12px]"
              >
                <CalendarOff
                  className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  This time slot is already booked or falls during the
                  doctor&apos;s break period. Please select an available slot to
                  prevent double booking.
                </span>
              </div>
            )}

            <form
              onSubmit={handleBookingSubmit}
              className="flex flex-col gap-4 text-[13px]"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-light-on-surface">
                    Patient
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingModalOpen(false);
                      onOpenRegistration();
                    }}
                    className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                  >
                    New patient? Register Patient
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    id="book-patient-id"
                    type="text"
                    aria-label="Patient ID"
                    placeholder="Patient ID (#MV-4821)"
                    value={bookPatientId}
                    onChange={(e) => setBookPatientId(e.target.value)}
                    required
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest tabular-nums focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                  <input
                    id="book-patient-name"
                    type="text"
                    aria-label="Patient Name"
                    placeholder="Patient Name"
                    value={bookPatientName}
                    onChange={(e) => setBookPatientName(e.target.value)}
                    required
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                  <input
                    id="book-patient-phone"
                    type="tel"
                    aria-label="Contact Number"
                    placeholder="Contact Number"
                    value={bookPatientPhone}
                    onChange={(e) => setBookPatientPhone(e.target.value)}
                    required
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest tabular-nums focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="book-dept"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Department
                  </label>
                  <select
                    id="book-dept"
                    value={bookDepartment}
                    onChange={(e) => setBookDepartment(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="book-doctor"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Doctor
                  </label>
                  <select
                    id="book-doctor"
                    value={bookDoctor}
                    onChange={(e) => {
                      setBookDoctor(e.target.value);
                      setConflictWarning(false);
                    }}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="Dr. Elena Vance">Dr. Elena Vance</option>
                    <option value="Dr. Julian Brooks">Dr. Julian Brooks</option>
                    <option value="Dr. Priya Nair">Dr. Priya Nair</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="book-date"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Appointment Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    value={bookDate}
                    onChange={(e) => {
                      setBookDate(e.target.value);
                      setConflictWarning(false);
                    }}
                    required
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest tabular-nums focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="book-type"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Appointment Type
                  </label>
                  <select
                    id="book-type"
                    value={bookType}
                    onChange={(e) => setBookType(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="New Consultation">New Consultation</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Routine Check-up">Routine Check-up</option>
                    <option value="Specialist Consultation">
                      Specialist Consultation
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-light-on-surface">
                  Available Time Slots (30 min)
                </span>
                <div className="flex flex-wrap gap-2">
                  {doctorSlots.map((slot) => {
                    if (slot.status === 'booked') {
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setConflictWarning(true)}
                          className="px-3 py-1.5 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container text-[12px] font-medium cursor-pointer tabular-nums"
                        >
                          {slot.label}
                        </button>
                      );
                    }
                    if (slot.status === 'break') {
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          onClick={() => setConflictWarning(true)}
                          className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant text-[12px] font-medium cursor-pointer tabular-nums"
                        >
                          {slot.label}
                        </button>
                      );
                    }
                    const selected = bookTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => {
                          setConflictWarning(false);
                          setBookTime(slot.time);
                        }}
                        className={`px-3 py-1.5 rounded border text-[12px] font-medium cursor-pointer tabular-nums ${
                          selected
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="book-reason"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Reason / Notes (Administrative)
                </label>
                <textarea
                  id="book-reason"
                  rows={2}
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                  placeholder="Scheduling reason or administrative notes"
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                />
              </div>

              {bookingFormError && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                >
                  {bookingFormError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  Confirm Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Dialog */}
      {pendingCancelId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingCancelId(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <h2
              id="cancel-dialog-title"
              className="font-title text-[18px] font-semibold text-light-on-surface"
            >
              Cancel this appointment?
            </h2>
            <p className="text-[14px] text-light-on-surface-variant">
              The patient and assigned clinician will be notified of the
              cancellation.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingCancelId(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                onClick={confirmCancellation}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
