import assert from 'node:assert/strict';
import test from 'node:test';
import {
  admissionsToCsv,
  admitPatientToBed,
  computeInpatientMetrics,
  dischargeInpatient,
  filterAdmissions,
  INITIAL_ADMISSION_REQUESTS,
  INITIAL_HOSPITAL_BEDS,
  INITIAL_INPATIENT_ADMISSIONS,
  INITIAL_TRANSFER_RECORDS,
  markBedAvailable,
  transferPatientToBed,
} from './inpatientManagement';

test('filterAdmissions filters by search query and status', () => {
  const byQuery = filterAdmissions(INITIAL_INPATIENT_ADMISSIONS, {
    query: 'Hannah',
    status: 'all',
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, 'ADM-2041');

  const byBed = filterAdmissions(INITIAL_INPATIENT_ADMISSIONS, {
    query: '4A-02',
    status: 'all',
  });
  assert.equal(byBed.length, 1);
  assert.equal(byBed[0].patientName, 'David Lindqvist');

  const byStatus = filterAdmissions(INITIAL_INPATIENT_ADMISSIONS, {
    query: '',
    status: 'Discharge Pending',
  });
  assert.equal(byStatus.length, 1);
  assert.equal(byStatus[0].id, 'ADM-2038');
});

test('computeInpatientMetrics computes exact 318 / 62 / 318 / 11 / 19 / 84% baseline', () => {
  const metrics = computeInpatientMetrics(
    INITIAL_INPATIENT_ADMISSIONS,
    INITIAL_HOSPITAL_BEDS,
    INITIAL_ADMISSION_REQUESTS,
  );
  assert.deepEqual(metrics, {
    admittedCount: 318,
    availableBeds: 62,
    occupiedBeds: 318,
    pendingAdmits: 11,
    expectedDischarges: 19,
    occupancyRate: 84,
    cleaningBedsCount: 1,
  });
});

test('admitPatientToBed validates available beds, updates bed census and pending request', () => {
  const invalid = admitPatientToBed(
    INITIAL_INPATIENT_ADMISSIONS,
    INITIAL_HOSPITAL_BEDS,
    INITIAL_ADMISSION_REQUESTS,
    {
      patientName: 'Lucas Bennett',
      patientId: '#MV-4820',
      ward: 'ICU Step-Down',
      bedId: '4B-01', // Occupied
      doctor: 'Dr. Elena Vance',
    },
  );
  assert.ok(invalid.error);

  const valid = admitPatientToBed(
    INITIAL_INPATIENT_ADMISSIONS,
    INITIAL_HOSPITAL_BEDS,
    INITIAL_ADMISSION_REQUESTS,
    {
      patientName: 'Lucas Bennett',
      patientId: '#MV-4820',
      ward: 'ICU Step-Down',
      bedId: '4B-03',
      doctor: 'Dr. Elena Vance',
    },
  );
  assert.equal(valid.error, undefined);
  assert.equal(valid.admission?.id, 'ADM-2042');
  assert.equal(
    valid.nextBeds.find((b) => b.id === '4B-03')?.status,
    'Occupied',
  );
  assert.equal(
    valid.nextRequests.find((r) => r.id === 'REQ-512')?.status,
    'Approved & Admitted',
  );

  const nextMetrics = computeInpatientMetrics(
    valid.nextAdmissions,
    valid.nextBeds,
    valid.nextRequests,
  );
  assert.equal(nextMetrics.admittedCount, 319);
  assert.equal(nextMetrics.availableBeds, 61);
  assert.equal(nextMetrics.pendingAdmits, 10);
});

test('transferPatientToBed and dischargeInpatient update bed turnover and audit transfers', () => {
  const transferred = transferPatientToBed(
    INITIAL_INPATIENT_ADMISSIONS,
    INITIAL_HOSPITAL_BEDS,
    INITIAL_TRANSFER_RECORDS,
    {
      admissionId: 'ADM-2041',
      targetBedId: '4A-05',
      reason: 'Step-down transfer after telemetry stabilization',
    },
  );
  assert.equal(transferred.error, undefined);
  assert.equal(
    transferred.nextBeds.find((b) => b.id === '4B-01')?.status,
    'Cleaning',
  );
  assert.equal(
    transferred.nextBeds.find((b) => b.id === '4A-05')?.status,
    'Occupied',
  );
  assert.equal(transferred.nextTransfers.length, 2);

  const cleanedBeds = markBedAvailable(transferred.nextBeds, '4B-01');
  assert.equal(cleanedBeds.find((b) => b.id === '4B-01')?.status, 'Available');
  const postCleanMetrics = computeInpatientMetrics(
    transferred.nextAdmissions,
    cleanedBeds,
    INITIAL_ADMISSION_REQUESTS,
  );
  assert.equal(postCleanMetrics.availableBeds, 62);

  const discharged = dischargeInpatient(
    transferred.nextAdmissions,
    cleanedBeds,
    'ADM-2038',
  );
  assert.equal(
    discharged.nextAdmissions.find((a) => a.id === 'ADM-2038')?.status,
    'Discharged',
  );
  assert.equal(
    discharged.nextBeds.find((b) => b.id === '4A-02')?.status,
    'Cleaning',
  );
});

test('admissionsToCsv exports valid CSV rows', () => {
  const csv = admissionsToCsv(INITIAL_INPATIENT_ADMISSIONS);
  const lines = csv.split('\n');
  assert.equal(lines.length, 4);
  assert.ok(lines[0].includes('Admission ID,Patient,Patient ID,Ward'));
  assert.ok(lines[1].includes('ADM-2041,Hannah Abbott,#MV-4821'));
});
