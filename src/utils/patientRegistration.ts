import type { DashboardPatient } from '../data/dashboardData';
import { getInitials, normalizePatientIdNumber } from './patientDirectory';

export interface PatientRegistrationFormValues {
  // 1. Personal Information
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  gender: '' | 'Female' | 'Male' | 'Other' | 'Prefer not to say';
  bloodGroup: string;
  maritalStatus: string;
  nationality: string;
  profilePhotoName: string;
  // 2. Contact Information
  phone: string;
  altPhone: string;
  email: string;
  country: string;
  city: string;
  state: string;
  streetAddress: string;
  postalCode: string;
  // 3. Emergency Contact
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  emergencyAltPhone: string;
  // 4. Medical Information (Optional, Patient-Reported)
  allergies: string;
  conditions: string;
  history: string;
  medications: string;
  pharmacy: string;
  // 5. Administrative Information
  category: 'Outpatient' | 'Inpatient' | 'Emergency';
  doctor: string;
  department: string;
  notes: string;
  // 6. Insurance Information (Optional)
  insuranceProvider: string;
  policyNumber: string;
  insurancePlan: string;
  coverageExpiry: string;
}

export const INITIAL_REGISTRATION_VALUES: PatientRegistrationFormValues = {
  firstName: '',
  middleName: '',
  lastName: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  maritalStatus: '',
  nationality: '',
  profilePhotoName: '',
  phone: '',
  altPhone: '',
  email: '',
  country: '',
  city: '',
  state: '',
  streetAddress: '',
  postalCode: '',
  emergencyName: '',
  emergencyRelation: '',
  emergencyPhone: '',
  emergencyAltPhone: '',
  allergies: '',
  conditions: '',
  history: '',
  medications: '',
  pharmacy: '',
  category: 'Outpatient',
  doctor: '',
  department: '',
  notes: '',
  insuranceProvider: '',
  policyNumber: '',
  insurancePlan: '',
  coverageExpiry: '',
};

export type RegistrationFieldErrors = Partial<
  Record<
    'firstName' | 'lastName' | 'dob' | 'gender' | 'phone' | 'email' | 'country',
    string
  >
>;

export interface RegistrationValidationResult {
  isValid: boolean;
  errors: RegistrationFieldErrors;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function validatePatientRegistration(
  values: PatientRegistrationFormValues,
  referenceDateIso = '2026-12-03',
): RegistrationValidationResult {
  const errors: RegistrationFieldErrors = {};

  if (!values.firstName.trim()) {
    errors.firstName = 'First name is required.';
  }
  if (!values.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  }

  const dobTrimmed = values.dob.trim();
  if (!dobTrimmed || !/^\d{4}-\d{2}-\d{2}$/.test(dobTrimmed)) {
    errors.dob = 'Valid date of birth is required.';
  } else {
    const parsed = new Date(`${dobTrimmed}T00:00:00Z`);
    const ref = new Date(`${referenceDateIso}T00:00:00Z`);
    const [y, m, d] = dobTrimmed.split('-').map(Number);
    const matchesCalendar =
      parsed.getUTCFullYear() === y &&
      parsed.getUTCMonth() + 1 === m &&
      parsed.getUTCDate() === d;
    if (!matchesCalendar || parsed > ref || y < 1900) {
      errors.dob = 'Valid date of birth is required.';
    }
  }

  if (!values.gender) {
    errors.gender = 'Please select a gender.';
  }

  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!values.phone.trim() || phoneDigits.length < 7) {
    errors.phone = 'Valid phone number is required.';
  }

  const emailTrimmed = values.email.trim();
  if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.country.trim()) {
    errors.country = 'Country is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function findDuplicatePatient(
  values: Pick<PatientRegistrationFormValues, 'firstName' | 'lastName' | 'email' | 'phone'>,
  existingPatients: DashboardPatient[],
): DashboardPatient | null {
  const fn = values.firstName.trim().toLowerCase();
  const ln = values.lastName.trim().toLowerCase();
  const fullName = fn && ln ? `${fn} ${ln}` : '';
  const email = values.email.trim().toLowerCase();
  const phoneDigits = values.phone.replace(/\D/g, '');

  for (const patient of existingPatients) {
    if (fullName && patient.name.trim().toLowerCase() === fullName) {
      return patient;
    }
    if (email && patient.email.trim().toLowerCase() === email) {
      return patient;
    }
    if (phoneDigits.length >= 7) {
      const existingDigits = patient.phone.replace(/\D/g, '');
      if (existingDigits && existingDigits === phoneDigits) {
        return patient;
      }
    }
  }

  return null;
}

