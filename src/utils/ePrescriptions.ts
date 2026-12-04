import type { DashboardPatient } from '../data/dashboardData';

export type EPrescriptionStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Approved'
  | 'Issued'
  | 'Dispensed'
  | 'Cancelled';

export type FulfillmentPreference =
  | 'Clinic Pickup'
  | 'Home Delivery'
  | 'Ward Dispatch';

export interface MedicationLineItem {
  id: string;
  name: string;
  strengthForm: string;
  doseFrequency: string;
  durationQty: string;
  refillsStart: string;
  route: string;
}

export interface EPrescriptionRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientDobAge: string;
  recordedAllergy: string;
  clinicalHistory: string;
  clinician: string;
  department: string;
  date: string;
  pharmacy: string;
  fulfillmentPreference: FulfillmentPreference;
  instructions: string;
  status: EPrescriptionStatus;
  medications: MedicationLineItem[];
}

export interface EPrescriptionFilterOptions {
  query: string;
  status: string;
  department: string;
}

export interface EPrescriptionMetrics {
  total: number;
  pendingReview: number;
  approvedOrIssued: number;
  dispensed: number;
}

export interface ClinicalSafetyCheckResult {
  level: 'danger' | 'warning' | 'safe';
  title: string;
  message: string;
  conflicts: string[];
}

export interface PatientRxContext {
  patientId: string;
  patientName: string;
  patientDobAge: string;
  recordedAllergy: string;
  clinicalHistory: string;
  priorRegimenNote: string;
}

export const PHARMACY_OPTIONS = [
  {
    name: 'MEDVEX Central Outpatient Pharmacy',
    shortName: 'MEDVEX Central',
    address: '120 Medical Center Way · +1 (555) 890-2200',
  },
  {
    name: 'CityCare Pharmacy',
    shortName: 'CityCare Pharmacy',
    address: '410 Harbor Ave, Suite 102 · +1 (555) 412-9040',
  },
  {
    name: 'Northside Rx',
    shortName: 'Northside Rx',
    address: '880 North Pavilion Blvd · +1 (555) 603-1180',
  },
  {
    name: 'Harborview Inpatient Dispensary',
    shortName: 'Harborview Dispensary',
    address: 'Wing B Ground Floor · Ext. 4410',
  },
];

