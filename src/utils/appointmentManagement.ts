import type { AppointmentStatus, DashboardAppointment } from '../data/dashboardData';

export interface AppointmentFilters {
  query: string;
  status: string;
  department: string;
  type: string;
}

export const DEFAULT_APPOINTMENT_FILTERS: AppointmentFilters = {
  query: '',
  status: '',
  department: '',
  type: '',
};

export interface AppointmentBookingInput {
  patientId: string;
  patientName: string;
  patientPhone: string;
  department: string;
  doctor: string;
  date: string;
  time: string;
  type: string;
  notes: string;
}

export interface TimeSlotOption {
  time: string;
  status: 'available' | 'booked' | 'break';
  label: string;
}

export const CLINICIAN_SCHEDULES: {
  doctor: string;
  department: string;
  slots: { time: string; kind: 'open' | 'break' | 'unavailable'; label?: string }[];
}[] = [
  {
    doctor: 'Dr. Elena Vance',
    department: 'Cardiology',
    slots: [
      { time: '09:30 AM', kind: 'open' },
      { time: '10:00 AM', kind: 'open' },
      { time: '12:00 PM', kind: 'break', label: 'Break' },
      { time: '02:30 PM', kind: 'open' },
    ],
  },
  {
    doctor: 'Dr. Julian Brooks',
    department: 'General Medicine',
    slots: [
      { time: '10:30 AM', kind: 'open' },
      { time: '11:30 AM', kind: 'open' },
      { time: '01:00 PM', kind: 'unavailable', label: 'Unavailable' },
      { time: '02:30 PM', kind: 'open' },
    ],
  },
  {
    doctor: 'Dr. Priya Nair',
    department: 'Neurology',
    slots: [
      { time: '11:15 AM', kind: 'open' },
      { time: '01:30 PM', kind: 'open' },
      { time: '03:00 PM', kind: 'open' },
    ],
  },
];

export function filterAppointments(
  appointments: DashboardAppointment[],
  filters: AppointmentFilters,
): DashboardAppointment[] {
  const q = filters.query.trim().toLowerCase();
  return appointments.filter((a) => {
    if (
      q &&
      !(
        a.patient.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        (a.pid ?? '').toLowerCase().includes(q) ||
        a.doctor.toLowerCase().includes(q) ||
        (a.phone ?? '').toLowerCase().includes(q)
      )
    ) {
      return false;
    }
    if (filters.status && a.status !== filters.status) return false;
    if (filters.department && a.department !== filters.department) return false;
    if (filters.type && (a.type ?? 'Routine Check-up') !== filters.type) return false;
    return true;
  });
}

export function computeAppointmentStats(
  appointments: DashboardAppointment[],
  seedAppointments: DashboardAppointment[],
) {
  const baseTotal = 186;
  const baseScheduled = 64;
  const baseCompleted = 98;
  const baseCancelled = 16;
  const baseNoShow = 8;

  const countByStatus = (list: DashboardAppointment[], statuses: AppointmentStatus[]) =>
    list.filter((a) => statuses.includes(a.status)).length;

  const addedTotal = Math.max(0, appointments.length - seedAppointments.length);
  const scheduledDelta =
    countByStatus(appointments, ['Scheduled', 'Confirmed', 'Checked In']) -
    countByStatus(seedAppointments, ['Scheduled', 'Confirmed', 'Checked In']);
  const completedDelta =
    countByStatus(appointments, ['Completed']) -
    countByStatus(seedAppointments, ['Completed']);
  const cancelledDelta =
    countByStatus(appointments, ['Cancelled']) -
    countByStatus(seedAppointments, ['Cancelled']);
  const noShowDelta =
    countByStatus(appointments, ['No-Show']) -
    countByStatus(seedAppointments, ['No-Show']);

  return {
    totalToday: baseTotal + addedTotal,
    scheduled: Math.max(0, baseScheduled + scheduledDelta),
    completed: Math.max(0, baseCompleted + completedDelta),
    cancelled: Math.max(0, baseCancelled + cancelledDelta),
    noShow: Math.max(0, baseNoShow + noShowDelta),
  };
}

export function hasAppointmentConflict(
  appointments: DashboardAppointment[],
  doctor: string,
  date: string,
  time: string,
): boolean {
  if (time === '12:00 PM' || time === '01:00 PM') {
    return true;
  }
  return appointments.some(
    (a) =>
      a.status !== 'Cancelled' &&
      a.doctor === doctor &&
      (a.date ?? '2026-12-03') === date &&
      a.time === time,
  );
}

export function getDoctorTimeSlots(
  appointments: DashboardAppointment[],
  doctor: string,
  date: string,
): TimeSlotOption[] {
  const baseTimes = ['09:30 AM', '10:00 AM', '12:00 PM', '02:30 PM'];
  return baseTimes.map((time) => {
    if (time === '12:00 PM') {
      return { time, status: 'break', label: `${time} (Break)` };
    }
    const isBooked = appointments.some(
      (a) =>
        a.status !== 'Cancelled' &&
        a.doctor === doctor &&
        (a.date ?? '2026-12-03') === date &&
        a.time === time,
    );
    return isBooked
      ? { time, status: 'booked', label: `${time} (Booked)` }
      : { time, status: 'available', label: time };
  });
}

export function normalizeAppointmentIdNumber(id: string): number {
  const digits = id.replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function buildBookedAppointment(
  input: AppointmentBookingInput,
  existingAppointments: DashboardAppointment[],
): DashboardAppointment {
  const maxNum = existingAppointments.reduce(
    (max, a) => Math.max(max, normalizeAppointmentIdNumber(a.id)),
    1046,
  );
  return {
    id: `APT-${maxNum + 1}`,
    patient: input.patientName.trim(),
    pid: input.patientId.trim() || '#MV-NEW',
    doctor: input.doctor,
    department: input.department,
    date: input.date || '2026-12-03',
    time: input.time,
    type: input.type || 'New Consultation',
    phone: input.patientPhone.trim(),
    notes: input.notes.trim() || undefined,
    status: 'Confirmed',
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function appointmentsToCsv(appointments: DashboardAppointment[]): string {
  const header = [
    'Appt ID',
    'Patient',
    'Patient ID',
    'Doctor',
    'Department',
    'Date',
    'Time',
    'Type',
    'Status',
    'Phone',
  ].join(',');

  const lines = appointments.map((a) =>
    [
      a.id,
      a.patient,
      a.pid ?? '',
      a.doctor,
      a.department,
      a.date ?? '2026-12-03',
      a.time,
      a.type ?? 'Routine Check-up',
      a.status,
      a.phone ?? '',
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}