export function calculateAgeFromDob(
  dobIso: string,
  referenceDateIso = '2026-12-03',
): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso.trim())) return 0;
  const [by, bm, bd] = dobIso.split('-').map(Number);
  const [ry, rm, rd] = referenceDateIso.split('-').map(Number);
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function formatDobDisplay(dobIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso.trim())) return dobIso;
  const [y, m, d] = dobIso.split('-').map(Number);
  const monthLabel = MONTH_NAMES[m - 1];
  if (!monthLabel) return dobIso;
  return `${monthLabel} ${String(d).padStart(2, '0')}, ${y}`;
}

export function hasUnsavedRegistrationInput(
  values: PatientRegistrationFormValues,
): boolean {
  return (Object.keys(INITIAL_REGISTRATION_VALUES) as (keyof PatientRegistrationFormValues)[]).some(
    (key) => values[key] !== INITIAL_REGISTRATION_VALUES[key],
  );
}

export function buildRegisteredPatient(
  values: PatientRegistrationFormValues,
  existingPatients: DashboardPatient[],
): DashboardPatient {
  const maxIdNum = existingPatients.reduce(
    (max, p) => Math.max(max, normalizePatientIdNumber(p.id)),
    4821,
  );
  const nextId = `#MV-${maxIdNum + 1}`;

  const fullName = [values.firstName, values.middleName, values.lastName]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ');

  const mappedGender: DashboardPatient['gender'] =
    values.gender === 'Female' || values.gender === 'Male' ? values.gender : 'Other';

  const mappedStatus: DashboardPatient['status'] =
    values.category === 'Emergency'
      ? 'Observation'
      : values.category === 'Inpatient'
        ? 'Inpatient'
        : 'Outpatient';

  const addressParts = [
    values.streetAddress.trim(),
    values.city.trim(),
    values.state.trim(),
    values.postalCode.trim(),
    values.country.trim(),
  ].filter(Boolean);

  const emergencyName = values.emergencyName.trim();
  const emergencyRelation = values.emergencyRelation.trim();
  const emergencyPhone = values.emergencyPhone.trim();
  let emergencyContact: string | undefined;
  if (emergencyName || emergencyPhone) {
    const label = emergencyName
      ? emergencyRelation
        ? `${emergencyName} (${emergencyRelation})`
        : emergencyName
      : 'Emergency Contact';
    emergencyContact = emergencyPhone ? `${label} · ${emergencyPhone}` : label;
  }

  const insurerParts = [
    values.insuranceProvider.trim(),
    values.insurancePlan.trim(),
  ]
    .filter(Boolean)
    .join(' ');
  const policyTrimmed = values.policyNumber.trim();
  const insurer =
    insurerParts && policyTrimmed
      ? `${insurerParts} · Policy #${policyTrimmed}`
      : insurerParts || (policyTrimmed ? `Policy #${policyTrimmed}` : undefined);

  const fallbackEmailSlug = `${values.firstName.trim()}.${values.lastName.trim()}`
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '');

  return {
    id: nextId,
    name: fullName,
    initials: getInitials(fullName),
    age: calculateAgeFromDob(values.dob),
    gender: mappedGender,
    phone: values.phone.trim(),
    email: values.email.trim() || `${fallbackEmailSlug || 'patient'}@demo.medvex`,
    registered: 'Dec 03, 2026',
    regDate: '2026-12-03',
    lastVisit: '2026-12-03',
    doctor: values.doctor.trim() || 'Unassigned',
    department: values.department.trim() || 'General Medicine',
    status: mappedStatus,
    recordStatus: 'Active',
    dob: formatDobDisplay(values.dob),
    bloodGroup: values.bloodGroup || undefined,
    address: addressParts.length > 0 ? addressParts.join(', ') : undefined,
    emergencyContact,
    insurer,
  };
}
