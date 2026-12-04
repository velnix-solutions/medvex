import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  UserCheck,
  UserPlus,
  UserSearch,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { INITIAL_PATIENTS, type DashboardPatient } from '../../data/dashboardData';
import {
  DEFAULT_PATIENT_FILTERS,
  computePatientStats,
  filterPatients,
  getInitials,
  normalizePatientIdNumber,
  paginatePatients,
  patientsToCsv,
  sortPatients,
  type PatientFilters,
  type PatientSortField,
} from '../../utils/patientDirectory';

type PatientViewState = 'default' | 'loading' | 'empty' | 'error';

interface PatientsViewProps {
  patients: DashboardPatient[];
  onUpdatePatients: (updater: (prev: DashboardPatient[]) => DashboardPatient[]) => void;
  onGoDashboard: () => void;
  onNotify: (message: string) => void;
  onBookAppointmentForPatient?: (patientName: string, doctor: string) => void;
  onOpenProfile?: (patientId: string) => void;
  onOpenRegistration?: () => void;
}

interface PatientFormState {
  name: string;
  age: string;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  email: string;
  department: string;
  doctor: string;
  status: 'Outpatient' | 'Inpatient' | 'Observation';
}

const EMPTY_FORM: PatientFormState = {
  name: '',
  age: '',
  gender: 'Female',
  phone: '',
  email: '',
  department: 'Cardiology',
  doctor: 'Dr. Elena Vance',
  status: 'Outpatient',
};