export const INITIAL_EPRESCRIPTIONS: EPrescriptionRecord[] = [
  {
    id: 'RX-2026-0842',
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    patientDobAge: 'Apr 18, 1992 (34 yrs)',
    recordedAllergy: 'Penicillin (Confirmed — Moderate reaction)',
    clinicalHistory: 'Intermittent Hypertension · Cardiac Telemetry Step-Down',
    clinician: 'Dr. Elena Vance',
    department: 'Cardiology',
    date: '2026-12-03',
    pharmacy: 'MEDVEX Central',
    fulfillmentPreference: 'Clinic Pickup',
    instructions:
      'Take in the morning with water. Monitor blood pressure daily and report dizziness.',
    status: 'Pending Review',
    medications: [
      {
        id: 'med-842-1',
        name: 'Lisinopril',
        strengthForm: '10 mg · Oral Tablet',
        doseFrequency: '1 tablet once daily',
        durationQty: '30 days · Qty: 30',
        refillsStart: '2 refills · Dec 03, 2026',
        route: 'Oral (PO)',
      },
    ],
  },
  {
    id: 'RX-2026-0841',
    patientId: '#MV-4818',
    patientName: 'Marcus Chen',
    patientDobAge: 'Jul 09, 1981 (45 yrs)',
    recordedAllergy: 'No Known Drug Allergies (NKDA)',
    clinicalHistory: 'Essential Hypertension · Mild Dyslipidemia',
    clinician: 'Dr. Elena Vance',
    department: 'Cardiology',
    date: '2026-12-03',
    pharmacy: 'MEDVEX Central',
    fulfillmentPreference: 'Clinic Pickup',
    instructions: 'Take Rosuvastatin at bedtime; Amlodipine each morning.',
    status: 'Approved',
    medications: [
      {
        id: 'med-841-1',
        name: 'Amlodipine',
        strengthForm: '5 mg · Oral Tablet',
        doseFrequency: '1 tablet once daily',
        durationQty: '30 days · Qty: 30',
        refillsStart: '3 refills · Dec 03, 2026',
        route: 'Oral (PO)',
      },
      {
        id: 'med-841-2',
        name: 'Rosuvastatin',
        strengthForm: '10 mg · Film-Coated Tablet',
        doseFrequency: '1 tablet nightly',
        durationQty: '30 days · Qty: 30',
        refillsStart: '3 refills · Dec 03, 2026',
        route: 'Oral (PO)',
      },
    ],
  },
  {
    id: 'RX-2026-0839',
    patientId: '#MV-4817',
    patientName: 'Amara Okafor',
    patientDobAge: 'Feb 14, 1987 (39 yrs)',
    recordedAllergy: 'Sulfonamides / Sulfa Drugs (Mild rash)',
    clinicalHistory: 'Type 2 Diabetes Mellitus · Outpatient Endocrine Follow-up',
    clinician: 'Dr. Julian Brooks',
    department: 'General Medicine',
    date: '2026-12-02',
    pharmacy: 'CityCare Pharmacy',
    fulfillmentPreference: 'Home Delivery',
    instructions: 'Take with evening meal to minimize GI discomfort.',
    status: 'Dispensed',
    medications: [
      {
        id: 'med-839-1',
        name: 'Metformin ER',
        strengthForm: '500 mg · Extended Release Tablet',
        doseFrequency: '1 tablet with dinner',
        durationQty: '90 days · Qty: 90',
        refillsStart: '1 refill · Dec 02, 2026',
        route: 'Oral (PO)',
      },
    ],
  },
  {
    id: 'RX-2026-0835',
    patientId: '#MV-4816',
    patientName: 'Sophia Martinez',
    patientDobAge: 'Oct 22, 2014 (12 yrs)',
    recordedAllergy: 'Ibuprofen / NSAIDs (Bronchospasm sensitivity)',
    clinicalHistory: 'Pediatric Reactive Airway Disease',
    clinician: 'Dr. Priya Nair',
    department: 'Pediatrics',
    date: '2026-12-02',
    pharmacy: 'MEDVEX Central',
    fulfillmentPreference: 'Clinic Pickup',
    instructions: 'Use spacer with MDI; 2 puffs every 4–6 hours as needed for wheezing.',
    status: 'Draft',
    medications: [
      {
        id: 'med-835-1',
        name: 'Albuterol Sulfate HFA',
        strengthForm: '90 mcg/actuation · Metered Inhaler',
        doseFrequency: '2 puffs q4–6h PRN',
        durationQty: '30 days · 1 Inhaler',
        refillsStart: '2 refills · Dec 02, 2026',
        route: 'Inhalation',
      },
    ],
  },
  {
    id: 'RX-2026-0830',
    patientId: '#MV-4815',
    patientName: 'David Lindqvist',
    patientDobAge: 'Nov 03, 1966 (60 yrs)',
    recordedAllergy: 'No Known Drug Allergies (NKDA)',
    clinicalHistory: 'Paroxysmal Atrial Fibrillation · Hyperlipidemia',
    clinician: 'Dr. Elena Vance',
    department: 'Cardiology',
    date: '2026-12-01',
    pharmacy: 'Northside Rx',
    fulfillmentPreference: 'Home Delivery',
    instructions:
      'Do not skip doses. Report unusual bruising or bleeding immediately.',
    status: 'Issued',
    medications: [
      {
        id: 'med-830-1',
        name: 'Apixaban',
        strengthForm: '5 mg · Oral Tablet',
        doseFrequency: '1 tablet twice daily',
        durationQty: '30 days · Qty: 60',
        refillsStart: '5 refills · Dec 01, 2026',
        route: 'Oral (PO)',
      },
      {
        id: 'med-830-2',
        name: 'Metoprolol Succinate',
        strengthForm: '50 mg · ER Tablet',
        doseFrequency: '1 tablet once daily',
        durationQty: '30 days · Qty: 30',
        refillsStart: '5 refills · Dec 01, 2026',
        route: 'Oral (PO)',
      },
      {
        id: 'med-830-3',
        name: 'Atorvastatin',
        strengthForm: '20 mg · Oral Tablet',
        doseFrequency: '1 tablet nightly',
        durationQty: '30 days · Qty: 30',
        refillsStart: '5 refills · Dec 01, 2026',
        route: 'Oral (PO)',
      },
    ],
  },
];

