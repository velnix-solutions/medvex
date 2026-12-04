import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Eye,
  FileWarning,
  HelpCircle,
  Info,
  Printer,
  Save,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  EMPTY_SOAP_NOTE,
  INITIAL_SOAP_NOTE,
  parseClinicianDictationToSoapDraft,
  validateSoapNote,
  type AiSuggestionStatus,
  type SoapNoteFormState,
  type SoapNoteStatus,
} from '../../utils/clinicalDocumentation';

type SoapScreenState = 'default' | 'empty' | 'validation' | 'finalized' | 'error';

interface ClinicalDocumentationViewProps {
  patient: DashboardPatient;
  doctorName: string;
  onGoDashboard: () => void;
  onOpenPatientProfile: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function getStatusBadgeClass(status: SoapNoteStatus): string {
  switch (status) {
    case 'Finalized · Read-Only':
      return 'bg-light-success-container text-light-on-success-container';
    case 'Pending Review':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    default:
      return 'bg-light-warning-container text-light-on-warning-container';
  }
}

function getSuggestionStatusClass(status: AiSuggestionStatus): string {
  switch (status) {
    case 'Suggestion: Approved':
      return 'text-light-success';
    case 'Suggestion: Rejected':
      return 'text-light-on-surface-variant';
    default:
      return 'text-light-warning';
  }
}

export function ClinicalDocumentationView({
  patient,
  doctorName,
  onGoDashboard,
  onOpenPatientProfile,
  onNotify,
}: ClinicalDocumentationViewProps) {
  const [form, setForm] = useState<SoapNoteFormState>(INITIAL_SOAP_NOTE);
  const [screenState, setScreenState] = useState<SoapScreenState>('default');
  const [noteStatus, setNoteStatus] = useState<SoapNoteStatus>('Draft');
  const [aiPanelOpen, setAiPanelOpen] = useState(true);
  const [missingFields, setMissingFields] = useState<string[]>([]);

  const [collapsed, setCollapsed] = useState({
    s: false,
    o: false,
    a: false,
    p: false,
  });

  const [rawDictation, setRawDictation] = useState(
    '34F palpitations x3d, BP 136/84, HR 94, Trop 0.08, continue lisinopril 10mg, repeat trop 2pm.',
  );
  const [aiSuggestionStatus, setAiSuggestionStatus] =
    useState<AiSuggestionStatus>('Suggestion: Pending Review');
  const [aiAuditTrail, setAiAuditTrail] = useState(
    'Audit: AI summary generated 10:05 AM · Clinician review pending.',
  );

  const [previewOpen, setPreviewOpen] = useState(false);
  const [finalizeOpen, setFinalizeOpen] = useState(false);

  const isReadOnly = noteStatus === 'Finalized · Read-Only' || screenState === 'finalized';

  const updateField = <K extends keyof SoapNoteFormState>(
    key: K,
    value: SoapNoteFormState[K],
  ) => {
    if (isReadOnly) return;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (missingFields.length > 0) {
      setMissingFields([]);
    }
  };

  const handleStateSelect = (next: SoapScreenState) => {
    setScreenState(next);
    if (next === 'empty') {
      setForm(EMPTY_SOAP_NOTE);
      setNoteStatus('Draft');
      setMissingFields([]);
    } else if (next === 'finalized') {
      setNoteStatus('Finalized · Read-Only');
      setMissingFields([]);
    } else if (next === 'validation') {
      setNoteStatus('Draft');
      setMissingFields([
        'Chief Complaint (Subjective)',
        'Treatment Plan (Plan)',
      ]);
    } else if (next === 'default') {
      setForm((prev) =>
        !prev.chiefComplaint && !prev.treatmentPlan ? INITIAL_SOAP_NOTE : prev,
      );
      setNoteStatus('Draft');
      setMissingFields([]);
    }
  };

  const handleSaveDraft = () => {
    if (isReadOnly) return;
    setNoteStatus('Draft · Saved 10:12 AM');
    setScreenState('default');
    onNotify(`Draft saved at 10:12 AM by ${doctorName}.`);
  };

  const handleSubmitForReview = () => {
    if (isReadOnly) return;
    setNoteStatus('Pending Review');
    onNotify('SOAP note submitted for attending review.');
  };

  const handlePrintNotes = () => {
    onNotify('Print-ready clinical record prepared (Doctor role authorized).');
  };

  const handleOpenFinalize = () => {
    if (isReadOnly) return;
    const validation = validateSoapNote(form);
    if (!validation.valid) {
      setMissingFields(validation.missingFields);
      setScreenState('validation');
      return;
    }
    setMissingFields([]);
    setFinalizeOpen(true);
  };

  const handleConfirmFinalize = () => {
    setFinalizeOpen(false);
    setScreenState('finalized');
    setNoteStatus('Finalized · Read-Only');
    setMissingFields([]);
    onNotify('Clinical note finalized and locked in Clinical Records.');
  };

  const handleGenerateSoapDraft = () => {
    if (isReadOnly) return;
    const patch = parseClinicianDictationToSoapDraft(rawDictation, form);
    setForm((prev) => ({ ...prev, ...patch }));
    setAiSuggestionStatus('Suggestion: Draft Structured');
    setAiAuditTrail(
      'Audit: Structured SOAP draft generated at 10:15 AM · Pending clinician approval.',
    );
    onNotify('Structured SOAP draft ready for clinician review.');
  };

  const handleAcceptSuggestion = () => {
    setAiSuggestionStatus('Suggestion: Approved');
    setAiAuditTrail(`Audit: Approved by ${doctorName} at 10:16 AM.`);
    onNotify('AI suggestion approved and logged in audit trail.');
  };

  const handleRejectSuggestion = () => {
    setAiSuggestionStatus('Suggestion: Rejected');
    setAiAuditTrail(`Audit: Rejected by ${doctorName} at 10:16 AM.`);
    onNotify('AI suggestion discarded.');
  };

  const inputBaseClass = `w-full px-3 py-2 rounded border border-light-outline-variant text-light-on-surface text-[13px] focus:outline-none focus:ring-2 focus:ring-light-primary/20 ${
    isReadOnly
      ? 'bg-light-surface-container text-light-on-surface-variant cursor-default'
      : 'bg-light-surface-container-low focus:bg-light-surface-container-lowest focus:border-light-primary'
  }`;

  const vitalInputClass = `w-full mt-0.5 px-2 py-1 rounded border border-light-outline-variant text-[12px] font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary/20 ${
    isReadOnly
      ? 'bg-light-surface-container text-light-on-surface-variant cursor-default'
      : 'bg-light-surface-container-lowest focus:border-light-primary'
  }`;

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <section className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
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
            <span>Clinical Records</span>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">SOAP Notes</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[32px] leading-[32px] sm:leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Clinical Documentation
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap shrink-0 ${getStatusBadgeClass(
                noteStatus,
              )}`}
            >
              {noteStatus}
            </span>
          </div>

          <p className="text-[14px] text-light-on-surface-variant">
            {patient.name} ({patient.id}) · Encounter #ENC-905 · Dec 03, 2026
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenPatientProfile(patient.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs hover:bg-light-surface-container-low cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Patient Profile</span>
          </button>

          <label htmlFor="soap-state-select" className="sr-only">
            Documentation state preview
          </label>
          <select
            id="soap-state-select"
            value={screenState}
            onChange={(e) => handleStateSelect(e.target.value as SoapScreenState)}
            aria-label="Documentation state preview"
            className="pl-3 pr-8 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="default">State: Partial Draft</option>
            <option value="empty">State: Empty Form</option>
            <option value="validation">State: Validation Errors</option>
            <option value="finalized">State: Finalized (Read-Only)</option>
            <option value="error">State: Error</option>
          </select>

          <button
            type="button"
            aria-expanded={aiPanelOpen}
            onClick={() => setAiPanelOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded border text-[12px] font-medium shadow-xs cursor-pointer transition-colors ${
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

      {/* Compact Patient Identification Panel */}
      <section
        aria-label="Patient identification"
        className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[14px] font-semibold shrink-0"
            aria-hidden="true"
          >
            {patient.initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-title text-[16px] font-semibold text-light-on-surface">
                {patient.name}
              </span>
              <span className="px-2 py-0.5 rounded bg-light-surface-container text-light-on-surface-variant text-[11px] font-medium tabular-nums">
                {patient.id}
              </span>
              <span className="text-[12px] text-light-on-surface-variant">
                {patient.age} yrs · {patient.gender} · Blood Group:{' '}
                {patient.bloodGroup ?? 'O+'}
              </span>
            </div>
            <div className="text-[12px] text-light-on-surface-variant">
              Assigned Doctor: {doctorName} · Encounter: Dec 03, 2026 · Role:
              Doctor (Full Clinical Access)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container text-[11px] font-medium">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Allergy: Penicillin (Confirmed)</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Latex (Unverified)</span>
          </div>
        </div>
      </section>

      {/* Error Banner */}
      {screenState === 'error' && (
        <section
          role="alert"
          className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container p-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle
              className="w-5 h-5 text-light-error shrink-0"
              aria-hidden="true"
            />
            <span className="text-[13px] font-medium">
              Unable to save clinical note to EHR server. Your local draft is
              preserved.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setScreenState('default');
              onNotify('Reconnected to EHR server.');
            }}
            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium shrink-0 cursor-pointer"
          >
            Retry Save
          </button>
        </section>
      )}

      {/* Validation Banner */}
      {(screenState === 'validation' || missingFields.length > 0) && (
        <section
          role="alert"
          className="rounded-md border border-light-warning/30 bg-light-warning-container text-light-on-warning-container p-4 flex items-center gap-2.5"
        >
          <FileWarning className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="text-[13px] font-medium">
            Missing required documentation before finalization:{' '}
            {missingFields.length > 0
              ? missingFields.join(' and ')
              : 'Chief Complaint (Subjective) and Treatment Plan (Plan)'}
            .
          </span>
        </section>
      )}

      {/* Main Workspace Grid: 4 SOAP Cards + AI Documentation Assistant */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div
          className={`${
            aiPanelOpen ? 'xl:col-span-8' : 'xl:col-span-12'
          } flex flex-col gap-4`}
        >
          {/* SECTION A: SUBJECTIVE (S) */}
          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
            <button
              type="button"
              aria-expanded={!collapsed.s}
              onClick={() => setCollapsed((p) => ({ ...p, s: !p.s }))}
              className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[14px] font-semibold shrink-0">
                  S
                </span>
                <div>
                  <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                    Subjective
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Patient-reported symptoms, history, and review of systems
                  </p>
                </div>
              </div>
              {collapsed.s ? (
                <ChevronDown
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              ) : (
                <ChevronUp
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              )}
            </button>

            {!collapsed.s && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="s-chief-complaint"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Chief Complaint <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="s-chief-complaint"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.chiefComplaint}
                    onChange={(e) =>
                      updateField('chiefComplaint', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="s-hpi"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    History of Present Illness (HPI)
                  </label>
                  <textarea
                    id="s-hpi"
                    rows={3}
                    readOnly={isReadOnly}
                    value={form.hpi}
                    onChange={(e) => updateField('hpi', e.target.value)}
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="s-symptoms"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Symptoms &amp; Duration
                  </label>
                  <input
                    id="s-symptoms"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.symptomsDuration}
                    onChange={(e) =>
                      updateField('symptomsDuration', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="s-history"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Relevant Medical History
                  </label>
                  <input
                    id="s-history"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.relevantHistory}
                    onChange={(e) =>
                      updateField('relevantHistory', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="s-meds"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Patient-Reported Medications
                  </label>
                  <input
                    id="s-meds"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.reportedMeds}
                    onChange={(e) =>
                      updateField('reportedMeds', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="s-allergies"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Patient-Reported Allergies
                  </label>
                  <input
                    id="s-allergies"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.reportedAllergies}
                    onChange={(e) =>
                      updateField('reportedAllergies', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="s-ros"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Review of Systems (ROS)
                  </label>
                  <textarea
                    id="s-ros"
                    rows={2}
                    readOnly={isReadOnly}
                    value={form.ros}
                    onChange={(e) => updateField('ros', e.target.value)}
                    className={inputBaseClass}
                  />
                </div>
              </div>
            )}
          </article>

          {/* SECTION B: OBJECTIVE (O) */}
          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
            <button
              type="button"
              aria-expanded={!collapsed.o}
              onClick={() => setCollapsed((p) => ({ ...p, o: !p.o }))}
              className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[14px] font-semibold shrink-0">
                  O
                </span>
                <div>
                  <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                    Objective
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Vital signs, physical exam, and imported lab/imaging
                    findings
                  </p>
                </div>
              </div>
              {collapsed.o ? (
                <ChevronDown
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              ) : (
                <ChevronUp
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              )}
            </button>

            {!collapsed.o && (
              <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="text-[12px] font-medium text-light-on-surface">
                      Vital Signs
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant">
                      Source: Nursing Triage · Dec 03, 2026 09:48 AM
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-bp"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        BP (mmHg)
                      </label>
                      <input
                        id="o-bp"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.bp}
                        onChange={(e) => updateField('bp', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-hr"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        HR (bpm)
                      </label>
                      <input
                        id="o-hr"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.hr}
                        onChange={(e) => updateField('hr', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-rr"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        RR (/min)
                      </label>
                      <input
                        id="o-rr"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.rr}
                        onChange={(e) => updateField('rr', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-temp"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        Temp (°C)
                      </label>
                      <input
                        id="o-temp"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.temp}
                        onChange={(e) => updateField('temp', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-spo2"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        SpO2 (%)
                      </label>
                      <input
                        id="o-spo2"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.spo2}
                        onChange={(e) => updateField('spo2', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-ht"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        Height (cm)
                      </label>
                      <input
                        id="o-ht"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.heightCm}
                        onChange={(e) => updateField('heightCm', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                    <div className="p-2 rounded bg-light-surface-container-low">
                      <label
                        htmlFor="o-wt"
                        className="block text-[11px] font-medium text-light-on-surface-variant"
                      >
                        Weight (kg)
                      </label>
                      <input
                        id="o-wt"
                        type="text"
                        readOnly={isReadOnly}
                        value={form.weightKg}
                        onChange={(e) => updateField('weightKg', e.target.value)}
                        className={vitalInputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="o-exam"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Physical Examination Findings
                  </label>
                  <textarea
                    id="o-exam"
                    rows={2}
                    readOnly={isReadOnly}
                    value={form.physicalExam}
                    onChange={(e) =>
                      updateField('physicalExam', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
                    <div className="text-[11px] font-medium text-light-on-surface-variant">
                      Imported Lab Results · Lab #LAB-904 (Dec 03, 2026)
                    </div>
                    <div className="text-[13px] text-light-on-surface mt-0.5">
                      Troponin I: 0.08 ng/mL (Elevated) · K+: 4.1 mEq/L
                    </div>
                  </div>
                  <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
                    <div className="text-[11px] font-medium text-light-on-surface-variant">
                      Imported Imaging · Cardiology #IMG-312 (Dec 03, 2026)
                    </div>
                    <div className="text-[13px] text-light-on-surface mt-0.5">
                      12-Lead ECG: Sinus rhythm with isolated PACs, no ST
                      elevation.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </article>

          {/* SECTION C: ASSESSMENT (A) */}
          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
            <button
              type="button"
              aria-expanded={!collapsed.a}
              onClick={() => setCollapsed((p) => ({ ...p, a: !p.a }))}
              className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[14px] font-semibold shrink-0">
                  A
                </span>
                <div>
                  <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                    Assessment
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Working diagnosis, differentials, and clinical reasoning
                  </p>
                </div>
              </div>
              {collapsed.a ? (
                <ChevronDown
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              ) : (
                <ChevronUp
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              )}
            </button>

            {!collapsed.a && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="a-working-dx"
                      className="text-[12px] font-medium text-light-on-surface"
                    >
                      Working Diagnosis
                    </label>
                    <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
                      Provisional
                    </span>
                  </div>
                  <input
                    id="a-working-dx"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.workingDx}
                    onChange={(e) => updateField('workingDx', e.target.value)}
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="a-confirmed-dx"
                      className="text-[12px] font-medium text-light-on-surface"
                    >
                      Confirmed Diagnosis
                    </label>
                    <span className="px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium">
                      Confirmed
                    </span>
                  </div>
                  <input
                    id="a-confirmed-dx"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.confirmedDx}
                    onChange={(e) => updateField('confirmedDx', e.target.value)}
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="a-diff"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Differential Diagnosis
                  </label>
                  <input
                    id="a-diff"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.differentialDx}
                    onChange={(e) =>
                      updateField('differentialDx', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="a-findings"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Relevant Clinical Findings
                  </label>
                  <input
                    id="a-findings"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.clinicalFindings}
                    onChange={(e) =>
                      updateField('clinicalFindings', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="a-notes"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Assessment Notes
                  </label>
                  <textarea
                    id="a-notes"
                    rows={2}
                    readOnly={isReadOnly}
                    value={form.assessmentNotes}
                    onChange={(e) =>
                      updateField('assessmentNotes', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
              </div>
            )}
          </article>

          {/* SECTION D: PLAN (P) */}
          <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
            <button
              type="button"
              aria-expanded={!collapsed.p}
              onClick={() => setCollapsed((p) => ({ ...p, p: !p.p }))}
              className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center font-title text-[14px] font-semibold shrink-0">
                  P
                </span>
                <div>
                  <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                    Plan
                  </h2>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Treatment, authorized orders, follow-up, and patient
                    education
                  </p>
                </div>
              </div>
              {collapsed.p ? (
                <ChevronDown
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              ) : (
                <ChevronUp
                  className="w-5 h-5 text-light-on-surface-variant"
                  aria-hidden="true"
                />
              )}
            </button>

            {!collapsed.p && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-light-outline-variant">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="p-treatment"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Treatment Plan <span className="text-light-error">*</span>
                  </label>
                  <textarea
                    id="p-treatment"
                    rows={2}
                    readOnly={isReadOnly}
                    value={form.treatmentPlan}
                    onChange={(e) =>
                      updateField('treatmentPlan', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="p-meds"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Medication Plan (Requires UI-010 Sign-off)
                  </label>
                  <input
                    id="p-meds"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.medicationPlan}
                    onChange={(e) =>
                      updateField('medicationPlan', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="p-orders"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Lab &amp; Imaging Orders (Requires UI-011)
                  </label>
                  <input
                    id="p-orders"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.labImagingOrders}
                    onChange={(e) =>
                      updateField('labImagingOrders', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="p-followup"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Follow-up &amp; Referrals
                  </label>
                  <input
                    id="p-followup"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.followUpReferrals}
                    onChange={(e) =>
                      updateField('followUpReferrals', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="p-education"
                    className="block text-[12px] font-medium text-light-on-surface mb-1"
                  >
                    Patient Education &amp; Instructions
                  </label>
                  <input
                    id="p-education"
                    type="text"
                    readOnly={isReadOnly}
                    value={form.patientEducation}
                    onChange={(e) =>
                      updateField('patientEducation', e.target.value)
                    }
                    className={inputBaseClass}
                  />
                </div>
              </div>
            )}
          </article>

          {/* Documentation Actions Bar */}
          <section
            aria-label="Documentation actions"
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-wrap items-center justify-between gap-2 shadow-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isReadOnly}
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>Preview Notes</span>
              </button>
              <button
                type="button"
                disabled={isReadOnly}
                onClick={handleSubmitForReview}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Submit for Review</span>
              </button>
              <button
                type="button"
                onClick={handlePrintNotes}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Notes</span>
              </button>
            </div>

            <button
              type="button"
              disabled={isReadOnly}
              onClick={handleOpenFinalize}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                {isReadOnly ? 'Finalized (Locked)' : 'Finalize Clinical Notes'}
              </span>
            </button>
          </section>
        </div>

        {/* RIGHT: AI Clinical Documentation Assistant */}
        {aiPanelOpen && (
          <aside
            aria-label="AI Clinical Documentation Assistant"
            className="xl:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
          >
            <div className="flex flex-col gap-1.5 pb-2 border-b border-light-outline-variant">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-[14px] font-semibold text-light-on-surface">
                    AI Documentation Assistant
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
                AI-Generated Draft · Clinician Approval Required
              </span>
            </div>

            {/* Convert Clinician Notes to SOAP */}
            <div className="p-3 rounded bg-light-surface-container-low flex flex-col gap-2">
              <label
                htmlFor="ai-raw-notes"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Structure Clinician Notes
              </label>
              <textarea
                id="ai-raw-notes"
                rows={2}
                readOnly={isReadOnly}
                value={rawDictation}
                onChange={(e) => setRawDictation(e.target.value)}
                placeholder="Paste brief encounter dictation to structure into SOAP draft..."
                className="w-full px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] focus:outline-none focus:ring-2 focus:ring-light-primary/20"
              />
              <button
                type="button"
                disabled={isReadOnly}
                onClick={handleGenerateSoapDraft}
                className="self-start px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Generate SOAP Draft
              </button>
            </div>

            {/* Record Summary + Citations */}
            <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-lowest flex flex-col gap-1.5">
              <div className="text-[12px] font-medium text-light-on-surface">
                Record Summary (AI Draft)
              </div>
              <p className="text-[12px] text-light-on-surface-variant leading-[18px]">
                Prior outpatient note (Nov 12, 2026) documents mild
                hypertension. Lab #LAB-904 shows Troponin I 0.08 ng/mL. No
                invented symptoms or diagnoses added.
              </p>
              <div className="text-[11px] text-light-on-surface-variant">
                Sources: #ENC-902 · #LAB-904 · #IMG-312
              </div>
            </div>

            {/* Missing Fields & Inconsistencies */}
            <div className="flex flex-col gap-1.5">
              <div className="text-[11px] font-medium text-light-on-surface-variant uppercase tracking-wider">
                Missing &amp; Review Alerts
              </div>
              <div className="p-2 rounded bg-light-warning-container/70 text-light-on-warning-container text-[12px] flex items-start gap-2">
                <Info
                  className="w-4 h-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Latex allergy remains unverified—confirm with patient before
                  finalizing.
                </span>
              </div>
              <div className="p-2 rounded bg-light-surface-container-low text-light-on-surface text-[12px] flex items-start gap-2">
                <ClipboardCheck
                  className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  Tetanus immunization date missing from preventive history.
                </span>
              </div>
            </div>

            {/* Suggestion Review (Accept / Reject) + Audit Trail */}
            <div className="pt-2 border-t border-light-outline-variant flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-medium ${getSuggestionStatusClass(
                    aiSuggestionStatus,
                  )}`}
                >
                  {aiSuggestionStatus}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleRejectSuggestion}
                    className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[11px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={handleAcceptSuggestion}
                    className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary text-[11px] font-medium hover:bg-light-primary-container cursor-pointer"
                  >
                    Accept Draft
                  </button>
                </div>
              </div>
              <div className="p-2 rounded bg-light-surface-container-low text-[11px] text-light-on-surface-variant">
                {aiAuditTrail}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Finalize Confirmation Modal */}
      {finalizeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="finalize-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFinalizeOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <BadgeCheck
                className="w-6 h-6 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <h3
                  id="finalize-modal-title"
                  className="font-title text-[18px] font-semibold text-light-on-surface"
                >
                  Finalize Clinical Notes?
                </h3>
                <p className="text-[14px] text-light-on-surface-variant mt-1">
                  Once finalized, this SOAP note becomes part of{' '}
                  {patient.name}&apos;s permanent Clinical Records (#ENC-905)
                  and switches to read-only mode.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setFinalizeOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmFinalize}
                className="px-3.5 py-2 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Confirm &amp; Finalize
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Notes Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3
                id="preview-modal-title"
                className="font-title text-[18px] font-semibold text-light-on-surface"
              >
                SOAP Note Preview · #ENC-905
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview"
                className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-3 text-[13px] text-light-on-surface">
              <div>
                <strong>Subjective:</strong> {form.chiefComplaint || '—'} —{' '}
                {form.hpi || '—'}
              </div>
              <div>
                <strong>Objective:</strong> BP {form.bp || '—'}, HR{' '}
                {form.hr || '—'} bpm, SpO2 {form.spo2 || '—'}.{' '}
                {form.physicalExam || '—'}
              </div>
              <div>
                <strong>Assessment:</strong> {form.workingDx || '—'} (Provisional)
                · {form.confirmedDx || '—'} (Confirmed)
              </div>
              <div>
                <strong>Plan:</strong> {form.treatmentPlan || '—'}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Edit Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
