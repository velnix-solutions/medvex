import type { DashboardAppointment, DashboardPatient } from '../data/dashboardData';

export type ProfileTabId =
  | 'overview'
  | 'history'
  | 'records'
  | 'appointments'
  | 'prescriptions'
  | 'labs'
  | 'billing';

export interface MedicalHistoryCard {
  title: string;
  badge: string;
  tone: 'success' | 'error' | 'warning';
  description: string;
}

export interface ClinicalSoapNote {
  id: string;
  title: string;
  date: string;
  author: string;
  summary: string;
}

export interface PatientPrescriptionItem {
  id: string;
  medication: string;
  prescriber: string;
  date: string;
  status: 'Active' | 'Completed';
}

export interface PatientLabItem {
  id: string;
  testName: string;
  date: string;
  status: string;
  tone: 'warning' | 'success' | 'primary';
  actionLabel: string;
  findings: string;
}

export interface PatientInvoiceItem {
  id: string;
  date: string;
  amount: string;
  status: 'Pending Insurance' | 'Settled';
}

export interface PatientCareAlert {
  id: string;
  tone: 'error' | 'warning' | 'info';
  title: string;
  detail: string;
}

export interface PatientClinicalProfileData {
  dob: string;
  bloodGroup: string;
  address: string;
  emergencyContact: string;
  wardLocation: string;
  latestEncounterTitle: string;
  latestEncounterTime: string;
  nextAppointmentDate: string;
  insurerLine: string;
  historyCards: MedicalHistoryCard[];
  soapNotes: ClinicalSoapNote[];
  appointments: {
    id: string;
    dateTime: string;
    doctor: string;
    department: string;
    status: 'Upcoming' | 'Completed' | 'Confirmed';
  }[];
  prescriptions: PatientPrescriptionItem[];
  labs: PatientLabItem[];
  invoices: PatientInvoiceItem[];
  alerts: PatientCareAlert[];
  aiDraftSummary: string;
  aiMissingDocs: string;
  aiUncertainNote: string;
  aiSources: string;
}

const HANNAH_PROFILE: PatientClinicalProfileData = {
  dob: 'Apr 18, 1992',
  bloodGroup: 'O+',
  address: '742 Evergreen Terrace, Suite 4B, Boston, MA',
  emergencyContact: 'Arthur Abbott (Spouse) · +1 (555) 204-8899',
  wardLocation: 'Ward: ICU Step-Down · Bed 4B',
  latestEncounterTitle: 'Cardiac Telemetry Review',
  latestEncounterTime: 'Dec 03, 2026 · 08:45 AM',
  nextAppointmentDate: 'Dec 10, 2026',
  insurerLine: 'Insurer: BlueCross Clinical PPO · Policy #BC-88412',
  historyCards: [
    {
      title: 'Previous Conditions',
      badge: 'Clinician Recorded',
      tone: 'success',
      description: 'Mild essential hypertension (diagnosed 2023).',
    },
    {
      title: 'Past Surgeries',
      badge: 'Clinician Recorded',
      tone: 'success',
      description: 'Appendectomy (2014) — no complications.',
    },
    {
      title: 'Recorded Allergies',
      badge: 'Confirmed',
      tone: 'error',
      description: 'Penicillin (Rash / Urticaria).',
    },
    {
      title: 'Family & Intake Notes',
      badge: 'Unverified',
      tone: 'warning',
      description:
        'Patient reports paternal history of arrhythmia and possible seasonal pollen sensitivity.',
    },
  ],
  soapNotes: [
    {
      id: '#ENC-902',
      title: 'Encounter #ENC-902 · SOAP Note',
      date: 'Dec 03, 2026',
      author: 'Dr. Elena Vance',
      summary:
        'Subjective: Intermittent palpitations x 24h. Objective: BP 128/82, HR 88 bpm. Assessment: Troponin I elevation under evaluation. Plan: Serial troponins and continuous telemetry.',
    },
  ],
  appointments: [
    {
      id: 'PROF-APT-1',
      dateTime: 'Dec 10, 2026 · 10:00 AM',
      doctor: 'Dr. Elena Vance',
      department: 'Cardiology',
      status: 'Upcoming',
    },
    {
      id: 'PROF-APT-2',
      dateTime: 'Nov 12, 2026 · 02:30 PM',
      doctor: 'Dr. Julian Brooks',
      department: 'General Medicine',
      status: 'Completed',
    },
  ],
  prescriptions: [
    {
      id: '#RX-7724',
      medication: 'Lisinopril 10mg Oral Tablet',
      prescriber: 'Dr. Elena Vance',
      date: 'Dec 03, 2026',
      status: 'Active',
    },
  ],
  labs: [
    {
      id: '#LAB-904',
      testName: 'Troponin I (Serum)',
      date: 'Dec 03, 2026',
      status: 'Clinician Reviewed',
      tone: 'warning',
      actionLabel: 'View PDF',
      findings:
        'Troponin I 0.14 ng/mL (mildly elevated above 0.04 ng/mL reference threshold). Repeat 6-hour serial draw ordered at 02:00 PM.',
    },
    {
      id: '#IMG-418',
      testName: 'Chest X-Ray (PA/Lateral)',
      date: 'Dec 03, 2026',
      status: 'Normal',
      tone: 'success',
      actionLabel: 'View Study',
      findings:
        'Cardiomediastinal silhouette normal in size. Lungs clear bilaterally without focal consolidation or pleural effusion.',
    },
  ],
  invoices: [
    {
      id: '#INV-2026-884',
      date: 'Dec 03, 2026',
      amount: '$420.00',
      status: 'Pending Insurance',
    },
  ],
  alerts: [
    {
      id: 'alert-allergy',
      tone: 'error',
      title: 'Confirmed Allergy: Penicillin',
      detail: 'Recorded by Dr. Elena Vance · Moderate reaction.',
    },
    {
      id: 'alert-unverified',
      tone: 'warning',
      title: 'Unverified Report: Latex',
      detail: 'Patient-reported during intake; pending clinician confirmation.',
    },
    {
      id: 'alert-reminder',
      tone: 'info',
      title: 'Care Reminder',
      detail: 'Repeat Troponin I draw scheduled at 02:00 PM.',
    },
  ],
  aiDraftSummary:
    '34-year-old female admitted Dec 03, 2026 under Cardiology for palpitations and elevated Troponin I workup. Prior outpatient note (Nov 12, 2026) documents mild intermittent hypertension.',
  aiMissingDocs: 'Missing documentation: Tetanus booster date',
  aiUncertainNote: 'Uncertain: Seasonal rhinitis (patient-reported, unconfirmed)',
  aiSources:
    'Sources: Encounter #ENC-902 (Dec 03, 2026) · Lab Panel #LAB-904 (Dec 03, 2026). This draft is not part of the official record until approved by a clinician.',
};

