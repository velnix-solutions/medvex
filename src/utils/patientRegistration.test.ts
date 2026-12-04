import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_PATIENTS } from '../data/dashboardData';
import {
  INITIAL_REGISTRATION_VALUES,
  buildRegisteredPatient,
  calculateAgeFromDob,
  findDuplicatePatient,
  formatDobDisplay,
  hasUnsavedRegistrationInput,
  validatePatientRegistration,
} from './patientRegistration';

test('validatePatientRegistration catches missing required fields and invalid email', () => {
  const emptyResult = validatePatientRegistration(INITIAL_REGISTRATION_VALUES);
  assert.equal(emptyResult.isValid, false);
  assert.equal(emptyResult.errors.firstName, 'First name is required.');
  assert.equal(emptyResult.errors.lastName, 'Last name is required.');
  assert.equal(emptyResult.errors.dob, 'Valid date of birth is required.');
  assert.equal(emptyResult.errors.gender, 'Please select a gender.');
  assert.equal(emptyResult.errors.phone, 'Valid phone number is required.');
  assert.equal(emptyResult.errors.country, 'Country is required.');
  assert.equal(emptyResult.errors.email, undefined);

  const badEmailResult = validatePatientRegistration({
    ...INITIAL_REGISTRATION_VALUES,
    firstName: 'Clara',
    lastName: 'Olsen',
    dob: '1991-05-14',
    gender: 'Female',
    phone: '+1 (555) 310-9910',
    country: 'United States',
    email: 'not-an-email',
  });
  assert.equal(badEmailResult.isValid, false);
  assert.equal(badEmailResult.errors.email, 'Please enter a valid email address.');
});

test('validatePatientRegistration passes when required fields and optional email are valid', () => {
  const result = validatePatientRegistration({
    ...INITIAL_REGISTRATION_VALUES,
    firstName: 'Clara',
    lastName: 'Olsen',
    dob: '1991-05-14',
    gender: 'Female',
    phone: '+1 (555) 310-9910',
    country: 'United States',
    email: 'c.olsen@demo.medvex',
  });
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('findDuplicatePatient matches existing patient by name, email, or phone', () => {
  const byName = findDuplicatePatient(
    { firstName: 'Hannah', lastName: 'Abbott', email: '', phone: '' },
    INITIAL_PATIENTS,
  );
  assert.equal(byName?.id, '#MV-4821');

  const byEmail = findDuplicatePatient(
    { firstName: 'Jane', lastName: 'Doe', email: 'h.abbott@demo.medvex', phone: '' },
    INITIAL_PATIENTS,
  );
  assert.equal(byEmail?.id, '#MV-4821');

  const byPhone = findDuplicatePatient(
    { firstName: '', lastName: '', email: '', phone: '15553914420' },
    INITIAL_PATIENTS,
  );
  assert.equal(byPhone?.id, '#MV-4820');

  const noMatch = findDuplicatePatient(
    { firstName: 'Clara', lastName: 'Olsen', email: 'clara@demo.medvex', phone: '5550199911' },
    INITIAL_PATIENTS,
  );
  assert.equal(noMatch, null);
});

test('calculateAgeFromDob and formatDobDisplay compute expected clinical values', () => {
  assert.equal(calculateAgeFromDob('1992-04-18', '2026-12-03'), 34);
  assert.equal(calculateAgeFromDob('1992-12-10', '2026-12-03'), 33);
  assert.equal(formatDobDisplay('1992-04-18'), 'Apr 18, 1992');
});

test('buildRegisteredPatient increments ID, maps Emergency to Observation, and formats metadata', () => {
  const created = buildRegisteredPatient(
    {
      ...INITIAL_REGISTRATION_VALUES,
      firstName: 'Clara',
      middleName: 'Mae',
      lastName: 'Olsen',
      dob: '1991-05-14',
      gender: 'Prefer not to say',
      bloodGroup: 'A+',
      phone: '+1 (555) 310-9910',
      email: 'c.olsen@demo.medvex',
      country: 'United States',
      city: 'Boston',
      state: 'MA',
      streetAddress: '120 Boylston St',
      postalCode: '02116',
      emergencyName: 'Henrik Olsen',
      emergencyRelation: 'Spouse',
      emergencyPhone: '+1 (555) 310-9911',
      category: 'Emergency',
      doctor: 'Dr. Elena Vance',
      department: 'Cardiology',
      insuranceProvider: 'BlueCross Clinical',
      insurancePlan: 'Gold PPO',
      policyNumber: 'BC-99210',
    },
    INITIAL_PATIENTS,
  );

  assert.equal(created.id, '#MV-4822');
  assert.equal(created.name, 'Clara Mae Olsen');
  assert.equal(created.initials, 'CO');
  assert.equal(created.age, 35);
  assert.equal(created.gender, 'Other');
  assert.equal(created.status, 'Observation');
  assert.equal(created.recordStatus, 'Active');
  assert.equal(created.dob, 'May 14, 1991');
  assert.equal(created.bloodGroup, 'A+');
  assert.equal(created.address, '120 Boylston St, Boston, MA, 02116, United States');
  assert.equal(created.emergencyContact, 'Henrik Olsen (Spouse) · +1 (555) 310-9911');
  assert.equal(created.insurer, 'BlueCross Clinical Gold PPO · Policy #BC-99210');
});

test('hasUnsavedRegistrationInput detects dirty state', () => {
  assert.equal(hasUnsavedRegistrationInput(INITIAL_REGISTRATION_VALUES), false);
  assert.equal(
    hasUnsavedRegistrationInput({ ...INITIAL_REGISTRATION_VALUES, firstName: 'A' }),
    true,
  );
});
