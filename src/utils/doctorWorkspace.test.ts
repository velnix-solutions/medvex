import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_PATIENTS,
  type DashboardAppointment,
} from '../data/dashboardData';
import {
  INITIAL_DOCTOR_QUEUE,
  computeDoctorWorkspaceMetrics,
  filterDoctorQueue,
  mergeNewBookingsIntoDoctorQueue,
} from './doctorWorkspace';

test('filterDoctorQueue matches query by name, PID, or reason and filters by status', () => {
  const byQuery = filterDoctorQueue(INITIAL_DOCTOR_QUEUE, '#MV-4818', 'all');
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].name, 'Marcus Chen');

  const byStatus = filterDoctorQueue(INITIAL_DOCTOR_QUEUE, '', 'Checked In');
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].id, 'APT-1047');

  const noMatches = filterDoctorQueue(INITIAL_DOCTOR_QUEUE, 'zzzz-none', 'Waiting');
  assert.equal(noMatches.length, 0);
});

test('computeDoctorWorkspaceMetrics reflects completed consultations and AI draft approval', () => {
  const baseline = computeDoctorWorkspaceMetrics(INITIAL_DOCTOR_QUEUE, []);
  assert.equal(baseline.todaysAppointments, 8);
  assert.equal(baseline.waitingPatients, 3);
  assert.equal(baseline.completedConsultations, 4);
  assert.equal(baseline.pendingNotes, 2);
  assert.equal(baseline.aiDraftLabel, '1 AI draft');

  const updatedQueue = INITIAL_DOCTOR_QUEUE.map((q) =>
    q.pid === '#MV-4821' ? { ...q, status: 'Completed' as const } : q,
  );
  const afterComplete = computeDoctorWorkspaceMetrics(updatedQueue, ['#MV-4821']);
  assert.equal(afterComplete.completedConsultations, 5);
  assert.equal(afterComplete.pendingNotes, 1);
  assert.equal(afterComplete.aiDraftLabel, '0 AI drafts pending');
});

test('mergeNewBookingsIntoDoctorQueue prepends newly booked appointments without duplicating seeds', () => {
  const seedIds = new Set(INITIAL_APPOINTMENTS.map((a) => a.id));
  const newApt: DashboardAppointment = {
    id: 'APT-1055',
    patient: 'Lucas Bennett',
    pid: '#MV-4820',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    time: '02:30 PM',
    type: 'New Consultation',
    status: 'Confirmed',
    department: 'Cardiology',
  };

  const merged = mergeNewBookingsIntoDoctorQueue(
    INITIAL_DOCTOR_QUEUE,
    [newApt, ...INITIAL_APPOINTMENTS],
    INITIAL_PATIENTS,
    seedIds,
  );

  assert.equal(merged.length, INITIAL_DOCTOR_QUEUE.length + 1);
  assert.equal(merged[0].id, 'APT-1055');
  assert.equal(merged[0].pid, '#MV-4820');
});