export function buildClinicalProfileForPatient(
  patient: DashboardPatient,
  dashboardAppointments: DashboardAppointment[],
): PatientClinicalProfileData {
  const matchingDashboardAppointments = dashboardAppointments
    .filter((a) => a.patient.toLowerCase() === patient.name.toLowerCase())
    .map((a) => {
      const dateLabel =
        a.date && a.date !== '2026-12-03' ? a.date : 'Dec 03, 2026';
      return {
        id: a.id,
        dateTime: `${dateLabel} · ${a.time}`,
        doctor: a.doctor,
        department: a.department,
        status: (a.status === 'Completed' ? 'Completed' : 'Upcoming') as
          | 'Upcoming'
          | 'Completed',
      };
    });

  if (patient.id === '#MV-4821') {
    const mergedAppointments = [
      ...matchingDashboardAppointments,
      ...HANNAH_PROFILE.appointments,
    ];
    return {
      ...HANNAH_PROFILE,
      dob: patient.dob ?? HANNAH_PROFILE.dob,
      bloodGroup: patient.bloodGroup ?? HANNAH_PROFILE.bloodGroup,
      address: patient.address ?? HANNAH_PROFILE.address,
      emergencyContact:
        patient.emergencyContact ?? HANNAH_PROFILE.emergencyContact,
      wardLocation: patient.wardLocation ?? HANNAH_PROFILE.wardLocation,
      insurerLine: patient.insurer
        ? `Insurer: ${patient.insurer}`
        : HANNAH_PROFILE.insurerLine,
      appointments: mergedAppointments,
    };
  }

  const birthYear = 2026 - patient.age;
  const fallbackAppointments =
    matchingDashboardAppointments.length > 0
      ? matchingDashboardAppointments
      : [
          {
            id: `APT-${patient.id.replace('#', '')}`,
            dateTime: `${patient.lastVisit} · 10:30 AM`,
            doctor: patient.doctor,
            department: patient.department,
            status: 'Completed' as const,
          },
        ];

  return {
    dob: patient.dob ?? `Jan 14, ${birthYear}`,
    bloodGroup: patient.bloodGroup ?? 'A+',
    address:
      patient.address ?? '120 Commonwealth Ave, Suite 300, Boston, MA',
    emergencyContact:
      patient.emergencyContact ?? 'Primary Care Contact · +1 (555) 209-4410',
    wardLocation:
      patient.wardLocation ??
      `${patient.status} Care · ${patient.department} Wing`,
    latestEncounterTitle: `${patient.department} Consultation`,
    latestEncounterTime: `${patient.lastVisit} · 10:30 AM`,
    nextAppointmentDate:
      patient.recordStatus === 'Active' ? 'Dec 14, 2026' : 'Not scheduled',
    insurerLine: patient.insurer
      ? `Insurer: ${patient.insurer}`
      : 'Insurer: Aetna Clinical Plan · Policy #AE-54209',
    historyCards: [
      {
        title: 'Previous Conditions',
        badge: 'Clinician Recorded',
        tone: 'success',
        description: `Managed under ${patient.department} outpatient follow-up.`,
      },
      {
        title: 'Past Surgeries',
        badge: 'Clinician Recorded',
        tone: 'success',
        description: 'No major surgical procedures recorded in registry.',
      },
      {
        title: 'Recorded Allergies',
        badge: 'Confirmed',
        tone: 'error',
        description: 'No known drug allergies (NKDA) verified on intake.',
      },
      {
        title: 'Family & Intake Notes',
        badge: 'Unverified',
        tone: 'warning',
        description: 'Routine preventive screening questionnaire awaiting clinician sign-off.',
      },
    ],
    soapNotes: [
      {
        id: `#ENC-${patient.id.replace(/\D/g, '')}`,
        title: `Encounter #ENC-${patient.id.replace(/\D/g, '')} · SOAP Note`,
        date: patient.lastVisit,
        author: patient.doctor,
        summary: `Subjective: Follow-up evaluation in ${patient.department}. Objective: Vitals within baseline limits. Assessment: Stable clinical course. Plan: Continue current care protocol and follow-up review.`,
      },
    ],
    appointments: fallbackAppointments,
    prescriptions: [
      {
        id: `#RX-${patient.id.replace(/\D/g, '')}`,
        medication: 'Atorvastatin 20mg Oral Tablet',
        prescriber: patient.doctor,
        date: patient.lastVisit,
        status: patient.recordStatus === 'Active' ? 'Active' : 'Completed',
      },
    ],
    labs: [
      {
        id: `#LAB-${patient.id.replace(/\D/g, '')}`,
        testName: 'Comprehensive Metabolic Panel',
        date: patient.lastVisit,
        status: 'Normal',
        tone: 'success',
        actionLabel: 'View PDF',
        findings:
          'Electrolytes, renal function (eGFR > 90), and hepatic transaminases all within normal reference range.',
      },
    ],
    invoices: [
      {
        id: `#INV-2026-${patient.id.replace(/\D/g, '')}`,
        date: patient.lastVisit,
        amount: '$185.00',
        status: patient.recordStatus === 'Active' ? 'Pending Insurance' : 'Settled',
      },
    ],
    alerts: [
      {
        id: 'alert-verified',
        tone: 'info',
        title: 'Allergy Screening Verified',
        detail: `Reviewed by ${patient.doctor} · No known drug allergies.`,
      },
      {
        id: 'alert-reminder',
        tone: 'warning',
        title: 'Follow-Up Documentation',
        detail: 'Annual immunization record due for verification at next visit.',
      },
    ],
    aiDraftSummary: `${patient.age}-year-old ${patient.gender.toLowerCase()} followed under ${patient.department} (${patient.status}) with ${patient.doctor}. Last clinical visit recorded on ${patient.lastVisit}.`,
    aiMissingDocs: 'Missing documentation: Annual immunization confirmation',
    aiUncertainNote: 'Uncertain: Self-reported family wellness history',
    aiSources: `Sources: Encounter #ENC-${patient.id.replace(/\D/g, '')} (${patient.lastVisit}) · Patient Registry ${patient.id}. This draft is not part of the official record until approved by a clinician.`,
  };
}

export function synthesizeRefreshedAiSummary(
  patient: DashboardPatient,
  soapCount: number,
  labsCount: number,
): string {
  return `${patient.age}-year-old ${patient.gender.toLowerCase()} (${patient.recordStatus}) under ${patient.department} with ${patient.doctor}. Synthesized from ${soapCount} clinical SOAP encounter${soapCount === 1 ? '' : 's'} and ${labsCount} diagnostic lab/imaging stud${labsCount === 1 ? 'y' : 'ies'} as of Dec 03, 2026.`;
}
