export interface SoapNoteFormState {
  // Subjective
  chiefComplaint: string;
  hpi: string;
  symptomsDuration: string;
  relevantHistory: string;
  reportedMeds: string;
  reportedAllergies: string;
  ros: string;
  // Objective
  bp: string;
  hr: string;
  rr: string;
  temp: string;
  spo2: string;
  heightCm: string;
  weightKg: string;
  physicalExam: string;
  // Assessment
  workingDx: string;
  confirmedDx: string;
  differentialDx: string;
  clinicalFindings: string;
  assessmentNotes: string;
  // Plan
  treatmentPlan: string;
  medicationPlan: string;
  labImagingOrders: string;
  followUpReferrals: string;
  patientEducation: string;
}

export type SoapNoteStatus =
  | 'Draft'
  | 'Draft · Saved 10:12 AM'
  | 'Pending Review'
  | 'Finalized · Read-Only';

export type AiSuggestionStatus =
  | 'Suggestion: Pending Review'
  | 'Suggestion: Draft Structured'
  | 'Suggestion: Approved'
  | 'Suggestion: Rejected';

export const INITIAL_SOAP_NOTE: SoapNoteFormState = {
  chiefComplaint: 'Intermittent palpitations and mild substernal tightness',
  hpi: '34-year-old female reports 3 days of intermittent rapid heartbeat lasting 10–15 minutes, mostly in the evening, accompanied by mild chest tightness without radiation.',
  symptomsDuration: 'Palpitations, mild dyspnea · 3 days',
  relevantHistory: 'Mild intermittent hypertension (2024)',
  reportedMeds: 'Lisinopril 10 mg PO daily',
  reportedAllergies: 'Penicillin (confirmed), Latex (unverified)',
  ros: 'Cardiovascular: Positive for palpitations. Respiratory: Negative for cough or hemoptysis. Neurological: Negative for syncope.',
  bp: '136/84',
  hr: '94',
  rr: '18',
  temp: '36.8',
  spo2: '98%',
  heightCm: '166',
  weightKg: '64.5',
  physicalExam:
    'Alert, oriented x3. Regular rhythm with occasional premature beats; no murmurs or gallops. Lungs clear to auscultation bilaterally.',
  workingDx: 'Suspected symptomatic PACs / borderline Troponin elevation',
  confirmedDx: 'Essential Hypertension (I10)',
  differentialDx: 'Paroxysmal SVT, stress-induced ectopy, early myocarditis',
  clinicalFindings: 'Borderline Troponin I (0.08), ECG without ischemic ST changes',
  assessmentNotes:
    'Hemodynamically stable. Repeat Troponin I and 48-hour Holter monitoring warranted to clarify ectopy burden.',
  treatmentPlan:
    'Continue Lisinopril 10 mg daily. Monitor telemetry and repeat Troponin I at 2:00 PM.',
  medicationPlan: 'No new Rx; continue Lisinopril 10 mg daily',
  labImagingOrders: 'Repeat Troponin I · Transthoracic Echocardiogram',
  followUpReferrals: 'Cardiology follow-up in 7 days (Dec 10, 2026)',
  patientEducation: 'Avoid caffeine; seek urgent care if chest pain worsens',
};

export const EMPTY_SOAP_NOTE: SoapNoteFormState = {
  chiefComplaint: '',
  hpi: '',
  symptomsDuration: '',
  relevantHistory: '',
  reportedMeds: '',
  reportedAllergies: '',
  ros: '',
  bp: '',
  hr: '',
  rr: '',
  temp: '',
  spo2: '',
  heightCm: '',
  weightKg: '',
  physicalExam: '',
  workingDx: '',
  confirmedDx: '',
  differentialDx: '',
  clinicalFindings: '',
  assessmentNotes: '',
  treatmentPlan: '',
  medicationPlan: '',
  labImagingOrders: '',
  followUpReferrals: '',
  patientEducation: '',
};

export function validateSoapNote(note: SoapNoteFormState): {
  valid: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];
  if (!note.chiefComplaint.trim()) {
    missingFields.push('Chief Complaint (Subjective)');
  }
  if (!note.treatmentPlan.trim()) {
    missingFields.push('Treatment Plan (Plan)');
  }
  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export function parseClinicianDictationToSoapDraft(
  dictation: string,
  current: SoapNoteFormState,
): Partial<SoapNoteFormState> {
  const text = dictation.trim();
  if (!text) return {};

  const patch: Partial<SoapNoteFormState> = {};

  const bpMatch = text.match(/BP\s*(\d{2,3}\/\d{2,3})/i);
  if (bpMatch?.[1]) {
    patch.bp = bpMatch[1];
  }

  const hrMatch = text.match(/HR\s*(\d{2,3})/i);
  if (hrMatch?.[1]) {
    patch.hr = hrMatch[1];
  }

  const spo2Match = text.match(/SpO2\s*(\d{2,3}%?)/i);
  if (spo2Match?.[1]) {
    patch.spo2 = spo2Match[1].endsWith('%') ? spo2Match[1] : `${spo2Match[1]}%`;
  }

  const tropMatch = text.match(/Trop(?:onin)?\s*([\d.]+)/i);
  if (tropMatch?.[1]) {
    patch.clinicalFindings = `Troponin I ${tropMatch[1]} ng/mL noted in encounter dictation; correlate with ECG.`;
  }

  if (!current.chiefComplaint.trim()) {
    const firstClause = text.split(',')[0]?.trim();
    if (firstClause) {
      patch.chiefComplaint = firstClause;
    }
  }

  if (!current.hpi.trim()) {
    patch.hpi = `Clinician dictation structured draft: ${text}`;
  }

  if (!current.treatmentPlan.trim()) {
    patch.treatmentPlan = text;
  }

  return patch;
}