const PATIENT_RX_CONTEXT_MAP: Record<string, PatientRxContext> = {
  '#MV-4821': {
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    patientDobAge: 'Apr 18, 1992 (34 yrs)',
    recordedAllergy: 'Penicillin (Confirmed — Moderate reaction)',
    clinicalHistory: 'Intermittent Hypertension · Cardiac Telemetry Step-Down',
    priorRegimenNote:
      'Confirmed Penicillin allergy on file. Lisinopril 10 mg matches prior outpatient regimen (Nov 12, 2026).',
  },
  '#MV-4818': {
    patientId: '#MV-4818',
    patientName: 'Marcus Chen',
    patientDobAge: 'Jul 09, 1981 (45 yrs)',
    recordedAllergy: 'No Known Drug Allergies (NKDA)',
    clinicalHistory: 'Essential Hypertension · Mild Dyslipidemia',
    priorRegimenNote:
      'NKDA verified. Prior antihypertensive tolerability stable on Amlodipine 5 mg + Rosuvastatin 10 mg.',
  },
  '#MV-4817': {
    patientId: '#MV-4817',
    patientName: 'Amara Okafor',
    patientDobAge: 'Feb 14, 1987 (39 yrs)',
    recordedAllergy: 'Sulfonamides / Sulfa Drugs (Mild rash)',
    clinicalHistory: 'Type 2 Diabetes Mellitus · Outpatient Endocrine Follow-up',
    priorRegimenNote:
      'Avoid sulfonylureas and sulfa antibiotics. Metformin ER 500 mg well tolerated.',
  },
  '#MV-4816': {
    patientId: '#MV-4816',
    patientName: 'Sophia Martinez',
    patientDobAge: 'Oct 22, 2014 (12 yrs)',
    recordedAllergy: 'Ibuprofen / NSAIDs (Bronchospasm sensitivity)',
    clinicalHistory: 'Pediatric Reactive Airway Disease',
    priorRegimenNote:
      'Avoid NSAID analgesics due to bronchospasm risk. Weight-based pediatric dosing verified.',
  },
  '#MV-4815': {
    patientId: '#MV-4815',
    patientName: 'David Lindqvist',
    patientDobAge: 'Nov 03, 1966 (60 yrs)',
    recordedAllergy: 'No Known Drug Allergies (NKDA)',
    clinicalHistory: 'Paroxysmal Atrial Fibrillation · Hyperlipidemia',
    priorRegimenNote:
      'Anticoagulation adherence checked against CrCl 78 mL/min. No duplicate beta-blocker orders.',
  },
};

export function getPatientRxContext(patient: DashboardPatient): PatientRxContext {
  const mapped = PATIENT_RX_CONTEXT_MAP[patient.id];
  if (mapped) return mapped;
  return {
    patientId: patient.id,
    patientName: patient.name,
    patientDobAge: `${patient.dob || 'Verified DOB'} (${patient.age} yrs)`,
    recordedAllergy: 'No Known Drug Allergies (NKDA)',
    clinicalHistory: `${patient.department} · ${patient.status}`,
    priorRegimenNote: `Active care under ${patient.doctor} (${patient.department}). Verify allergies prior to signing.`,
  };
}

export function filterEPrescriptions(
  rows: EPrescriptionRecord[],
  options: EPrescriptionFilterOptions,
): EPrescriptionRecord[] {
  const q = options.query.trim().toLowerCase();
  return rows.filter((row) => {
    const medNames = row.medications.map((m) => m.name.toLowerCase()).join(' ');
    const matchesQuery =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.patientName.toLowerCase().includes(q) ||
      row.patientId.toLowerCase().includes(q) ||
      row.clinician.toLowerCase().includes(q) ||
      row.pharmacy.toLowerCase().includes(q) ||
      medNames.includes(q);
    const matchesStatus =
      options.status === 'all' || row.status === options.status;
    const matchesDepartment =
      options.department === 'all' || row.department === options.department;
    return matchesQuery && matchesStatus && matchesDepartment;
  });
}

export function computeEPrescriptionMetrics(
  rows: EPrescriptionRecord[],
): EPrescriptionMetrics {
  const pendingReviewCount = rows.filter(
    (r) => r.status === 'Pending Review',
  ).length;
  const approvedOrIssuedCount = rows.filter(
    (r) => r.status === 'Approved' || r.status === 'Issued',
  ).length;
  const dispensedCount = rows.filter((r) => r.status === 'Dispensed').length;

  return {
    total: 1243 + rows.length,
    pendingReview: 17 + pendingReviewCount,
    approvedOrIssued: 940 + approvedOrIssuedCount,
    dispensed: 263 + dispensedCount,
  };
}

