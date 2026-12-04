import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_APPOINTMENTS } from '../data/dashboardData';
import {
  DEFAULT_APPOINTMENT_FILTERS,
  appointmentsToCsv,
  buildBookedAppointment,
  computeAppointmentStats,
  filterAppointments,
  getDoctorTimeSlots,
  hasAppointmentConflict,
} from './appointmentManagement';

test('filterAppointments matches search query across patient, appt ID, PID, doctor, phone and dropdowns', () => {
  const byPid = filterAppointments(INITIAL_APPOINTMENTS, {
    ...DEFAULT_APPOINTMENT_FILTERS,
    query: '#MV-4818',
  });
  assert.equal(byPid.length, 1);
  assert.equal(byPid[0].id, 'APT-1042');

  const byDeptStatus = filterAppointments(INITIAL_APPOINTMENTS, {
    ...DEFAULT_APPOINTMENT_FILTERS,
    department: 'Cardiology',
    status: 'Confirmed',
  });
  assert.equal(byDeptStatus.length, 1);
  assert.equal(byDeptStatus[0].patient, 'David Lindqvist');

  const byType = filterAppointments(INITIAL_APPOINTMENTS, {
    ...DEFAULT_APPOINTMENT_FILTERS,
    type: 'Follow-up',
  });
  assert.equal(byType.length, 2);
});

test('computeAppointmentStats tracks newly booked and cancelled appointments', () => {
  const booked = buildBookedAppointment(
    {
      patientId: '#MV-4821',
      patientName: 'Hannah Abbott',
      patientPhone: '+1 (555) 204-8812',
      department: 'Cardiology',
      doctor: 'Dr. Elena Vance',
      date: '2026-12-03',
      time: '02:30 PM',
      type: 'Follow-up',
      notes: '',
    },
    INITIAL_APPOINTMENTS,
  );
  assert.equal(booked.id, 'APT-1047');

  const updated = [
    booked,
    ...INITIAL_APPOINTMENTS.map((a) =>
      a.id === 'APT-1045' ? { ...a, status: 'Cancelled' as const } : a,
    ),
  ];

  const stats = computeAppointmentStats(updated, INITIAL_APPOINTMENTS);
  assert.equal(stats.totalToday, 187);
  assert.equal(stats.cancelled, 17);
  assert.equal(stats.scheduled, 64);
});

test('hasAppointmentConflict and getDoctorTimeSlots detect booked and break slots', () => {
  assert.equal(
    hasAppointmentConflict(
      INITIAL_APPOINTMENTS,
      'Dr. Elena Vance',
      '2026-12-03',
      '09:30 AM',
    ),
    true,
  );
  assert.equal(
    hasAppointmentConflict(
      INITIAL_APPOINTMENTS,
      'Dr. Elena Vance',
      '2026-12-03',
      '12:00 PM',
    ),
    true,
  );
  assert.equal(
    hasAppointmentConflict(
      INITIAL_APPOINTMENTS,
      'Dr. Elena Vance',
      '2026-12-03',
      '02:30 PM',
    ),
    false,
  );

  const slots = getDoctorTimeSlots(
    INITIAL_APPOINTMENTS,
    'Dr. Elena Vance',
    '2026-12-03',
  );
  assert.equal(slots.find((s) => s.time === '09:30 AM')?.status, 'booked');
  assert.equal(slots.find((s) => s.time === '12:00 PM')?.status, 'break');
  assert.equal(slots.find((s) => s.time === '02:30 PM')?.status, 'available');
});

test('appointmentsToCsv formats valid CSV rows', () => {
  const csv = appointmentsToCsv(INITIAL_APPOINTMENTS);
  const lines = csv.split('\n');
  assert.equal(lines.length, 6);
  assert.ok(lines[0].startsWith('Appt ID,Patient,Patient ID'));
  assert.ok(lines[1].includes('APT-1042,Marcus Chen,#MV-4818'));
});
