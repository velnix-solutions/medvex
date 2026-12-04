import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_APPOINTMENTS, INITIAL_PATIENTS } from '../data/dashboardData';
import {
  buildClinicalProfileForPatient,
  synthesizeRefreshedAiSummary,
} from './patientProfile';

test('buildClinicalProfileForPatient returns Hannah Abbott exact clinical profile', () => {
  const hannah = INITIAL_PATIENTS[0];
  const profile = buildClinicalProfileForPatient(hannah, INITIAL_APPOINTMENTS);

  assert.equal(profile.dob, 'Apr 18, 1992');
  assert.equal(profile.bloodGroup, 'O+');
  assert.equal(profile.insurerLine, 'Insurer: BlueCross Clinical PPO · Policy #BC-88412');
  assert.equal(profile.historyCards.length, 4);
  assert.equal(profile.labs[0].testName, 'Troponin I (Serum)');
  assert.equal(profile.alerts[0].title, 'Confirmed Allergy: Penicillin');
});

test('buildClinicalProfileForPatient merges live dashboard appointments for a patient', () => {
  const marcus = INITIAL_PATIENTS[3]; // Marcus Chen (#MV-4818) matches APT-101 in INITIAL_APPOINTMENTS
  const profile = buildClinicalProfileForPatient(marcus, INITIAL_APPOINTMENTS);

  assert.ok(
    profile.appointments.some((a) => a.doctor === 'Dr. Elena Vance' && a.department === 'Cardiology'),
  );
  assert.equal(profile.soapNotes.length, 1);
});

test('synthesizeRefreshedAiSummary reflects current encounter and lab counts', () => {
  const hannah = INITIAL_PATIENTS[0];
  const summary = synthesizeRefreshedAiSummary(hannah, 2, 3);
  assert.ok(summary.includes('2 clinical SOAP encounters'));
  assert.ok(summary.includes('3 diagnostic lab/imaging studies'));
  assert.ok(summary.includes('Dr. Elena Vance'));
});