export function evaluateAllergyAndInteractions(
  recordedAllergy: string,
  medications: MedicationLineItem[],
): ClinicalSafetyCheckResult {
  const allergyLower = recordedAllergy.toLowerCase();
  const activeMeds = medications
    .map((m) => m.name.trim())
    .filter((n) => n.length > 0);
  const medLowerList = activeMeds.map((n) => n.toLowerCase());

  const conflicts: string[] = [];

  if (allergyLower.includes('penicillin')) {
    const betaLactams = [
      'penicillin',
      'amoxicillin',
      'ampicillin',
      'augmentin',
      'piperacillin',
    ];
    for (const med of activeMeds) {
      if (betaLactams.some((b) => med.toLowerCase().includes(b))) {
        conflicts.push(`${med} conflicts with Penicillin allergy`);
      }
    }
  }

  if (allergyLower.includes('sulfa')) {
    const sulfas = ['sulfa', 'sulfamethoxazole', 'bactrim', 'furosemide'];
    for (const med of activeMeds) {
      if (sulfas.some((s) => med.toLowerCase().includes(s))) {
        conflicts.push(`${med} conflicts with Sulfonamide allergy`);
      }
    }
  }

  if (allergyLower.includes('ibuprofen') || allergyLower.includes('nsaid')) {
    const nsaids = ['ibuprofen', 'naproxen', 'ketorolac', 'diclofenac'];
    for (const med of activeMeds) {
      if (nsaids.some((n) => med.toLowerCase().includes(n))) {
        conflicts.push(`${med} conflicts with NSAID sensitivity`);
      }
    }
  }

  if (conflicts.length > 0) {
    return {
      level: 'danger',
      title: 'Allergy Conflict Detected',
      message: `${conflicts.join('; ')}. Select an alternative therapeutic agent before issuing.`,
      conflicts,
    };
  }

  const hasAceInhibitor = medLowerList.some(
    (m) => m.includes('lisinopril') || m.includes('enalapril') || m.includes('ramipril'),
  );
  if (hasAceInhibitor) {
    return {
      level: 'warning',
      title: 'Clinical Check',
      message:
        'No allergy conflicts detected. Verify serum potassium and renal panel before increasing ACE-inhibitor dose.',
      conflicts: [],
    };
  }

  const hasAnticoagulant = medLowerList.some(
    (m) => m.includes('apixaban') || m.includes('warfarin') || m.includes('rivaroxaban'),
  );
  if (hasAnticoagulant) {
    return {
      level: 'warning',
      title: 'Clinical Check',
      message:
        'Anticoagulation safety check active: confirm renal function and screen for concurrent antiplatelet therapy.',
      conflicts: [],
    };
  }

  return {
    level: 'safe',
    title: 'Safety Check Cleared',
    message:
      activeMeds.length > 0
        ? `No recorded allergy or class conflicts found for ${activeMeds.join(', ')}.`
        : 'Enter medication details to run automated allergy and interaction screening.',
    conflicts: [],
  };
}

export function validateEPrescriptionDraft(draft: {
  patientName: string;
  date: string;
  medications: MedicationLineItem[];
  recordedAllergy: string;
}): string | null {
  if (!draft.patientName.trim()) {
    return 'Patient selection is required.';
  }
  if (!draft.date.trim()) {
    return 'Prescription date is required.';
  }
  if (draft.medications.length === 0) {
    return 'At least one medication entry is required.';
  }
  for (let i = 0; i < draft.medications.length; i += 1) {
    const med = draft.medications[i];
    if (!med.name.trim() || !med.doseFrequency.trim() || !med.durationQty.trim()) {
      return `Medication #${i + 1} requires Name, Dose & Frequency, and Duration & Qty.`;
    }
  }
  const safety = evaluateAllergyAndInteractions(
    draft.recordedAllergy,
    draft.medications,
  );
  if (safety.level === 'danger') {
    return safety.message;
  }
  return null;
}

export function nextPrescriptionId(rows: EPrescriptionRecord[]): string {
  const maxNum = rows.reduce((max, row) => {
    const match = row.id.match(/(\d+)$/);
    if (!match) return max;
    const parsed = Number.parseInt(match[1], 10);
    return Number.isNaN(parsed) ? max : Math.max(max, parsed);
  }, 842);
  return `RX-2026-${String(maxNum + 1).padStart(4, '0')}`;
}

function escapeCsvCell(value: string): string {
  const safe = value.replaceAll('"', '""');
  return /[",\n]/.test(safe) ? `"${safe}"` : safe;
}

export function ePrescriptionsToCsv(rows: EPrescriptionRecord[]): string {
  const header = [
    'Prescription ID',
    'Patient ID',
    'Patient Name',
    'Clinician',
    'Department',
    'Date',
    'Medications',
    'Pharmacy',
    'Status',
  ]
    .map(escapeCsvCell)
    .join(',');

  const lines = rows.map((row) =>
    [
      row.id,
      row.patientId,
      row.patientName,
      row.clinician,
      row.department,
      row.date,
      row.medications.map((m) => `${m.name} (${m.strengthForm})`).join('; '),
      row.pharmacy,
      row.status,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}