export function PatientsView({
  patients,
  onUpdatePatients,
  onGoDashboard,
  onNotify,
  onBookAppointmentForPatient,
  onOpenProfile,
  onOpenRegistration,
}: PatientsViewProps) {
  const [viewState, setViewState] = useState<PatientViewState>('default');
  const [filters, setFilters] = useState<PatientFilters>(DEFAULT_PATIENT_FILTERS);
  const [sortField, setSortField] = useState<PatientSortField>('id');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(5);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  // Confirmation dialog state (single patient ID or 'BULK')
  const [pendingDeactivateTarget, setPendingDeactivateTarget] = useState<string | null>(
    null,
  );

  // Profile drawer / modal
  const [viewingPatientId, setViewingPatientId] = useState<string | null>(null);

  // Add / Edit modal
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null);
  const [formState, setFormState] = useState<PatientFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string>('');

  const stats = useMemo(
    () => computePatientStats(patients, INITIAL_PATIENTS),
    [patients],
  );

  const filteredPatients = useMemo(
    () => filterPatients(patients, filters),
    [patients, filters],
  );

  const sortedPatients = useMemo(
    () => sortPatients(filteredPatients, sortField, sortAsc),
    [filteredPatients, sortField, sortAsc],
  );

  const pagination = useMemo(
    () => paginatePatients(sortedPatients, currentPage, rowsPerPage),
    [sortedPatients, currentPage, rowsPerPage],
  );

  const viewingPatient = useMemo(
    () => patients.find((p) => p.id === viewingPatientId) ?? null,
    [patients, viewingPatientId],
  );

  const effectiveViewState: PatientViewState =
    viewState === 'default' && filteredPatients.length === 0 ? 'empty' : viewState;

  const allFilteredSelected =
    filteredPatients.length > 0 &&
    filteredPatients.every((p) => selectedIds.has(p.id));

  const updateFilter = <K extends keyof PatientFilters>(
    key: K,
    value: PatientFilters[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
    if (viewState !== 'default') {
      setViewState('default');
    }
  };

  const resetFilters = () => {
    setFilters(DEFAULT_PATIENT_FILTERS);
    setCurrentPage(1);
    setViewState('default');
  };

  const handleSort = (field: PatientSortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
    setCurrentPage(1);
  };

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredPatients.map((p) => p.id)));
    }
  };

  const toggleRowSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExportCsv = () => {
    const csvContent = patientsToCsv(sortedPatients);
    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'medvex-patients.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback notification even if Blob download is blocked in headless context
    }
    onNotify(
      `Exported ${sortedPatients.length} patient record${sortedPatients.length === 1 ? '' : 's'} to CSV.`,
    );
  };

  const openCreateModal = () => {
    setFormMode('create');
    setEditingPatientId(null);
    setFormState(EMPTY_FORM);
    setFormError('');
  };

  const openEditModal = (patient: DashboardPatient) => {
    setFormMode('edit');
    setEditingPatientId(patient.id);
    setFormState({
      name: patient.name,
      age: String(patient.age),
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      department: patient.department,
      doctor: patient.doctor,
      status: patient.status,
    });
    setFormError('');
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const parsedAge = Number(formState.age);
    const trimmedPhone = formState.phone.trim();
    const trimmedEmail = formState.email.trim();

    if (!trimmedName) {
      setFormError('Patient full name is required.');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 0 || parsedAge > 125 || formState.age.trim() === '') {
      setFormError('Please enter a valid patient age between 0 and 125.');
      return;
    }
    if (!trimmedPhone) {
      setFormError('Contact phone number is required.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setFormError('Please enter a valid contact email address.');
      return;
    }

    if (formMode === 'create') {
      const maxIdNum = patients.reduce(
        (max, p) => Math.max(max, normalizePatientIdNumber(p.id)),
        4821,
      );
      const nextId = `#MV-${maxIdNum + 1}`;
      const created: DashboardPatient = {
        id: nextId,
        name: trimmedName,
        initials: getInitials(trimmedName),
        age: Math.round(parsedAge),
        gender: formState.gender,
        phone: trimmedPhone,
        email: trimmedEmail,
        registered: 'Dec 03, 2026',
        regDate: '2026-12-03',
        lastVisit: '2026-12-03',
        doctor: formState.doctor,
        department: formState.department,
        status: formState.status,
        recordStatus: 'Active',
      };
      onUpdatePatients((prev) => [created, ...prev]);
      setCurrentPage(1);
      setViewState('default');
      setFormMode(null);
      onNotify(`Patient ${created.name} (${created.id}) registered.`);
      return;
    }

    if (formMode === 'edit' && editingPatientId) {
      onUpdatePatients((prev) =>
        prev.map((p) =>
          p.id === editingPatientId
            ? {
                ...p,
                name: trimmedName,
                initials: getInitials(trimmedName),
                age: Math.round(parsedAge),
                gender: formState.gender,
                phone: trimmedPhone,
                email: trimmedEmail,
                department: formState.department,
                doctor: formState.doctor,
                status: formState.status,
              }
            : p,
        ),
      );
      setFormMode(null);
      onNotify(`Updated patient record for ${trimmedName}.`);
    }
  };

  const confirmDeactivate = () => {
    if (!pendingDeactivateTarget) return;

    if (pendingDeactivateTarget === 'BULK') {
      const count = selectedIds.size;
      onUpdatePatients((prev) =>
        prev.map((p) =>
          selectedIds.has(p.id) ? { ...p, recordStatus: 'Inactive' } : p,
        ),
      );
      setSelectedIds(new Set());
      setPendingDeactivateTarget(null);
      onNotify(`Marked ${count} patient record${count === 1 ? '' : 's'} as Inactive.`);
      return;
    }

    const target = patients.find((p) => p.id === pendingDeactivateTarget);
    onUpdatePatients((prev) =>
      prev.map((p) =>
        p.id === pendingDeactivateTarget ? { ...p, recordStatus: 'Inactive' } : p,
      ),
    );
    setPendingDeactivateTarget(null);
    if (target) {
      onNotify(`Marked ${target.name} (${target.id}) as Inactive.`);
    }
  };

  const handleReactivate = (patient: DashboardPatient) => {
    onUpdatePatients((prev) =>
      prev.map((p) =>
        p.id === patient.id ? { ...p, recordStatus: 'Active' } : p,
      ),
    );
    onNotify(`Reactivated patient record for ${patient.name} (${patient.id}).`);
  };

  const renderSortIcon = (field: PatientSortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />;
    }
    return sortAsc ? (
      <ArrowUp className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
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
            <span className="text-light-on-surface">Patients</span>
          </nav>
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[30px] leading-[36px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Patient List
            </h1>
            <span className="text-[12px] text-light-on-surface-variant">
              · Demo data
            </span>
          </div>
          <p className="text-[14px] text-light-on-surface-variant">
            Manage and access patient records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={viewState}
            onChange={(e) => setViewState(e.target.value as PatientViewState)}
            aria-label="Patient list view state"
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
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium shadow-xs hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenRegistration) onOpenRegistration();
              else openCreateModal();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add New Patient</span>
          </button>
        </div>
      </section>

      {/* Patient Statistics */}
      <section
        aria-label="Patient statistics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Total Patients
            </span>
            <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
              {stats.total.toLocaleString()}
            </span>
          </div>
          <span className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Active Patients
            </span>
            <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
              {stats.active.toLocaleString()}
            </span>
          </div>
          <span className="w-10 h-10 rounded bg-light-success-container text-light-on-success-container flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              New This Month
            </span>
            <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
              {stats.newThisMonth.toLocaleString()}
            </span>
          </div>
          <span className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>

        <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              Inactive Patients
            </span>
            <span className="font-headline text-[28px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
              {stats.inactive.toLocaleString()}
            </span>
          </div>
          <span className="w-10 h-10 rounded bg-light-surface-container text-light-on-surface-variant flex items-center justify-center shrink-0">
            <UserX className="w-5 h-5" aria-hidden="true" />
          </span>
        </article>
      </section>

      {/* Search and Multi-Filter Controls */}
      <section
        aria-label="Search and filters"
        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
          <div className="md:col-span-4 flex flex-col gap-1">
            <label
              htmlFor="patient-search"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Search patients
            </label>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="patient-search"
                type="search"
                value={filters.query}
                onChange={(e) => updateFilter('query', e.target.value)}
                placeholder="Name, Patient ID, phone, or email..."
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              />
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="filter-status"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="filter-gender"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Gender
            </label>
            <select
              id="filter-gender"
              value={filters.gender}
              onChange={(e) => updateFilter('gender', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All genders</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="filter-age"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Age range
            </label>
            <select
              id="filter-age"
              value={filters.ageRange}
              onChange={(e) => updateFilter('ageRange', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All ages</option>
              <option value="0-17">0–17 yrs</option>
              <option value="18-45">18–45 yrs</option>
              <option value="46-65">46–65 yrs</option>
              <option value="65+">65+ yrs</option>
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="filter-department"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Department
            </label>
            <select
              id="filter-department"
              value={filters.department}
              onChange={(e) => updateFilter('department', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All departments</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Pediatrics">Pediatrics</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end pt-3 border-t border-light-outline-variant">
          <div className="sm:col-span-3 flex flex-col gap-1">
            <label
              htmlFor="filter-doctor"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Assigned doctor
            </label>
            <select
              id="filter-doctor"
              value={filters.doctor}
              onChange={(e) => updateFilter('doctor', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="">All doctors</option>
              <option value="Dr. Elena Vance">Dr. Elena Vance</option>
              <option value="Dr. Julian Brooks">Dr. Julian Brooks</option>
              <option value="Dr. Priya Nair">Dr. Priya Nair</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-col gap-1">
            <label
              htmlFor="filter-reg-date"
              className="text-[12px] font-medium text-light-on-surface"
            >
              Registration date
            </label>
            <input
              id="filter-reg-date"
              type="date"
              value={filters.regDate}
              onChange={(e) => updateFilter('regDate', e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div className="sm:col-span-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentPage(1);
                setViewState('default');
              }}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </section>

      {/* Error State */}
      {effectiveViewState === 'error' && (
        <section
          role="alert"
          className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-6 h-6 text-light-error shrink-0"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-[16px] font-semibold">
                Unable to load patient directory
              </h2>
              <p className="text-[14px]">
                There was a problem retrieving patient records. Please try again.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </section>
      )}

      {/* Loading Skeleton State */}
      {effectiveViewState === 'loading' && (
        <section
          className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3"
          aria-busy="true"
          aria-label="Loading patient directory"
        >
          <div className="h-10 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
          <div className="h-12 rounded bg-light-surface-container animate-pulse" />
        </section>
      )}

      {/* Empty / No Matching Patients State */}
      {effectiveViewState === 'empty' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-12 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-md bg-light-surface-container-low flex items-center justify-center text-light-primary">
            <UserSearch className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
            No matching patients found
          </h2>
          <p className="text-[14px] text-light-on-surface-variant max-w-md">
            Adjust your search query or reset the active filters to view all patient
            records.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
          >
            Reset Filters
          </button>
        </section>
      )}

      {/* Default Patient Directory Table & Mobile Cards */}
      {effectiveViewState === 'default' && (
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-xs flex flex-col">
          {/* Bulk Selection Bar */}
          {selectedIds.size > 0 && (
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-light-surface-container-low border-b border-light-outline-variant">
              <span className="text-[12px] font-medium text-light-primary tabular-nums">
                {selectedIds.size}{' '}
                {selectedIds.size === 1 ? 'patient selected' : 'patients selected'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="px-2.5 py-1 rounded text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container cursor-pointer"
                >
                  Clear selection
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeactivateTarget('BULK')}
                  className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium hover:opacity-90 cursor-pointer"
                >
                  Deactivate selected
                </button>
              </div>
            </div>
          )}

          {/* Desktop / Tablet Data Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-[12px] whitespace-nowrap">
                  <th className="py-3 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all patients"
                      className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-2 focus:ring-light-primary/30 cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('id')}
                      className="inline-flex items-center gap-1 font-medium whitespace-nowrap hover:text-light-on-surface cursor-pointer"
                    >
                      <span>Patient ID</span>
                      {renderSortIcon('id')}
                    </button>
                  </th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 font-medium whitespace-nowrap hover:text-light-on-surface cursor-pointer"
                    >
                      <span>Patient Name</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium">Age / Gender</th>
                  <th className="py-3 px-3 font-medium">Contact</th>
                  <th className="py-3 px-3 font-medium">Assigned Doctor</th>
                  <th className="py-3 px-3">
                    <button
                      type="button"
                      onClick={() => handleSort('lastVisit')}
                      className="inline-flex items-center gap-1 font-medium whitespace-nowrap hover:text-light-on-surface cursor-pointer"
                    >
                      <span>Last Visit</span>
                      {renderSortIcon('lastVisit')}
                    </button>
                  </th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 pl-3 pr-4 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-[14px]">
                {pagination.items.map((p) => {
                  const isChecked = selectedIds.has(p.id);
                  const isActive = p.recordStatus === 'Active';
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-light-surface-container-low/70 transition-colors"
                    >
                      <td className="py-3 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleRowSelection(p.id)}
                          aria-label={`Select ${p.name}`}
                          className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-2 focus:ring-light-primary/30 cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-3 font-mono text-[13px] font-medium text-light-on-surface tabular-nums whitespace-nowrap">
                        {p.id}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-light-surface-container text-light-primary text-[12px] font-medium flex items-center justify-center shrink-0">
                            {p.initials}
                          </span>
                          <div className="flex flex-col">
                            <span className="font-medium text-light-on-surface">
                              {p.name}
                            </span>
                            <span className="text-[11px] text-light-on-surface-variant">
                              {p.department}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {p.age} / {p.gender}
                      </td>
                      <td className="py-3 px-3 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {p.phone}
                      </td>
                      <td className="py-3 px-3 text-light-on-surface-variant whitespace-nowrap">
                        {p.doctor}
                      </td>
                      <td className="py-3 px-3 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {p.lastVisit}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${
                            isActive
                              ? 'bg-light-success-container text-light-on-success-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {p.recordStatus}
                        </span>
                      </td>
                      <td className="py-3 pl-3 pr-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (onOpenProfile) onOpenProfile(p.id);
                              else setViewingPatientId(p.id);
                            }}
                            aria-label={`View profile for ${p.name}`}
                            title="View profile"
                            className="w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary inline-flex items-center justify-center cursor-pointer"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Edit ${p.name}`}
                            title="Edit patient"
                            className="w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary inline-flex items-center justify-center cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          {isActive ? (
                            <button
                              type="button"
                              onClick={() => setPendingDeactivateTarget(p.id)}
                              aria-label={`Deactivate ${p.name}`}
                              title="Deactivate patient"
                              className="w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container inline-flex items-center justify-center cursor-pointer"
                            >
                              <UserX className="w-4 h-4" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReactivate(p)}
                              aria-label={`Reactivate ${p.name}`}
                              title="Reactivate patient"
                              className="w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-success-container hover:text-light-on-success-container inline-flex items-center justify-center cursor-pointer"
                            >
                              <RotateCcw className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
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
            {pagination.items.map((p) => {
              const isChecked = selectedIds.has(p.id);
              const isActive = p.recordStatus === 'Active';
              return (
                <div key={p.id} className="p-4 flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleRowSelection(p.id)}
                        aria-label={`Select ${p.name}`}
                        className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-2 focus:ring-light-primary/30 cursor-pointer"
                      />
                      <span className="w-8 h-8 rounded-full bg-light-surface-container text-light-primary text-[12px] font-medium flex items-center justify-center shrink-0">
                        {p.initials}
                      </span>
                      <div>
                        <div className="font-medium text-light-on-surface">
                          {p.name}
                        </div>
                        <div className="text-[12px] text-light-on-surface-variant tabular-nums">
                          {p.id} · {p.age} / {p.gender}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${
                        isActive
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {p.recordStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[12px] text-light-on-surface-variant">
                    <span>{p.doctor}</span>
                    <span className="tabular-nums">{p.phone}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenProfile) onOpenProfile(p.id);
                        else setViewingPatientId(p.id);
                      }}
                      className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Edit
                    </button>
                    {isActive ? (
                      <button
                        type="button"
                        onClick={() => setPendingDeactivateTarget(p.id)}
                        className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container text-[12px] font-medium cursor-pointer"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleReactivate(p)}
                        className="px-2.5 py-1 rounded bg-light-success-container text-light-on-success-container text-[12px] font-medium cursor-pointer"
                      >
                        Reactivate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination & Rows-per-page */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 border-t border-light-outline-variant">
            <div className="flex items-center gap-2 text-[12px] text-light-on-surface-variant">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-medium"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
              <span className="tabular-nums ml-2">
                Showing {pagination.startIndex}–{pagination.endIndex} of{' '}
                {sortedPatients.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={pagination.currentPage <= 1}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:cursor-not-allowed cursor-pointer"
              >
                Previous
              </button>
              <span className="px-2 text-[12px] font-medium text-light-on-surface tabular-nums">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                disabled={pagination.currentPage >= pagination.totalPages}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low disabled:bg-light-surface-container disabled:text-light-on-surface-variant disabled:cursor-not-allowed cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Deactivate Confirmation Dialog */}
      {pendingDeactivateTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-deactivate-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingDeactivateTarget(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                <UserX className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2
                  id="confirm-deactivate-title"
                  className="font-title text-[18px] font-semibold text-light-on-surface"
                >
                  {pendingDeactivateTarget === 'BULK'
                    ? `Deactivate ${selectedIds.size} selected patients?`
                    : 'Deactivate patient record?'}
                </h2>
                <p className="text-[14px] text-light-on-surface-variant">
                  This will mark the patient as Inactive. Historical clinical records
                  remain preserved for compliance.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeactivateTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeactivate}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Deactivate Patient
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Patient Profile Modal */}
      {viewingPatient && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-patient-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingPatientId(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary text-[14px] font-semibold flex items-center justify-center shrink-0">
                  {viewingPatient.initials}
                </span>
                <div>
                  <h2
                    id="view-patient-title"
                    className="font-title text-[18px] font-semibold text-light-on-surface"
                  >
                    {viewingPatient.name}
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant tabular-nums">
                    {viewingPatient.id} · {viewingPatient.age} yrs · {viewingPatient.gender}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingPatientId(null)}
                aria-label="Close patient profile"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Record Status
                </dt>
                <dd className="font-medium text-light-on-surface mt-0.5">
                  {viewingPatient.recordStatus} · {viewingPatient.status}
                </dd>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Assigned Clinician
                </dt>
                <dd className="font-medium text-light-on-surface mt-0.5">
                  {viewingPatient.doctor} ({viewingPatient.department})
                </dd>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Phone
                </dt>
                <dd className="font-medium text-light-on-surface tabular-nums mt-0.5">
                  {viewingPatient.phone}
                </dd>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Email
                </dt>
                <dd className="font-medium text-light-on-surface mt-0.5 break-all">
                  {viewingPatient.email}
                </dd>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Registration Date
                </dt>
                <dd className="font-medium text-light-on-surface tabular-nums mt-0.5">
                  {viewingPatient.regDate}
                </dd>
              </div>
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3">
                <dt className="text-[11px] font-medium text-light-on-surface-variant">
                  Last Visit
                </dt>
                <dd className="font-medium text-light-on-surface tabular-nums mt-0.5">
                  {viewingPatient.lastVisit}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => {
                  const target = viewingPatient;
                  setViewingPatientId(null);
                  openEditModal(target);
                }}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Edit Record
              </button>
              {onBookAppointmentForPatient && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingPatient;
                    setViewingPatientId(null);
                    onBookAppointmentForPatient(target.name, target.doctor);
                  }}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  Book Appointment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Patient Modal */}
      {formMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="patient-form-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFormMode(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="patient-form-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                {formMode === 'create' ? 'Add New Patient' : 'Edit Patient Record'}
              </h2>
              <button
                type="button"
                onClick={() => setFormMode(null)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-3 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="pf-name"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Patient Full Name *
                  </label>
                  <input
                    id="pf-name"
                    type="text"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Jordan Mercer"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pf-age"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Age *
                  </label>
                  <input
                    id="pf-age"
                    type="number"
                    min={0}
                    max={125}
                    value={formState.age}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, age: e.target.value }))
                    }
                    placeholder="38"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pf-gender"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Gender
                  </label>
                  <select
                    id="pf-gender"
                    value={formState.gender}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        gender: e.target.value as 'Female' | 'Male' | 'Other',
                      }))
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="pf-phone"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="pf-phone"
                    type="tel"
                    value={formState.phone}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="+1 (555) 234-5678"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pf-email"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="pf-email"
                  type="email"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="patient@demo.medvex"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="pf-department"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="pf-department"
                    value={formState.department}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, department: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Pediatrics">Pediatrics</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="pf-doctor"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Assigned Doctor
                  </label>
                  <select
                    id="pf-doctor"
                    value={formState.doctor}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, doctor: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Dr. Elena Vance">Dr. Elena Vance</option>
                    <option value="Dr. Julian Brooks">Dr. Julian Brooks</option>
                    <option value="Dr. Priya Nair">Dr. Priya Nair</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="pf-status"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Care Setting
                  </label>
                  <select
                    id="pf-status"
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        status: e.target.value as 'Outpatient' | 'Inpatient' | 'Observation',
                      }))
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Outpatient">Outpatient</option>
                    <option value="Inpatient">Inpatient</option>
                    <option value="Observation">Observation</option>
                  </select>
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setFormMode(null)}
                  className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  {formMode === 'create' ? 'Register Patient' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
