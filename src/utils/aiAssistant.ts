import type { DashboardPatient, MedvexRole } from '../data/dashboardData';
import type { EPrescriptionRecord } from './ePrescriptions';
import type { LabDiagnosticOrder } from './labImaging';

export type AiMessageRole = 'user' | 'assistant';
export type AiDraftStatus = 'pending' | 'approved' | 'rejected' | 'saved';

export interface AiChatMessage {
  id: string;
  role: AiMessageRole;
  sender: string;
  timestamp: string;
  heading?: string;
  bullets?: string[];
  text: string;
  sources?: string[];
}

export interface AiDraftReviewState {
  status: AiDraftStatus;
  content: string;
  auditText: string;
}

export interface AiPatientRecordContext {
  id: string;
  name: string;
  label: string;
  age: number;
  gender: string;
  department: string;
  doctor: string;
  status: string;
  allergies: string;
  recentRecordsSummary: string;
  sourcesUsed: string[];
  missingInfo: string;
  defaultDraftContent: string;
}

export interface AiConversationThread {
  id: string;
  title: string;
  patientId: string | 'none';
  updatedAt: string;
  messages: AiChatMessage[];
  draft: AiDraftReviewState;
  sourcesUsed: string[];
  missingInfo: string;
}

export interface AiCapabilityItem {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
}

export interface AiSuggestedPrompt {
  label: string;
  prompt: string;
}

export const AUTHORIZED_CLINICAL_AI_ROLES = new Set<MedvexRole>([
  'Doctor',
  'Nurse',
  'Pharmacist',
  'Lab Technician',
  'System Administrator',
  'Hospital Administrator',
]);

export function isRoleAuthorizedForClinicalAi(role: MedvexRole): boolean {
  return AUTHORIZED_CLINICAL_AI_ROLES.has(role);
}

export const AI_CAPABILITY_CARDS: AiCapabilityItem[] = [
  {
    id: 'record-summary',
    title: 'Record Summary',
    subtitle: 'History & gaps',
    prompt: "Summarize Hannah Abbott's available clinical records and highlight any missing information.",
  },
  {
    id: 'soap-doc',
    title: 'SOAP Documentation',
    subtitle: 'Structure draft notes',
    prompt: 'Help organize these clinical notes into a SOAP draft.',
  },
  {
    id: 'medical-ref',
    title: 'Medical Reference',
    subtitle: 'Terminology & guides',
    prompt: 'Explain premature atrial contractions in simple patient-friendly language.',
  },
  {
    id: 'lab-summary',
    title: 'Lab Summarization',
    subtitle: 'Flag abnormal values',
    prompt: 'Summarize recent laboratory results and highlight out-of-range values.',
  },
  {
    id: 'admin-assist',
    title: 'Admin Assistance',
    subtitle: 'Schedules & ops',
    prompt: "Summarize today's cardiology appointment activity.",
  },
];

export const AI_SUGGESTED_PROMPTS: AiSuggestedPrompt[] = [
  {
    label: 'Summarize recent lab results',
    prompt: 'Summarize recent laboratory results and highlight out-of-range values.',
  },
  {
    label: 'Identify missing info',
    prompt: 'Identify missing or unverified information in this clinical documentation.',
  },
  {
    label: 'Organize clinical notes',
    prompt: 'Help organize these clinical notes into a structured SOAP draft.',
  },
];

export function formatClockTime(date: Date = new Date()): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedHours = String(hours12).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');
  return `${paddedHours}:${paddedMinutes} ${period}`;
}

