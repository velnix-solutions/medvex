import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BellRing,
  CalendarCheck,
  FilePlus2,
  HelpCircle,
  Loader2,
  MoreVertical,
  Pencil,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import type { DashboardAppointment, DashboardPatient } from '../../data/dashboardData';
import {
  buildClinicalProfileForPatient,
  synthesizeRefreshedAiSummary,
  type ClinicalSoapNote,
  type PatientLabItem,
  type ProfileTabId,
} from '../../utils/patientProfile';

type ProfileViewState = 'default' | 'loading' | 'error';

interface PatientProfileViewProps {
  patient: DashboardPatient;
  dashboardAppointments: DashboardAppointment[];
  onUpdatePatient: (
    patientId: string,
    patch: Partial<DashboardPatient>,
  ) => void;
  onGoDashboard: () => void;
  onBackToPatients: () => void;
  onBookAppointment: (patientName: string, doctor: string) => void;
  onNotify: (message: string) => void;
}

const PROFILE_TABS: { id: ProfileTabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'Medical History' },
  { id: 'records', label: 'Clinical Records' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'prescriptions', label: 'Prescriptions' },
  { id: 'labs', label: 'Lab & Imaging' },
  { id: 'billing', label: 'Billing' },
];

export function PatientProfileView({
  patient,
  dashboardAppointments,
  onUpdatePatient,
  onGoDashboard,
  onBackToPatients,
  onBookAppointment,
  onNotify,
}: PatientProfileViewProps) {
  const [viewState, setViewState] = useState<ProfileViewState>('default');
  const [activeTab, setActiveTab] = useState<ProfileTabId>('overview');

  // Inline demographics edit mode
  const [isEditingDemographics, setIsEditingDemographics] = useState(false);
  const [editPhone, setEditPhone] = useState(patient.phone);
  const [editEmail, setEditEmail] = useState(patient.email);
  const [editAddress, setEditAddress] = useState('');
  const [editEmergency, setEditEmergency] = useState('');
  const [editError, setEditError] = useState('');

  // More actions menu
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // AI Summary state per patient
  const [aiApproved, setAiApproved] = useState(false);
  const [aiRefreshing, setAiRefreshing] = useState(false);
  const [customAiSummary, setCustomAiSummary] = useState<string | null>(null);

  // Additional added records/documents in-session for this patient
  const [addedSoapNotes, setAddedSoapNotes] = useState<ClinicalSoapNote[]>([]);
  const [addedLabs, setAddedLabs] = useState<PatientLabItem[]>([]);

  // Modals
  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false);
  const [addSoapModalOpen, setAddSoapModalOpen] = useState(false);
  const [soapTitle, setSoapTitle] = useState('');
  const [soapSummary, setSoapSummary] = useState('');
  const [soapError, setSoapError] = useState('');

  const [uploadDocModalOpen, setUploadDocModalOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docNotes, setDocNotes] = useState('');
  const [docError, setDocError] = useState('');

  const [viewingLab, setViewingLab] = useState<PatientLabItem | null>(null);
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false);

  const baseProfile = useMemo(
    () => buildClinicalProfileForPatient(patient, dashboardAppointments),
    [patient, dashboardAppointments],
  );

  // Sync edit form values when switching patient
  useEffect(() => {
    setIsEditingDemographics(false);
    setEditPhone(patient.phone);
    setEditEmail(patient.email);
    setEditAddress(baseProfile.address);
    setEditEmergency(baseProfile.emergencyContact);
    setEditError('');
    setAiApproved(false);
    setAiRefreshing(false);
    setCustomAiSummary(null);
    setAddedSoapNotes([]);
    setAddedLabs([]);
    setActiveTab('overview');
  }, [patient.id]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const allSoapNotes = [...addedSoapNotes, ...baseProfile.soapNotes];
  const allLabs = [...addedLabs, ...baseProfile.labs];
  const displayedAiSummary = customAiSummary ?? baseProfile.aiDraftSummary;
  const isActiveRecord = patient.recordStatus === 'Active';

  const startEditDemographics = () => {
    setEditPhone(patient.phone);
    setEditEmail(patient.email);
    setEditAddress(baseProfile.address);
    setEditEmergency(baseProfile.emergencyContact);
    setEditError('');
    setIsEditingDemographics(true);
  };

  const handleDemographicsSave = (e: FormEvent) => {
    e.preventDefault();
    if (!editPhone.trim()) {
      setEditError('Phone number is required.');
      return;
    }
    if (!editEmail.trim() || !editEmail.includes('@')) {
      setEditError('Please enter a valid email address.');
      return;
    }
    if (!editAddress.trim()) {
      setEditError('Address cannot be empty.');
      return;
    }
    onUpdatePatient(patient.id, {
      phone: editPhone.trim(),
      email: editEmail.trim(),
      address: editAddress.trim(),
      emergencyContact: editEmergency.trim() || baseProfile.emergencyContact,
    });
    setIsEditingDemographics(false);
    setEditError('');
    onNotify(`Updated demographics for ${patient.name}.`);
  };

  const handleRefreshAiSummary = () => {
    setAiRefreshing(true);
    window.setTimeout(() => {
      setCustomAiSummary(
        synthesizeRefreshedAiSummary(
          patient,
          allSoapNotes.length,
          allLabs.length,
        ),
      );
      setAiApproved(false);
      setAiRefreshing(false);
      onNotify('AI clinical draft refreshed from verified records.');
    }, 350);
  };

  const handleApproveAiSummary = () => {
    if (aiApproved) return;
    setAiApproved(true);
    const noteId = `#ENC-${903 + addedSoapNotes.length}`;
    setAddedSoapNotes((prev) => [
      {
        id: noteId,
        title: `Encounter ${noteId} · Clinician-Approved Summary`,
        date: 'Dec 03, 2026',
        author: patient.doctor,
        summary: displayedAiSummary,
      },
      ...prev,
    ]);
    onNotify(`Approved clinical summary added to ${patient.name}'s official record.`);
  };

  const handleAddSoapSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!soapTitle.trim() || !soapSummary.trim()) {
      setSoapError('Please enter both a record title and clinical SOAP note.');
      return;
    }
    const noteId = `#ENC-${910 + addedSoapNotes.length}`;
    setAddedSoapNotes((prev) => [
      {
        id: noteId,
        title: `Encounter ${noteId} · ${soapTitle.trim()}`,
        date: 'Dec 03, 2026',
        author: patient.doctor,
        summary: soapSummary.trim(),
      },
      ...prev,
    ]);
    setAddSoapModalOpen(false);
    setSoapTitle('');
    setSoapSummary('');
    setSoapError('');
    setActiveTab('records');
    onNotify(`Clinical record ${noteId} saved for ${patient.name}.`);
  };

  const handleUploadDocSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!docName.trim()) {
      setDocError('Please enter a document or study name.');
      return;
    }
    const labId = `#DOC-${420 + addedLabs.length}`;
    setAddedLabs((prev) => [
      {
        id: labId,
        testName: docName.trim(),
        date: 'Dec 03, 2026',
        status: 'Clinician Reviewed',
        tone: 'primary',
        actionLabel: 'View Document',
        findings:
          docNotes.trim() ||
          'Uploaded external clinical document attached to patient chart.',
      },
      ...prev,
    ]);
    setUploadDocModalOpen(false);
    setDocName('');
    setDocNotes('');
    setDocError('');
    setActiveTab('labs');
    onNotify(`Document "${docName.trim()}" attached to ${patient.name}'s chart.`);
  };

  const handleConfirmDeactivate = () => {
    onUpdatePatient(patient.id, { recordStatus: 'Inactive' });
    setConfirmDeactivateOpen(false);
    onNotify(`Marked ${patient.name} (${patient.id}) as Inactive.`);
  };

  const handleReactivate = () => {
    onUpdatePatient(patient.id, { recordStatus: 'Active' });
    onNotify(`Reactivated ${patient.name} (${patient.id}).`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb and Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant"
          >
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={onBackToPatients}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Patients
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">Patient Profile</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[30px] leading-[36px] font-semibold tracking-[-0.5px] text-light-on-surface">
              {patient.name}
            </h1>
            <span className="font-mono text-[13px] font-medium text-light-on-surface-variant tabular-nums">
              {patient.id}
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                isActiveRecord
                  ? 'bg-light-success-container text-light-on-success-container'
                  : 'bg-light-surface-container text-light-on-surface-variant'
              }`}
            >
              {patient.recordStatus}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={viewState}
            onChange={(e) => setViewState(e.target.value as ProfileViewState)}
            aria-label="Profile view state"
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="default">State: Default</option>
            <option value="loading">State: Loading</option>
            <option value="error">State: Error</option>
          </select>

          <button
            type="button"
            onClick={startEditDemographics}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium shadow-xs hover:bg-light-surface-container-low cursor-pointer"
          >
            <Pencil
              className="w-4 h-4 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <span>Edit Patient</span>
          </button>

          <button
            type="button"
            onClick={() => onBookAppointment(patient.name, patient.doctor)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container cursor-pointer whitespace-nowrap"
          >
            <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            <span>Book Appointment</span>
          </button>

          {/* More Actions Dropdown */}
          <div ref={moreMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreMenuOpen((prev) => !prev)}
              aria-label="More patient actions"
              aria-expanded={moreMenuOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low shadow-xs cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" aria-hidden="true" />
            </button>

            {moreMenuOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-56 rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-md p-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setSoapTitle('');
                    setSoapSummary('');
                    setSoapError('');
                    setAddSoapModalOpen(true);
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded text-[13px] text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <FilePlus2
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span>Add Clinical Record</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setDocName('');
                    setDocNotes('');
                    setDocError('');
                    setUploadDocModalOpen(true);
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded text-[13px] text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Upload
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span>Upload Documents</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    setPrintPreviewOpen(true);
                  }}
                  className="w-full text-left flex items-center gap-2 px-3 py-2 rounded text-[13px] text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Printer
                    className="w-4 h-4 text-light-on-surface-variant shrink-0"
                    aria-hidden="true"
                  />
                  <span>Print Patient Summary</span>
                </button>
                <div className="my-1 h-px bg-light-outline-variant" />
                {isActiveRecord ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setConfirmDeactivateOpen(true);
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded text-[13px] text-light-error hover:bg-light-error-container cursor-pointer"
                  >
                    <UserX className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Deactivate Patient</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      handleReactivate();
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 rounded text-[13px] text-light-success hover:bg-light-success-container cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Reactivate Patient</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Error State */}
      {viewState === 'error' && (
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
                Unable to load patient profile
              </h2>
              <p className="text-[14px]">
                We encountered an issue retrieving clinical records for{' '}
                {patient.id}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setViewState('default')}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </section>
      )}

      {/* Loading State */}
      {viewState === 'loading' && (
        <section
          className="flex flex-col gap-4"
          aria-busy="true"
          aria-label="Loading patient profile"
        >
          <div className="h-44 rounded-md bg-light-surface-container animate-pulse" />
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-8 h-96 rounded-md bg-light-surface-container animate-pulse" />
            <div className="xl:col-span-4 h-96 rounded-md bg-light-surface-container animate-pulse" />
          </div>
        </section>
      )}

      {/* Default Profile Content */}
      {viewState === 'default' && (
        <div className="flex flex-col gap-6">
          {/* Patient Overview Card (Demographics) */}
          <section
            aria-label="Patient demographics"
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-light-primary text-light-on-primary font-headline text-[20px] font-semibold flex items-center justify-center shrink-0">
                  {patient.initials}
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                      {patient.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-light-surface-container-low text-[11px] font-medium text-light-on-surface-variant">
                      Demographics
                    </span>
                  </div>
                  <p className="text-[12px] text-light-on-surface-variant tabular-nums">
                    DOB: {baseProfile.dob} ({patient.age} yrs) · {patient.gender}{' '}
                    · Blood Group: {baseProfile.bloodGroup}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[12px] text-light-on-surface-variant">
                <span>
                  Registered:{' '}
                  <strong className="text-light-on-surface font-medium tabular-nums">
                    {patient.registered}
                  </strong>
                </span>
                <span>
                  Assigned:{' '}
                  <strong className="text-light-on-surface font-medium">
                    {patient.doctor}
                  </strong>
                </span>
              </div>
            </div>

            {!isEditingDemographics ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[14px]">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-medium text-light-on-surface-variant">
                    Phone number
                  </span>
                  <span className="text-light-on-surface tabular-nums">
                    {patient.phone}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-medium text-light-on-surface-variant">
                    Email address
                  </span>
                  <span className="text-light-on-surface break-all">
                    {patient.email}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-medium text-light-on-surface-variant">
                    Address
                  </span>
                  <span className="text-light-on-surface">
                    {baseProfile.address}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-medium text-light-on-surface-variant">
                    Emergency contact
                  </span>
                  <span className="text-light-on-surface tabular-nums">
                    {baseProfile.emergencyContact}
                  </span>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleDemographicsSave}
                className="flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="edit-phone"
                      className="text-[11px] font-medium text-light-on-surface"
                    >
                      Phone number
                    </label>
                    <input
                      id="edit-phone"
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="edit-email"
                      className="text-[11px] font-medium text-light-on-surface"
                    >
                      Email address
                    </label>
                    <input
                      id="edit-email"
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="edit-address"
                      className="text-[11px] font-medium text-light-on-surface"
                    >
                      Address
                    </label>
                    <input
                      id="edit-address"
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="edit-emergency"
                      className="text-[11px] font-medium text-light-on-surface"
                    >
                      Emergency contact
                    </label>
                    <input
                      id="edit-emergency"
                      type="text"
                      value={editEmergency}
                      onChange={(e) => setEditEmergency(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                    />
                  </div>
                </div>
                {editError && (
                  <p
                    role="alert"
                    className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                  >
                    {editError}
                  </p>
                )}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingDemographics(false);
                      setEditError('');
                    }}
                    className="px-4 py-2 rounded border border-light-outline-variant text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Main Grid: Tabbed Clinical Content (8 cols) + Right-Side Info Panel (4 cols) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Left 8 Columns */}
            <div className="xl:col-span-8 flex flex-col gap-4">
              {/* 7-Tab Navigation */}
              <div
                role="tablist"
                aria-label="Patient profile sections"
                className="flex items-center gap-1 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-lowest rounded-t-md px-2 pt-2"
              >
                {PROFILE_TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2.5 border-b-2 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'border-light-primary text-light-primary'
                          : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Overview + AI-Assisted Patient Summary */}
              {activeTab === 'overview' && (
                <section role="tabpanel" className="flex flex-col gap-4">
                  <article className="rounded-md border border-light-primary/30 bg-light-surface-container-low p-4 shadow-xs flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Sparkles
                          className="w-5 h-5 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                        <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                          AI-Assisted Patient Summary
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                            aiApproved
                              ? 'bg-light-success-container text-light-on-success-container'
                              : 'bg-light-warning-container text-light-on-warning-container'
                          }`}
                        >
                          {aiApproved
                            ? 'Clinician Approved'
                            : 'AI-Generated Draft · Unverified'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRefreshAiSummary}
                        disabled={aiRefreshing}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[11px] font-medium text-light-on-surface hover:bg-light-surface-container cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${aiRefreshing ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Refresh Draft</span>
                      </button>
                    </div>

                    {aiRefreshing ? (
                      <div className="py-4 flex items-center gap-2 text-[14px] text-light-on-surface-variant">
                        <Loader2
                          className="w-4 h-4 animate-spin text-light-primary"
                          aria-hidden="true"
                        />
                        <span>
                          Synthesizing verified records and checking
                          documentation gaps...
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 text-[14px] text-light-on-surface">
                        <p>{displayedAiSummary}</p>
                        <div className="flex flex-wrap gap-2 text-[12px]">
                          <span className="px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant">
                            {baseProfile.aiMissingDocs}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant">
                            {baseProfile.aiUncertainNote}
                          </span>
                        </div>
                        <p className="text-[12px] text-light-on-surface-variant">
                          {baseProfile.aiSources}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={aiApproved}
                        onClick={handleApproveAiSummary}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-[12px] font-medium cursor-pointer ${
                          aiApproved
                            ? 'bg-light-success-container text-light-on-success-container cursor-default'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {aiApproved
                            ? 'Added to Official Record'
                            : 'Approve & Add to Official Record'}
                        </span>
                      </button>
                    </div>
                  </article>

                  {/* Current Care & Recent Clinical Activity */}
                  <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                      Current Care &amp; Recent Clinical Activity
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14px]">
                      <div className="p-3 rounded bg-light-surface-container-low flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-light-on-surface-variant">
                          Primary Care Team
                        </span>
                        <span className="font-medium text-light-on-surface">
                          {patient.doctor} ({patient.department})
                        </span>
                        <span className="text-[12px] text-light-on-surface-variant">
                          {baseProfile.wardLocation}
                        </span>
                      </div>
                      <div className="p-3 rounded bg-light-surface-container-low flex flex-col gap-1">
                        <span className="text-[11px] font-medium text-light-on-surface-variant">
                          Latest Encounter
                        </span>
                        <span className="font-medium text-light-on-surface">
                          {baseProfile.latestEncounterTitle}
                        </span>
                        <span className="text-[12px] text-light-on-surface-variant tabular-nums">
                          {baseProfile.latestEncounterTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Tab 2: Medical History */}
              {activeTab === 'history' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Medical History
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {baseProfile.historyCards.map((card) => (
                      <div
                        key={card.title}
                        className="p-3 rounded border border-light-outline-variant flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-medium text-light-on-surface">
                            {card.title}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              card.tone === 'success'
                                ? 'bg-light-success-container text-light-on-success-container'
                                : card.tone === 'error'
                                  ? 'bg-light-error-container text-light-on-error-container'
                                  : 'bg-light-warning-container text-light-on-warning-container'
                            }`}
                          >
                            {card.badge}
                          </span>
                        </div>
                        <p className="text-[14px] text-light-on-surface-variant">
                          {card.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Tab 3: Clinical Records */}
              {activeTab === 'records' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                      Clinical Records &amp; SOAP Notes
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setSoapTitle('');
                        setSoapSummary('');
                        setSoapError('');
                        setAddSoapModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Clinical Record</span>
                    </button>
                  </div>
                  <div className="divide-y divide-light-outline-variant">
                    {allSoapNotes.map((note) => (
                      <div key={note.id} className="py-3 flex flex-col gap-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[13px] font-medium text-light-on-surface">
                            {note.title}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant tabular-nums">
                            {note.date} · {note.author}
                          </span>
                        </div>
                        <p className="text-[14px] text-light-on-surface-variant">
                          {note.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Tab 4: Appointments */}
              {activeTab === 'appointments' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Appointments
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[14px]">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                          <th className="py-2 pr-3 font-medium">
                            Date &amp; Time
                          </th>
                          <th className="py-2 pr-3 font-medium">Doctor</th>
                          <th className="py-2 pr-3 font-medium">Department</th>
                          <th className="py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {baseProfile.appointments.map((apt) => (
                          <tr key={apt.id}>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {apt.dateTime}
                            </td>
                            <td className="py-2.5 pr-3">{apt.doctor}</td>
                            <td className="py-2.5 pr-3">{apt.department}</td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                  apt.status === 'Completed'
                                    ? 'bg-light-success-container text-light-on-success-container'
                                    : 'bg-light-secondary-container text-light-on-secondary-container'
                                }`}
                              >
                                {apt.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Tab 5: Prescriptions */}
              {activeTab === 'prescriptions' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                    Prescriptions
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[14px]">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                          <th className="py-2 pr-3 font-medium">Medication</th>
                          <th className="py-2 pr-3 font-medium">Prescriber</th>
                          <th className="py-2 pr-3 font-medium">Date</th>
                          <th className="py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {baseProfile.prescriptions.map((rx) => (
                          <tr key={rx.id}>
                            <td className="py-2.5 pr-3 font-medium">
                              {rx.medication}
                            </td>
                            <td className="py-2.5 pr-3">{rx.prescriber}</td>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {rx.date}
                            </td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                  rx.status === 'Active'
                                    ? 'bg-light-success-container text-light-on-success-container'
                                    : 'bg-light-surface-container text-light-on-surface-variant'
                                }`}
                              >
                                {rx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Tab 6: Lab & Imaging */}
              {activeTab === 'labs' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                      Lab &amp; Imaging
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setDocName('');
                        setDocNotes('');
                        setDocError('');
                        setUploadDocModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Upload Document</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[14px]">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                          <th className="py-2 pr-3 font-medium">
                            Test / Study
                          </th>
                          <th className="py-2 pr-3 font-medium">Date</th>
                          <th className="py-2 pr-3 font-medium">Status</th>
                          <th className="py-2 font-medium">Report</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {allLabs.map((lab) => (
                          <tr key={lab.id}>
                            <td className="py-2.5 pr-3 font-medium">
                              {lab.testName}
                            </td>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {lab.date}
                            </td>
                            <td className="py-2.5 pr-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                  lab.tone === 'warning'
                                    ? 'bg-light-warning-container text-light-on-warning-container'
                                    : lab.tone === 'success'
                                      ? 'bg-light-success-container text-light-on-success-container'
                                      : 'bg-light-secondary-container text-light-on-secondary-container'
                                }`}
                              >
                                {lab.status}
                              </span>
                            </td>
                            <td className="py-2.5">
                              <button
                                type="button"
                                onClick={() => setViewingLab(lab)}
                                className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                              >
                                {lab.actionLabel}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Tab 7: Billing */}
              {activeTab === 'billing' && (
                <section
                  role="tabpanel"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                      Billing &amp; Insurance
                    </h3>
                    <span className="text-[12px] text-light-on-surface-variant">
                      {baseProfile.insurerLine}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[14px]">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                          <th className="py-2 pr-3 font-medium">Invoice</th>
                          <th className="py-2 pr-3 font-medium">Date</th>
                          <th className="py-2 pr-3 font-medium">Amount</th>
                          <th className="py-2 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant">
                        {baseProfile.invoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {inv.id}
                            </td>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {inv.date}
                            </td>
                            <td className="py-2.5 pr-3 tabular-nums">
                              {inv.amount}
                            </td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                                  inv.status === 'Settled'
                                    ? 'bg-light-success-container text-light-on-success-container'
                                    : 'bg-light-warning-container text-light-on-warning-container'
                                }`}
                              >
                                {inv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>

            {/* Right-Side Information Panel */}
            <aside className="xl:col-span-4 flex flex-col gap-4">
              <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-3">
                <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                  Care Status
                </h3>
                <div className="flex flex-col gap-2.5 text-[14px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                      Status
                    </span>
                    <span
                      className={`font-medium ${
                        isActiveRecord
                          ? 'text-light-success'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {isActiveRecord
                        ? `Active ${patient.status}`
                        : 'Inactive Record'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                      Assigned Doctor
                    </span>
                    <span className="font-medium text-light-on-surface">
                      {patient.doctor}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                      Latest Visit
                    </span>
                    <span className="text-light-on-surface tabular-nums">
                      {patient.registered}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-light-on-surface-variant">
                      Next Appointment
                    </span>
                    <span className="text-light-primary font-medium tabular-nums">
                      {baseProfile.nextAppointmentDate}
                    </span>
                  </div>
                </div>
              </section>

              <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2.5">
                <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                  Allergy &amp; Care Alerts
                </h3>
                {baseProfile.alerts.map((alert) => {
                  const styleClass =
                    alert.tone === 'error'
                      ? 'border-light-error/30 bg-light-error-container text-light-on-error-container'
                      : alert.tone === 'warning'
                        ? 'border-light-warning/30 bg-light-warning-container text-light-on-warning-container'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface';

                  const IconComp =
                    alert.tone === 'error'
                      ? AlertTriangle
                      : alert.tone === 'warning'
                        ? HelpCircle
                        : BellRing;

                  const iconColor =
                    alert.tone === 'error'
                      ? 'text-light-error'
                      : alert.tone === 'warning'
                        ? 'text-light-warning'
                        : 'text-light-primary';

                  return (
                    <div
                      key={alert.id}
                      className={`flex items-start gap-2.5 p-3 rounded border ${styleClass}`}
                    >
                      <IconComp
                        className={`w-4 h-4 ${iconColor} shrink-0 mt-0.5`}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col">
                        <span className="text-[12px] font-medium">
                          {alert.title}
                        </span>
                        <span
                          className={`text-[12px] ${
                            alert.tone === 'info'
                              ? 'text-light-on-surface-variant'
                              : ''
                          }`}
                        >
                          {alert.detail}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </section>
            </aside>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Dialog */}
      {confirmDeactivateOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-deactivate-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDeactivateOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <h2
              id="profile-deactivate-title"
              className="font-title text-[18px] font-semibold text-light-on-surface"
            >
              Deactivate {patient.name}?
            </h2>
            <p className="text-[14px] text-light-on-surface-variant">
              Deactivating this patient profile restricts active scheduling
              while preserving all clinical records.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeactivateOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivate}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Clinical Record (SOAP) Modal */}
      {addSoapModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-soap-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddSoapModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="add-soap-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                Add Clinical Record
              </h2>
              <button
                type="button"
                onClick={() => setAddSoapModalOpen(false)}
                className="inline-flex items-center gap-1 text-[12px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <form
              onSubmit={handleAddSoapSubmit}
              className="flex flex-col gap-3 text-[13px]"
            >
              <div>
                <label
                  htmlFor="soap-title"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Encounter Title *
                </label>
                <input
                  id="soap-title"
                  type="text"
                  value={soapTitle}
                  onChange={(e) => setSoapTitle(e.target.value)}
                  placeholder="e.g. Cardiology Telemetry Follow-up"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="soap-summary"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  SOAP Summary *
                </label>
                <textarea
                  id="soap-summary"
                  rows={4}
                  value={soapSummary}
                  onChange={(e) => setSoapSummary(e.target.value)}
                  placeholder="Subjective, Objective, Assessment, and Plan..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              {soapError && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                >
                  {soapError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setAddSoapModalOpen(false)}
                  className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadDocModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-doc-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUploadDocModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="upload-doc-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                Upload Clinical Document
              </h2>
              <button
                type="button"
                onClick={() => setUploadDocModalOpen(false)}
                className="inline-flex items-center gap-1 text-[12px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <form
              onSubmit={handleUploadDocSubmit}
              className="flex flex-col gap-3 text-[13px]"
            >
              <div>
                <label
                  htmlFor="doc-name"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Document / Study Title *
                </label>
                <input
                  id="doc-name"
                  type="text"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  placeholder="e.g. ECG 12-Lead Strip (Dec 03)"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              <div>
                <label
                  htmlFor="doc-notes"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Findings / Summary
                </label>
                <textarea
                  id="doc-notes"
                  rows={3}
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="Optional summary notes for the chart..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>
              {docError && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                >
                  {docError}
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setUploadDocModalOpen(false)}
                  className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium cursor-pointer"
                >
                  Attach Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lab / Study Viewer Modal */}
      {viewingLab && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lab-report-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingLab(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <div>
                <h2
                  id="lab-report-title"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  {viewingLab.testName}
                </h2>
                <p className="text-[12px] text-light-on-surface-variant tabular-nums">
                  {viewingLab.id} · {viewingLab.date} · {viewingLab.status}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingLab(null)}
                className="inline-flex items-center gap-1 text-[12px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <p className="text-[14px] text-light-on-surface leading-relaxed">
              {viewingLab.findings}
            </p>
            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setViewingLab(null)}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Summary Preview Modal */}
      {printPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-summary-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrintPreviewOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-lg rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="print-summary-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                Printable Patient Summary — {patient.id}
              </h2>
              <button
                type="button"
                onClick={() => setPrintPreviewOpen(false)}
                className="inline-flex items-center gap-1 text-[12px] text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col gap-2 text-[13px]">
              <div className="font-semibold text-light-on-surface">
                {patient.name} ({patient.age} / {patient.gender}) · Blood Group{' '}
                {baseProfile.bloodGroup}
              </div>
              <div className="text-light-on-surface-variant">
                Assigned Clinician: {patient.doctor} · {patient.department}
              </div>
              <div className="text-light-on-surface-variant">
                {baseProfile.insurerLine}
              </div>
              <div className="pt-2 border-t border-light-outline-variant text-light-on-surface">
                {displayedAiSummary}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPrintPreviewOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.print();
                  } catch {
                    // Safe fallback
                  }
                  setPrintPreviewOpen(false);
                  onNotify(`Prepared clinical summary printout for ${patient.name}.`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Summary</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
