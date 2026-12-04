import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Save,
  User,
} from 'lucide-react';
import type { DashboardPatient } from '../../data/dashboardData';
import {
  INITIAL_REGISTRATION_VALUES,
  buildRegisteredPatient,
  findDuplicatePatient,
  hasUnsavedRegistrationInput,
  validatePatientRegistration,
  type PatientRegistrationFormValues,
  type RegistrationFieldErrors,
} from '../../utils/patientRegistration';

const DRAFT_STORAGE_KEY = 'medvex_patient_registration_draft';

interface PatientRegistrationViewProps {
  existingPatients: DashboardPatient[];
  onGoDashboard: () => void;
  onBackToPatients: () => void;
  onPatientCreated: (patient: DashboardPatient) => void;
  onViewCreatedProfile: (patientId: string) => void;
  onReviewDuplicate: (patientId: string) => void;
  onNotify: (message: string) => void;
}

function loadSavedDraft(): PatientRegistrationFormValues | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PatientRegistrationFormValues>;
    return { ...INITIAL_REGISTRATION_VALUES, ...parsed };
  } catch {
    return null;
  }
}

export function PatientRegistrationView({
  existingPatients,
  onGoDashboard,
  onBackToPatients,
  onPatientCreated,
  onViewCreatedProfile,
  onReviewDuplicate,
  onNotify,
}: PatientRegistrationViewProps) {
  const [values, setValues] = useState<PatientRegistrationFormValues>(
    () => loadSavedDraft() ?? INITIAL_REGISTRATION_VALUES,
  );
  const [errors, setErrors] = useState<RegistrationFieldErrors>({});
  const [hasSubmittedError, setHasSubmittedError] = useState(false);
  const [duplicatePatient, setDuplicatePatient] = useState<DashboardPatient | null>(
    null,
  );
  const [draftSaved, setDraftSaved] = useState(false);
  const [medicalOpen, setMedicalOpen] = useState(true);
  const [insuranceOpen, setInsuranceOpen] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdPatient, setCreatedPatient] = useState<DashboardPatient | null>(null);
  const [pendingConfirmAction, setPendingConfirmAction] = useState<
    'reset' | 'cancel' | null
  >(null);

  const isDirty = hasUnsavedRegistrationInput(values);

  useEffect(() => {
    return () => {
      // Nothing persistent beyond optional localStorage draft
    };
  }, []);

  const updateField = <K extends keyof PatientRegistrationFormValues>(
    key: K,
    val: PatientRegistrationFormValues[K],
  ) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      if (duplicatePatient) {
        setDuplicatePatient(findDuplicatePatient(next, existingPatients));
      }
      return next;
    });

    if (key in errors) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key as keyof RegistrationFieldErrors];
        return copy;
      });
    }
    if (draftSaved) {
      setDraftSaved(false);
    }
  };

  const runDuplicateCheck = () => {
    setDuplicatePatient(findDuplicatePatient(values, existingPatients));
  };

  const handleSaveDraft = () => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
    setDraftSaved(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelClick = () => {
    if (!isDirty) {
      onBackToPatients();
      return;
    }
    setPendingConfirmAction('cancel');
  };

  const handleResetClick = () => {
    setPendingConfirmAction('reset');
  };

  const confirmDiscard = () => {
    const action = pendingConfirmAction;
    setPendingConfirmAction(null);
    if (action === 'reset') {
      setValues(INITIAL_REGISTRATION_VALUES);
      setErrors({});
      setHasSubmittedError(false);
      setDuplicatePatient(null);
      setDraftSaved(false);
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
    } else if (action === 'cancel') {
      onBackToPatients();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validatePatientRegistration(values);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setHasSubmittedError(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors({});
    setHasSubmittedError(false);
    setIsSubmitting(true);

    window.setTimeout(() => {
      const newPatient = buildRegisteredPatient(values, existingPatients);
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore storage error
      }
      setIsSubmitting(false);
      setDraftSaved(false);
      setDuplicatePatient(null);
      setCreatedPatient(newPatient);
      onPatientCreated(newPatient);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 250);
  };

  const handleRegisterAnother = () => {
    setValues(INITIAL_REGISTRATION_VALUES);
    setErrors({});
    setHasSubmittedError(false);
    setDuplicatePatient(null);
    setDraftSaved(false);
    setCreatedPatient(null);
  };

  const inputBaseClass =
    'px-3 py-2 rounded border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20';

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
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
              onClick={handleCancelClick}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Patients
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">Patient Registration</span>
          </nav>
          <h1 className="font-headline text-[24px] sm:text-[32px] leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
            Register New Patient
          </h1>
          <p className="text-[14px] text-light-on-surface-variant">
            Create a new patient record. Fields marked with * are required.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCancelClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium shadow-xs hover:bg-light-surface-container-low self-start sm:self-auto cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
          <span>Back to Patient List</span>
        </button>
      </section>

      {/* Duplicate Patient Warning Banner */}
      {duplicatePatient && !createdPatient && (
        <div
          role="alert"
          className="rounded-md border border-light-warning/30 bg-light-warning-container text-light-on-warning-container p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-light-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[14px] font-medium">
                Possible duplicate patient record detected
              </span>
              <span className="text-[12px]">
                A patient matching this name or contact details ({duplicatePatient.id} ·{' '}
                {duplicatePatient.name}) already exists. Review the existing profile before
                creating a new record.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onReviewDuplicate(duplicatePatient.id)}
            className="px-3 py-1.5 rounded bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium border border-light-outline-variant shrink-0 hover:bg-light-surface-container cursor-pointer"
          >
            Review Existing Record
          </button>
        </div>
      )}

      {/* Draft Saved Banner */}
      {draftSaved && !createdPatient && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px]"
        >
          <div className="flex items-center gap-2">
            <Save className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span>Registration draft saved locally.</span>
          </div>
          <button
            type="button"
            onClick={() => setDraftSaved(false)}
            className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Submission Failure Banner */}
      {hasSubmittedError && !createdPatient && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container text-[13px]"
        >
          <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
          <span>Please correct the highlighted required fields before submitting.</span>
        </div>
      )}

      {/* Registration Success Confirmation */}
      {createdPatient ? (
        <section
          aria-live="polite"
          className="rounded-md border border-light-success/30 bg-light-success-container text-light-on-success-container p-6 flex flex-col gap-4 max-w-5xl"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-7 h-7 text-light-success shrink-0"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-[20px] font-semibold">
                Patient Registered Successfully
              </h2>
              <p className="text-[14px]">
                Unique Patient ID{' '}
                <strong className="tabular-nums">{createdPatient.id}</strong> (
                {createdPatient.name}) has been created and logged in the clinical audit
                trail.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onViewCreatedProfile(createdPatient.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>View Patient Profile</span>
            </button>
            <button
              type="button"
              onClick={handleRegisterAnother}
              className="px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              Register Another Patient
            </button>
          </div>
        </section>
      ) : (
        /* Multi-Section Registration Form */
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-6 max-w-5xl"
        >
          {/* Section 1: Personal Information */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="pb-2 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                1. Personal Information
              </h2>
              <p className="text-[12px] text-light-on-surface-variant">
                Core demographic details for patient identification.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="first-name"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  First Name *
                </label>
                <input
                  id="first-name"
                  name="firstName"
                  type="text"
                  required
                  value={values.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  onBlur={runDuplicateCheck}
                  placeholder="e.g. Hannah"
                  aria-invalid={Boolean(errors.firstName)}
                  className={`${inputBaseClass} ${
                    errors.firstName
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                />
                {errors.firstName && (
                  <span className="text-[12px] text-light-error">{errors.firstName}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="middle-name"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Middle Name
                </label>
                <input
                  id="middle-name"
                  name="middleName"
                  type="text"
                  value={values.middleName}
                  onChange={(e) => updateField('middleName', e.target.value)}
                  placeholder="Optional"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="last-name"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Last Name *
                </label>
                <input
                  id="last-name"
                  name="lastName"
                  type="text"
                  required
                  value={values.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  onBlur={runDuplicateCheck}
                  placeholder="e.g. Abbott"
                  aria-invalid={Boolean(errors.lastName)}
                  className={`${inputBaseClass} ${
                    errors.lastName
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                />
                {errors.lastName && (
                  <span className="text-[12px] text-light-error">{errors.lastName}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="dob"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Date of Birth *
                </label>
                <input
                  id="dob"
                  name="dob"
                  type="date"
                  required
                  max="2026-12-03"
                  value={values.dob}
                  onChange={(e) => updateField('dob', e.target.value)}
                  aria-invalid={Boolean(errors.dob)}
                  className={`${inputBaseClass} tabular-nums ${
                    errors.dob ? 'border-light-error' : 'border-light-outline-variant'
                  }`}
                />
                {errors.dob && (
                  <span className="text-[12px] text-light-error">{errors.dob}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="gender"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Gender *
                </label>
                <select
                  id="gender"
                  name="gender"
                  required
                  value={values.gender}
                  onChange={(e) =>
                    updateField(
                      'gender',
                      e.target.value as PatientRegistrationFormValues['gender'],
                    )
                  }
                  aria-invalid={Boolean(errors.gender)}
                  className={`${inputBaseClass} ${
                    errors.gender
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                {errors.gender && (
                  <span className="text-[12px] text-light-error">{errors.gender}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="blood-group"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Blood Group (optional)
                </label>
                <select
                  id="blood-group"
                  name="bloodGroup"
                  value={values.bloodGroup}
                  onChange={(e) => updateField('bloodGroup', e.target.value)}
                  className={`${inputBaseClass} border-light-outline-variant`}
                >
                  <option value="">Unknown / Not recorded</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="marital-status"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Marital Status (optional)
                </label>
                <select
                  id="marital-status"
                  name="maritalStatus"
                  value={values.maritalStatus}
                  onChange={(e) => updateField('maritalStatus', e.target.value)}
                  className={`${inputBaseClass} border-light-outline-variant`}
                >
                  <option value="">Select status</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="nationality"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Nationality (optional)
                </label>
                <input
                  id="nationality"
                  name="nationality"
                  type="text"
                  value={values.nationality}
                  onChange={(e) => updateField('nationality', e.target.value)}
                  placeholder="e.g. United States"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="profile-photo"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Profile Photo (optional)
                </label>
                <input
                  id="profile-photo"
                  name="profilePhoto"
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    updateField(
                      'profilePhotoName',
                      e.target.files?.[0]?.name ?? '',
                    )
                  }
                  className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] text-light-on-surface-variant file:mr-2.5 file:px-2.5 file:py-1 file:rounded file:border-0 file:bg-light-surface-container-low file:text-light-on-surface file:text-[12px] file:font-medium hover:file:bg-light-surface-container file:cursor-pointer"
                />
                {values.profilePhotoName && (
                  <span className="text-[11px] text-light-on-surface-variant truncate">
                    Selected: {values.profilePhotoName}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Section 2: Contact Information */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="pb-2 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                2. Contact Information
              </h2>
              <p className="text-[12px] text-light-on-surface-variant">
                Primary communication channels and residential address.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="phone"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Phone Number *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={values.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  onBlur={runDuplicateCheck}
                  placeholder="+1 (555) 204-8812"
                  aria-invalid={Boolean(errors.phone)}
                  className={`${inputBaseClass} tabular-nums ${
                    errors.phone
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                />
                {errors.phone && (
                  <span className="text-[12px] text-light-error">{errors.phone}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="alt-phone"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Alternate Phone Number
                </label>
                <input
                  id="alt-phone"
                  name="altPhone"
                  type="tel"
                  value={values.altPhone}
                  onChange={(e) => updateField('altPhone', e.target.value)}
                  placeholder="Optional"
                  className={`${inputBaseClass} tabular-nums border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="email"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  onBlur={runDuplicateCheck}
                  placeholder="patient@example.org"
                  aria-invalid={Boolean(errors.email)}
                  className={`${inputBaseClass} ${
                    errors.email
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                />
                {errors.email && (
                  <span className="text-[12px] text-light-error">{errors.email}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="country"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Country *
                </label>
                <select
                  id="country"
                  name="country"
                  required
                  value={values.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  aria-invalid={Boolean(errors.country)}
                  className={`${inputBaseClass} ${
                    errors.country
                      ? 'border-light-error'
                      : 'border-light-outline-variant'
                  }`}
                >
                  <option value="">Select country</option>
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                </select>
                {errors.country && (
                  <span className="text-[12px] text-light-error">{errors.country}</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="city"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  City
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={values.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  placeholder="e.g. Boston"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="state"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  State / Province
                </label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  value={values.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  placeholder="e.g. MA"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="md:col-span-2 flex flex-col gap-1">
                <label
                  htmlFor="street-address"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Street Address
                </label>
                <input
                  id="street-address"
                  name="streetAddress"
                  type="text"
                  value={values.streetAddress}
                  onChange={(e) => updateField('streetAddress', e.target.value)}
                  placeholder="Street and apartment/suite number"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="postal-code"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Postal Code
                </label>
                <input
                  id="postal-code"
                  name="postalCode"
                  type="text"
                  value={values.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value)}
                  placeholder="e.g. 02115"
                  className={`${inputBaseClass} tabular-nums border-light-outline-variant`}
                />
              </div>
            </div>
          </section>

          {/* Section 3: Emergency Contact */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="pb-2 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                3. Emergency Contact
              </h2>
              <p className="text-[12px] text-light-on-surface-variant">
                Authorized next-of-kin or emergency representative.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emergency-name"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Contact Person Name
                </label>
                <input
                  id="emergency-name"
                  name="emergencyName"
                  type="text"
                  value={values.emergencyName}
                  onChange={(e) => updateField('emergencyName', e.target.value)}
                  placeholder="Full name"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emergency-relation"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Relationship
                </label>
                <input
                  id="emergency-relation"
                  name="emergencyRelation"
                  type="text"
                  value={values.emergencyRelation}
                  onChange={(e) => updateField('emergencyRelation', e.target.value)}
                  placeholder="e.g. Spouse, Parent, Guardian"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emergency-phone"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Phone Number
                </label>
                <input
                  id="emergency-phone"
                  name="emergencyPhone"
                  type="tel"
                  value={values.emergencyPhone}
                  onChange={(e) => updateField('emergencyPhone', e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className={`${inputBaseClass} tabular-nums border-light-outline-variant`}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emergency-alt-phone"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Alternate Phone Number
                </label>
                <input
                  id="emergency-alt-phone"
                  name="emergencyAltPhone"
                  type="tel"
                  value={values.emergencyAltPhone}
                  onChange={(e) => updateField('emergencyAltPhone', e.target.value)}
                  placeholder="Optional"
                  className={`${inputBaseClass} tabular-nums border-light-outline-variant`}
                />
              </div>
            </div>
          </section>

          {/* Section 4: Medical Information (Collapsible, Patient-Reported) */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                  4. Medical Information (Optional)
                </h2>
                <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
                  Patient-Reported · Unverified
                </span>
              </div>
              <button
                type="button"
                aria-expanded={medicalOpen}
                onClick={() => setMedicalOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
              >
                <span>{medicalOpen ? 'Collapse section' : 'Expand section'}</span>
                {medicalOpen ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {medicalOpen && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="known-allergies"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Known Allergies
                  </label>
                  <textarea
                    id="known-allergies"
                    name="allergies"
                    rows={2}
                    value={values.allergies}
                    onChange={(e) => updateField('allergies', e.target.value)}
                    placeholder="Patient-reported allergies (requires clinician verification)"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="existing-conditions"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Existing Medical Conditions
                  </label>
                  <textarea
                    id="existing-conditions"
                    name="conditions"
                    rows={2}
                    value={values.conditions}
                    onChange={(e) => updateField('conditions', e.target.value)}
                    placeholder="Optional; no diagnosis required during registration"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="md:col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="medical-history"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Relevant Medical History
                  </label>
                  <textarea
                    id="medical-history"
                    name="history"
                    rows={2}
                    value={values.history}
                    onChange={(e) => updateField('history', e.target.value)}
                    placeholder="Past surgeries or hospitalizations reported by patient"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="current-medications"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Current Medications (optional)
                  </label>
                  <input
                    id="current-medications"
                    name="medications"
                    type="text"
                    value={values.medications}
                    onChange={(e) => updateField('medications', e.target.value)}
                    placeholder="e.g. Lisinopril 10mg"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="preferred-pharmacy"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Preferred Pharmacy (optional)
                  </label>
                  <input
                    id="preferred-pharmacy"
                    name="pharmacy"
                    type="text"
                    value={values.pharmacy}
                    onChange={(e) => updateField('pharmacy', e.target.value)}
                    placeholder="Pharmacy name & location"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Section 5: Administrative Information */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="pb-2 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                5. Administrative Information
              </h2>
              <p className="text-[12px] text-light-on-surface-variant">
                System identifiers and care assignment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="patient-id"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Patient ID (system-generated)
                </label>
                <input
                  id="patient-id"
                  type="text"
                  value="Auto-assigned on save"
                  disabled
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant text-[14px] cursor-not-allowed"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="reg-date"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Registration Date
                </label>
                <input
                  id="reg-date"
                  type="text"
                  value="Dec 03, 2026"
                  disabled
                  className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant text-[14px] cursor-not-allowed tabular-nums"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="patient-category"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Patient Category
                </label>
                <select
                  id="patient-category"
                  name="category"
                  value={values.category}
                  onChange={(e) =>
                    updateField(
                      'category',
                      e.target.value as PatientRegistrationFormValues['category'],
                    )
                  }
                  className={`${inputBaseClass} border-light-outline-variant`}
                >
                  <option value="Outpatient">Outpatient</option>
                  <option value="Inpatient">Inpatient</option>
                  <option value="Emergency">Emergency</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="assigned-doctor"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Assigned Doctor (optional)
                </label>
                <select
                  id="assigned-doctor"
                  name="doctor"
                  value={values.doctor}
                  onChange={(e) => updateField('doctor', e.target.value)}
                  className={`${inputBaseClass} border-light-outline-variant`}
                >
                  <option value="">Unassigned</option>
                  <option value="Dr. Elena Vance">Dr. Elena Vance</option>
                  <option value="Dr. Julian Brooks">Dr. Julian Brooks</option>
                  <option value="Dr. Priya Nair">Dr. Priya Nair</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="department"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Department (optional)
                </label>
                <select
                  id="department"
                  name="department"
                  value={values.department}
                  onChange={(e) => updateField('department', e.target.value)}
                  className={`${inputBaseClass} border-light-outline-variant`}
                >
                  <option value="">Select department</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                </select>
              </div>

              <div className="md:col-span-2 lg:col-span-3 flex flex-col gap-1">
                <label
                  htmlFor="reg-notes"
                  className="text-[12px] font-medium text-light-on-surface"
                >
                  Registration Notes
                </label>
                <textarea
                  id="reg-notes"
                  name="notes"
                  rows={2}
                  value={values.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Administrative intake notes (visible to authorized staff)"
                  className={`${inputBaseClass} border-light-outline-variant`}
                />
              </div>
            </div>
          </section>

          {/* Section 6: Insurance Information (Optional, Collapsible) */}
          <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-6 shadow-xs flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
              <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                6. Insurance Information (Optional)
              </h2>
              <button
                type="button"
                aria-expanded={insuranceOpen}
                onClick={() => setInsuranceOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
              >
                <span>{insuranceOpen ? 'Collapse section' : 'Expand section'}</span>
                {insuranceOpen ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {insuranceOpen && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="insurance-provider"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Insurance Provider
                  </label>
                  <input
                    id="insurance-provider"
                    name="insuranceProvider"
                    type="text"
                    value={values.insuranceProvider}
                    onChange={(e) => updateField('insuranceProvider', e.target.value)}
                    placeholder="e.g. BlueCross Clinical"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="policy-number"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Policy Number
                  </label>
                  <input
                    id="policy-number"
                    name="policyNumber"
                    type="text"
                    value={values.policyNumber}
                    onChange={(e) => updateField('policyNumber', e.target.value)}
                    placeholder="e.g. BC-88412"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="insurance-plan"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Insurance Plan
                  </label>
                  <input
                    id="insurance-plan"
                    name="insurancePlan"
                    type="text"
                    value={values.insurancePlan}
                    onChange={(e) => updateField('insurancePlan', e.target.value)}
                    placeholder="e.g. Gold PPO"
                    className={`${inputBaseClass} border-light-outline-variant`}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="coverage-expiry"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Coverage Expiry Date
                  </label>
                  <input
                    id="coverage-expiry"
                    name="coverageExpiry"
                    type="date"
                    value={values.coverageExpiry}
                    onChange={(e) => updateField('coverageExpiry', e.target.value)}
                    className={`${inputBaseClass} tabular-nums border-light-outline-variant`}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Form Actions */}
          <section className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCancelClick}
                className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetClick}
                className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Reset Form
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container cursor-pointer"
              >
                Save as Draft
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-70 cursor-pointer"
            >
              {isSubmitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isSubmitting ? 'Registering...' : 'Register Patient'}</span>
            </button>
          </section>
        </form>
      )}

      {/* Confirmation Dialog (Reset Form / Unsaved Changes) */}
      {pendingConfirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-discard-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingConfirmAction(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40"
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-4">
            <h2
              id="confirm-discard-title"
              className="font-title text-[18px] font-semibold text-light-on-surface"
            >
              Discard entered information?
            </h2>
            <p className="text-[14px] text-light-on-surface-variant">
              Any unsaved patient registration details will be cleared.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingConfirmAction(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={confirmDiscard}
                className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium hover:opacity-90 cursor-pointer"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