export function buildPatientContextSummary(
  patientId: string | 'none',
  patients: DashboardPatient[],
  labOrders: LabDiagnosticOrder[],
  prescriptions: EPrescriptionRecord[],
): AiPatientRecordContext | null {
  if (patientId === 'none') {
    return null;
  }

  const patient = patients.find((p) => p.id === patientId);
  if (!patient) {
    return null;
  }

  const patientLabs = labOrders.filter(
    (l) => l.patientId === patient.id || l.patientName.toLowerCase() === patient.name.toLowerCase(),
  );
  const patientRxs = prescriptions.filter(
    (rx) => rx.patientId === patient.id || rx.patientName.toLowerCase() === patient.name.toLowerCase(),
  );

  if (patient.id === '#MV-4821') {
    const labIds = patientLabs.map((l) => l.id);
    const sources = ['#ENC-902 (Nov 12, 2026)', ...labIds.map((id) => `${id} (Dec 03, 2026)`)];
    return {
      id: patient.id,
      name: patient.name,
      label: `${patient.name} (${patient.id})`,
      age: patient.age,
      gender: patient.gender,
      department: patient.department,
      doctor: patient.doctor,
      status: patient.status,
      allergies: 'Penicillin (Confirmed) · Latex (Unverified)',
      recentRecordsSummary:
        '#ENC-902 (Nov 12, 2026) · #LAB-904 Troponin I (Dec 03, 2026)',
      sourcesUsed: sources.length > 0 ? sources : ['#ENC-902 (Nov 12, 2026)', '#LAB-904 (Dec 03, 2026)'],
      missingInfo: 'Tetanus immunization date; Latex allergy confirmation',
      defaultDraftContent:
        'Draft Clinical Summary: 34F with intermittent hypertension on Lisinopril 10 mg daily (#ENC-902). Presenting with palpitations; Troponin I 0.08 ng/mL (#LAB-904). Pending clinician verification of Latex allergy.',
    };
  }

  const latestLab = patientLabs[0];
  const latestRx = patientRxs[0];
  const primaryMed = latestRx?.medications[0];
  const medLabel = primaryMed
    ? `${primaryMed.name} ${primaryMed.strengthForm}`.trim()
    : '';

  const sourcesUsed: string[] = [];
  if (latestLab) {
    sourcesUsed.push(`${latestLab.id} (${latestLab.testName})`);
  }
  if (latestRx) {
    sourcesUsed.push(`${latestRx.id} (${medLabel || latestRx.status})`);
  }
  if (sourcesUsed.length === 0) {
    sourcesUsed.push(`Chart ${patient.id} (Visit ${patient.lastVisit})`);
  }

  const summaryParts = [
    latestLab
      ? `${latestLab.id} ${latestLab.testName} (${latestLab.status})`
      : `Last Visit ${patient.lastVisit}`,
    latestRx
      ? `${latestRx.id} ${medLabel || latestRx.department}`
      : `${patient.department} · ${patient.doctor}`,
  ];

  const allergiesText =
    latestRx?.recordedAllergy ||
    'No confirmed drug allergies recorded (NKDA pending reconciliation)';

  return {
    id: patient.id,
    name: patient.name,
    label: `${patient.name} (${patient.id})`,
    age: patient.age,
    gender: patient.gender,
    department: patient.department,
    doctor: patient.doctor,
    status: patient.status,
    allergies: allergiesText,
    recentRecordsSummary: summaryParts.join(' · '),
    sourcesUsed,
    missingInfo: latestLab
      ? 'Annual immunization update; Outpatient medication reconciliation'
      : 'Recent diagnostic lab panel; Immunization history verification',
    defaultDraftContent: `Draft Clinical Summary: ${patient.age}${patient.gender[0]} (${patient.id}) in ${patient.department} under ${patient.doctor}. ${summaryParts.join('. ')}. Pending clinician review.`,
  };
}

