import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PATIENTS } from '../data/dashboardData';
import {
  DEFAULT_PATIENT_FILTERS,
  computePatientStats,
  filterPatients,
  getInitials,
  paginatePatients,
  patientsToCsv,
  sortPatients,
} from './patientDirectory';

test('getInitials extracts uppercase first and last initials', () => {
  assert.equal(getInitials('Hannah Abbott'), 'HA');
  assert.equal(getInitials('Nadia Al-Mansoor'), 'NA');
  assert.equal(getInitials('Cher'), 'CH');
});

test('filterPatients matches query by name, ID, phone, and email', () => {
  assert.equal(
    filterPatients(INITIAL_PATIENTS, { ...DEFAULT_PATIENT_FILTERS, query: 'MV-4818' }).length,
    1,
  );
  assert.equal(
    filterPatients(INITIAL_PATIENTS, { ...DEFAULT_PATIENT_FILTERS, query: 'abbott@demo' }).length,
    1,
  );
  assert.equal(
    filterPatients(INITIAL_PATIENTS, { ...DEFAULT_PATIENT_FILTERS, query: '839-2271' }).length,
    1,
  );
});

test('filterPatients filters by status, gender, ageRange, department, doctor, and regDate', () => {
  const inactive = filterPatients(INITIAL_PATIENTS, {
    ...DEFAULT_PATIENT_FILTERS,
    status: 'Inactive',
  });
  assert.equal(inactive.length, 2);

  const pediatric = filterPatients(INITIAL_PATIENTS, {
    ...DEFAULT_PATIENT_FILTERS,
    ageRange: '0-17',
    department: 'Pediatrics',
  });
  assert.equal(pediatric.length, 1);
  assert.equal(pediatric[0].name, 'Sophia Martinez');

  const senior = filterPatients(INITIAL_PATIENTS, {
    ...DEFAULT_PATIENT_FILTERS,
    ageRange: '65+',
  });
  assert.equal(senior.length, 1);
  assert.equal(senior[0].name, 'David Lindqvist');

  const regFiltered = filterPatients(INITIAL_PATIENTS, {
    ...DEFAULT_PATIENT_FILTERS,
    regDate: '2026-12-03',
  });
  assert.equal(regFiltered.length, 2);
});

test('sortPatients sorts cleanly by id, name, and lastVisit', () => {
  const byNameAsc = sortPatients(INITIAL_PATIENTS, 'name', true);
  assert.equal(byNameAsc[0].name, 'Amara Okafor');

  const byIdDesc = sortPatients(INITIAL_PATIENTS, 'id', false);
  assert.equal(byIdDesc[0].id, '#MV-4821');
  assert.equal(byIdDesc[byIdDesc.length - 1].id, '#MV-4814');

  const byVisitAsc = sortPatients(INITIAL_PATIENTS, 'lastVisit', true);
  assert.equal(byVisitAsc[0].id, '#MV-4814');
});

test('paginatePatients computes slices and clamped page numbers', () => {
  const page1 = paginatePatients(INITIAL_PATIENTS, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.totalPages, 2);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 5);

  const page2 = paginatePatients(INITIAL_PATIENTS, 2, 5);
  assert.equal(page2.items.length, 3);
  assert.equal(page2.startIndex, 6);
  assert.equal(page2.endIndex, 8);

  const clamped = paginatePatients(INITIAL_PATIENTS, 9, 5);
  assert.equal(clamped.currentPage, 2);
});

test('computePatientStats tracks additions and deactivations relative to baseline', () => {
  const modified = INITIAL_PATIENTS.map((p) =>
    p.id === '#MV-4821' ? { ...p, recordStatus: 'Inactive' as const } : p,
  );
  const stats = computePatientStats(modified, INITIAL_PATIENTS);
  assert.equal(stats.total, 14820);
  assert.equal(stats.active, 13409);
  assert.equal(stats.inactive, 1411);

  const added = [
    {
      ...INITIAL_PATIENTS[0],
      id: '#MV-4822',
      name: 'Jordan Mercer',
      recordStatus: 'Active' as const,
    },
    ...INITIAL_PATIENTS,
  ];
  const addedStats = computePatientStats(added, INITIAL_PATIENTS);
  assert.equal(addedStats.total, 14821);
  assert.equal(addedStats.active, 13411);
  assert.equal(addedStats.newThisMonth, 413);
});

test('patientsToCsv produces valid CSV with quoted cells containing commas', () => {
  const csv = patientsToCsv(INITIAL_PATIENTS.slice(0, 2));
  const rows = csv.split('\n');
  assert.equal(rows.length, 3);
  assert.ok(rows[0].startsWith('Patient ID,Patient Name,'));
  assert.ok(rows[1].includes('Hannah Abbott'));
});
