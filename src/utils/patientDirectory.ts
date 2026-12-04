import type { DashboardPatient } from '../data/dashboardData';

export type PatientSortField = 'id' | 'name' | 'lastVisit';

export interface PatientFilters {
  query: string;
  status: string;
  gender: string;
  ageRange: string;
  department: string;
  doctor: string;
  regDate: string;
}

export const DEFAULT_PATIENT_FILTERS: PatientFilters = {
  query: '',
  status: '',
  gender: '',
  ageRange: '',
  department: '',
  doctor: '',
  regDate: '',
};

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function normalizePatientIdNumber(id: string): number {
  const digits = id.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function filterPatients(
  patients: DashboardPatient[],
  filters: PatientFilters,
): DashboardPatient[] {
  const q = filters.query.trim().toLowerCase();
  return patients.filter((p) => {
    if (
      q &&
      !(
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      )
    ) {
      return false;
    }
    if (filters.status && p.recordStatus !== filters.status) return false;
    if (filters.gender && p.gender !== filters.gender) return false;
    if (filters.department && p.department !== filters.department) return false;
    if (filters.doctor && p.doctor !== filters.doctor) return false;
    if (filters.regDate && p.regDate !== filters.regDate) return false;
    if (filters.ageRange) {
      if (filters.ageRange === '0-17' && p.age > 17) return false;
      if (filters.ageRange === '18-45' && (p.age < 18 || p.age > 45)) return false;
      if (filters.ageRange === '46-65' && (p.age < 46 || p.age > 65)) return false;
      if (filters.ageRange === '65+' && p.age < 65) return false;
    }
    return true;
  });
}

export function sortPatients(
  patients: DashboardPatient[],
  field: PatientSortField,
  asc: boolean,
): DashboardPatient[] {
  const copy = [...patients];
  copy.sort((a, b) => {
    let cmp = 0;
    if (field === 'id') {
      cmp = normalizePatientIdNumber(a.id) - normalizePatientIdNumber(b.id);
    } else if (field === 'name') {
      cmp = a.name.localeCompare(b.name);
    } else {
      cmp = a.lastVisit.localeCompare(b.lastVisit);
    }
    return asc ? cmp : -cmp;
  });
  return copy;
}

export function paginatePatients(
  patients: DashboardPatient[],
  page: number,
  rowsPerPage: number,
): {
  items: DashboardPatient[];
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
} {
  const safeRows = Math.max(1, rowsPerPage);
  const totalPages = Math.max(1, Math.ceil(patients.length / safeRows));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safeRows;
  const items = patients.slice(start, start + safeRows);
  return {
    items,
    totalPages,
    currentPage,
    startIndex: patients.length === 0 ? 0 : start + 1,
    endIndex: Math.min(start + safeRows, patients.length),
  };
}

export function computePatientStats(
  patients: DashboardPatient[],
  seedPatients: DashboardPatient[],
) {
  const baseTotal = 14820;
  const baseActive = 13410;
  const baseNewThisMonth = 412;
  const baseInactive = 1410;

  const addedCount = Math.max(0, patients.length - seedPatients.length);
  const seedInactiveCount = seedPatients.filter(
    (p) => p.recordStatus === 'Inactive',
  ).length;
  const currentInactiveCount = patients.filter(
    (p) => p.recordStatus === 'Inactive',
  ).length;
  const inactiveDelta = currentInactiveCount - seedInactiveCount;

  const total = baseTotal + addedCount;
  const inactive = Math.max(0, baseInactive + inactiveDelta);
  const active = Math.max(0, baseActive + addedCount - inactiveDelta);
  const newThisMonth = baseNewThisMonth + addedCount;

  return {
    total,
    active,
    newThisMonth,
    inactive,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function patientsToCsv(patients: DashboardPatient[]): string {
  const header = [
    'Patient ID',
    'Patient Name',
    'Age',
    'Gender',
    'Phone',
    'Email',
    'Department',
    'Assigned Doctor',
    'Care Setting',
    'Registration Date',
    'Last Visit',
    'Record Status',
  ].join(',');

  const lines = patients.map((p) =>
    [
      p.id,
      p.name,
      p.age,
      p.gender,
      p.phone,
      p.email,
      p.department,
      p.doctor,
      p.status,
      p.regDate,
      p.lastVisit,
      p.recordStatus,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}