export const INITIAL_AI_CONVERSATIONS: AiConversationThread[] = [
  {
    id: 'CONV-901',
    title: 'Hannah Abbott (#MV-4821) · Cardiology Summary',
    patientId: '#MV-4821',
    updatedAt: 'Today · 10:08 AM',
    sourcesUsed: ['Encounter #ENC-902 (Nov 12, 2026)', 'Lab #LAB-904 (Dec 03, 2026)'],
    missingInfo: 'Tetanus immunization date; Latex allergy confirmation',
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        sender: 'Dr. Elena Vance',
        timestamp: '10:08 AM',
        text: "Summarize Hannah Abbott's available clinical records and highlight any missing information.",
      },
      {
        id: 'msg-2',
        role: 'assistant',
        sender: 'MEDVEX AI Assistant',
        timestamp: '10:08 AM',
        heading: 'Summary from Authorized Records',
        bullets: [
          'History: Mild intermittent hypertension (Encounter #ENC-902, Nov 12, 2026); on Lisinopril 10 mg daily.',
          'Labs: Troponin I 0.08 ng/mL (reference < 0.04 ng/mL) from Lab #LAB-904 (Dec 03, 2026).',
          'Missing / Unverified: Tetanus booster date missing; Latex allergy patient-reported and unverified.',
        ],
        text: 'Summary from Authorized Records: History of mild intermittent hypertension (#ENC-902) on Lisinopril 10 mg daily. Troponin I 0.08 ng/mL (#LAB-904). Missing Tetanus booster date; Latex allergy unverified.',
        sources: ['#ENC-902', '#LAB-904'],
      },
    ],
    draft: {
      status: 'pending',
      content:
        'Draft Clinical Summary: 34F with intermittent hypertension on Lisinopril 10 mg daily (#ENC-902). Presenting with palpitations; Troponin I 0.08 ng/mL (#LAB-904). Pending clinician verification of Latex allergy.',
      auditText: 'Audit: Draft created 10:08 AM · Awaiting Dr. Elena Vance',
    },
  },
  {
    id: 'CONV-898',
    title: 'Marcus Chen (#MV-4818) · Hypertension Follow-up',
    patientId: '#MV-4818',
    updatedAt: 'Today · 09:42 AM',
    sourcesUsed: ['Rx #RX-7721 (Lisinopril 10mg)', 'Appointment #APT-1042 (Dec 03, 2026)'],
    missingInfo: 'Home blood pressure log for past 14 days',
    messages: [
      {
        id: 'msg-898-1',
        role: 'user',
        sender: 'Dr. Elena Vance',
        timestamp: '09:41 AM',
        text: 'Prepare a pre-visit chart recap for Marcus Chen before follow-up sign-off.',
      },
      {
        id: 'msg-898-2',
        role: 'assistant',
        sender: 'MEDVEX AI Assistant',
        timestamp: '09:42 AM',
        heading: 'Pre-Visit Summary from Authorized Records',
        bullets: [
          'Medication: Lisinopril 10mg PO Daily (#RX-7721, Dispensed).',
          'Visit Status: Follow-up appointment APT-1042 completed today with Dr. Elena Vance.',
          'Missing / Unverified: Home blood pressure log for the past 14 days not uploaded.',
        ],
        text: 'Pre-Visit Summary: Marcus Chen (#MV-4818) is on Lisinopril 10mg PO Daily (#RX-7721). Follow-up APT-1042 completed Dec 03, 2026. Home BP log missing.',
        sources: ['#RX-7721', '#APT-1042'],
      },
    ],
    draft: {
      status: 'approved',
      content:
        'Draft Follow-up Note: 62M Cardiology outpatient (#MV-4818) tolerating Lisinopril 10mg PO daily (#RX-7721). Instructed to submit 14-day home BP readings at next visit.',
      auditText: 'Audit: Approved by Dr. Elena Vance at 09:45 AM.',
    },
  },
];

export function applyDraftDecision(
  current: AiDraftReviewState,
  decision: 'approve' | 'reject' | 'save',
  clinicianName: string,
  timeLabel: string = formatClockTime(),
): AiDraftReviewState {
  if (decision === 'approve') {
    return {
      ...current,
      status: 'approved',
      auditText: `Audit: Approved by ${clinicianName} at ${timeLabel}.`,
    };
  }
  if (decision === 'reject') {
    return {
      ...current,
      status: 'rejected',
      auditText: `Audit: Rejected by ${clinicianName} at ${timeLabel}.`,
    };
  }
  return {
    ...current,
    status: 'saved',
    auditText: `Audit: Draft saved locally by ${clinicianName} at ${timeLabel}.`,
  };
}

export function createNewConversation(
  patientCtx: AiPatientRecordContext | null,
  clinicianName: string,
  nextIndex: number,
  timeLabel: string = formatClockTime(),
): AiConversationThread {
  const title = patientCtx
    ? `${patientCtx.label} · New Clinical Support`
    : 'General Clinical Reference · New Thread';
  return {
    id: `CONV-${901 + nextIndex}`,
    title,
    patientId: patientCtx ? patientCtx.id : 'none',
    updatedAt: `Today · ${timeLabel}`,
    sourcesUsed: patientCtx ? patientCtx.sourcesUsed : ['No patient chart attached'],
    missingInfo: patientCtx
      ? patientCtx.missingInfo
      : 'Select an active patient record to review patient-specific documentation gaps.',
    messages: [],
    draft: {
      status: 'pending',
      content: patientCtx
        ? patientCtx.defaultDraftContent
        : 'Draft Clinical Note: No active patient chart attached. Clinician review required before saving any draft.',
      auditText: `Audit: New thread opened ${timeLabel} · ${clinicianName}`,
    },
  };
}

export function parseAssistantBullets(rawText: string): {
  heading?: string;
  bullets: string[];
  plainText: string;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { bullets: [], plainText: '' };
  }

  let heading: string | undefined;
  const bullets: string[] = [];
  const paragraphs: string[] = [];

  for (const line of lines) {
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1].trim());
    } else if (!heading && lines.some((l) => /^[-*•]\s+/.test(l)) && line.length < 70) {
      heading = line.replace(/^#+\s*/, '').replace(/:$/, '');
    } else {
      paragraphs.push(line.replace(/^#+\s*/, ''));
    }
  }

  return {
    heading,
    bullets,
    plainText: paragraphs.join('\n\n') || rawText.trim(),
  };
}
