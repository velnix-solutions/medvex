import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_SOAP_NOTE,
  INITIAL_SOAP_NOTE,
  parseClinicianDictationToSoapDraft,
  validateSoapNote,
} from './clinicalDocumentation';

test('validateSoapNote catches missing required Subjective and Plan fields', () => {
  const emptyResult = validateSoapNote(EMPTY_SOAP_NOTE);
  assert.equal(emptyResult.valid, false);
  assert.deepEqual(emptyResult.missingFields, [
    'Chief Complaint (Subjective)',
    'Treatment Plan (Plan)',
  ]);

  const validResult = validateSoapNote(INITIAL_SOAP_NOTE);
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.missingFields, []);
});

test('parseClinicianDictationToSoapDraft extracts vitals and fills empty fields without inventing data', () => {
  const patch = parseClinicianDictationToSoapDraft(
    '34F palpitations x3d, BP 138/86, HR 96, SpO2 99, Trop 0.08, continue lisinopril 10mg.',
    EMPTY_SOAP_NOTE,
  );

  assert.equal(patch.bp, '138/86');
  assert.equal(patch.hr, '96');
  assert.equal(patch.spo2, '99%');
  assert.equal(patch.chiefComplaint, '34F palpitations x3d');
  assert.ok(patch.clinicalFindings?.includes('Troponin I 0.08 ng/mL'));
  assert.ok(patch.treatmentPlan?.includes('continue lisinopril 10mg'));
});
