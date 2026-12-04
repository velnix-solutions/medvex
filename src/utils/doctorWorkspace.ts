import type {
  AppointmentStatus,
  DashboardAppointment,
  DashboardPatient,
} from '../data/dashboardData';

export type DoctorAvailabilityState =
  | 'Available · In Clinic'
  | 'In Consultation'
  | 'On Break';

export interface DoctorQueueEncounter {
  id: string;
  time: string;
  name: string;
  initials: string;
  pid: string;
  type: string;
  reason: string;
  status: AppointmentStatus;
  demo: string;
  confirmedAllergy: string;
  unverifiedAllergy: string;
  conditions: string;
  meds: string;
  historyConsultTitle: string;
  historyConsultDetail: string;
  historyLabTitle: string;
  historyLabDetail: string;
  historyLabTone: 'warning' | 'success';
  historyLabBadge: string;
  aiSummary: string;
  aiSources: string;
  missingDocs: [string, string];
  suggestedQuestions: [string, string, string];
}

export const INITIAL_DOCTOR_QUEUE: DoctorQueueEncounter[] = [
  {
    id: 'APT-1046',
    time: '10:00 AM',
    name: 'Hannah Abbott',
    initials: 'HA',
    pid: '#MV-4821',
    type: 'Follow-up',
    reason: 'Follow-up for intermittent palpitations and elevated Troponin I lab workup.',
    status: 'In Progress',
    demo: '34 yrs · Female · Blood Group: O+ · +1 (555) 204-8812',
    confirmedAllergy: 'Penicillin (Moderate rash)',
    unverifiedAllergy: 'Latex (patient-reported, unconfirmed)',
    conditions: 'Intermittent Hypertension · Palpitations workup',
    meds: 'Lisinopril 10 mg daily · Last visit: Nov 12, 2026',
    historyConsultTitle: 'Outpatient Cardiology Consult · Nov 12, 2026',
    historyConsultDetail:
      'Diagnosis: Mild intermittent hypertension · Plan: Continue Lisinopril 10 mg',
    historyLabTitle: 'Lab Result #LAB-904 · Dec 03, 2026',
    historyLabDetail:
      'Troponin I: 0.08 ng/mL (Elevated) · CBC & Electrolytes within normal range',
    historyLabTone: 'warning',
    historyLabBadge: 'Review',
    aiSummary:
      "Prior outpatient note documents mild intermittent hypertension on Lisinopril 10 mg. Today's lab shows elevated Troponin I; clinical correlation required.",
    aiSources: 'Sources: Encounter #ENC-902 (Nov 12, 2026) · Lab #LAB-904 (Dec 03, 2026)',
    missingDocs: [
      'Tetanus booster date not recorded',
      'Latex allergy unverified (confirm with patient)',
    ],
    suggestedQuestions: [
      'Duration and triggers of recent palpitations?',
      'Any exertional dyspnea or orthopnea?',
      'Medication adherence to Lisinopril 10 mg?',
    ],
  },
  {
    id: 'APT-1047',
    time: '10:30 AM',
    name: 'Marcus Chen',
    initials: 'MC',
    pid: '#MV-4818',
    type: 'Consultation',
    reason: 'Chest tightness on exertion',
    status: 'Checked In',
    demo: '62 yrs · Male · Blood Group: A+ · +1 (555) 748-1190',
    confirmedAllergy: 'No known drug allergies',
    unverifiedAllergy: 'Shellfish (unverified)',
    conditions: 'Coronary Artery Disease · Hyperlipidemia',
    meds: 'Atorvastatin 20 mg, Aspirin 81 mg · Last visit: Oct 18, 2026',
    historyConsultTitle: 'Cardiology Stress Evaluation · Oct 18, 2026',
    historyConsultDetail:
      'Diagnosis: Stable coronary artery disease · Plan: Continue Atorvastatin 20 mg & Aspirin 81 mg',
    historyLabTitle: 'Lipid Panel #LAB-881 · Dec 01, 2026',
    historyLabDetail: 'LDL Cholesterol: 88 mg/dL · Fasting glucose 96 mg/dL',
    historyLabTone: 'success',
    historyLabBadge: 'Normal',
    aiSummary:
      'Known coronary artery disease on statin and antiplatelet therapy. Presents with exertional chest tightness requiring angina symptom assessment.',
    aiSources: 'Sources: Encounter #ENC-874 (Oct 18, 2026) · Lab #LAB-881 (Dec 01, 2026)',
    missingDocs: [
      'Recent resting 12-lead ECG upload pending',
      'Shellfish sensitivity unverified (confirm with patient)',
    ],
    suggestedQuestions: [
      'Does chest tightness resolve within 5 minutes of rest?',
      'Any radiation to left arm, jaw, or back?',
      'Changes in exercise tolerance over the last 2 weeks?',
    ],
  },
  {
    id: 'APT-1048',
    time: '11:00 AM',
    name: 'Amara Okafor',
    initials: 'AO',
    pid: '#MV-4817',
    type: 'Routine',
    reason: 'Blood pressure review',
    status: 'Waiting',
    demo: '44 yrs · Female · Blood Group: B+ · +1 (555) 839-2271',
    confirmedAllergy: 'Sulfa drugs (Hives)',
    unverifiedAllergy: 'None reported',
    conditions: 'Essential Hypertension',
    meds: 'Amlodipine 5 mg daily · Last visit: Nov 29, 2026',
    historyConsultTitle: 'Primary & Cardiology Follow-Up · Nov 29, 2026',
    historyConsultDetail:
      'Diagnosis: Essential hypertension · Plan: Home BP log review after Amlodipine titration',
    historyLabTitle: 'Basic Metabolic Panel #LAB-899 · Nov 29, 2026',
    historyLabDetail: 'Potassium 4.2 mEq/L · Creatinine 0.8 mg/dL (Normal)',
    historyLabTone: 'success',
    historyLabBadge: 'Normal',
    aiSummary:
      'Follow-up for essential hypertension initiated on Amlodipine 5 mg daily. Home blood pressure trends and lower-extremity edema check indicated.',
    aiSources: 'Sources: Encounter #ENC-895 (Nov 29, 2026) · Lab #LAB-899 (Nov 29, 2026)',
    missingDocs: [
      '14-day home blood pressure log not yet attached',
      'Annual lipid screening due for confirmation',
    ],
    suggestedQuestions: [
      'What are your average morning and evening home BP readings?',
      'Any ankle swelling or dizziness since starting Amlodipine?',
      'Any missed doses over the past 2 weeks?',
    ],
  },
  {
    id: 'APT-1049',
    time: '09:00 AM',
    name: 'David Lindqvist',
    initials: 'DL',
    pid: '#MV-4815',
    type: 'Follow-up',
    reason: 'Post-echocardiogram review',
    status: 'Completed',
    demo: '57 yrs · Male · Blood Group: O- · +1 (555) 310-4429',
    confirmedAllergy: 'None recorded',
    unverifiedAllergy: 'None reported',
    conditions: 'Atrial Fibrillation (Controlled)',
    meds: 'Apixaban 5 mg BID · Last visit: Dec 03, 2026',
    historyConsultTitle: 'Cardiology Rhythm Review · Dec 03, 2026',
    historyConsultDetail:
      'Diagnosis: Paroxysmal atrial fibrillation (rate controlled) · Plan: Maintain Apixaban 5 mg BID',
    historyLabTitle: 'Transthoracic Echo #IMG-408 · Dec 02, 2026',
    historyLabDetail: 'LVEF 58% · No significant valvular regurgitation or thrombus',
    historyLabTone: 'success',
    historyLabBadge: 'Reviewed',
    aiSummary:
      'Post-echocardiogram visit completed with preserved LVEF (58%) and controlled rhythm on Apixaban 5 mg BID.',
    aiSources: 'Sources: Encounter #ENC-901 (Dec 03, 2026) · Study #IMG-408 (Dec 02, 2026)',
    missingDocs: [
      '6-month renal function (CrCl) check recommended',
      'Influenza vaccination date not documented',
    ],
    suggestedQuestions: [
      'Any easy bruising or bleeding episodes on Apixaban?',
      'Any recurrent rapid heartbeat sensations?',
      'Confirm follow-up Holter monitoring window?',
    ],
  },
  {
    id: 'APT-1050',
    time: '11:30 AM',
    name: 'Sophia Martinez',
    initials: 'SM',
    pid: '#MV-4816',
    type: 'Follow-up',
    reason: 'Arrhythmia holter check',
    status: 'Cancelled',
    demo: '29 yrs · Female · Blood Group: AB+ · +1 (555) 612-9034',
    confirmedAllergy: 'None recorded',
    unverifiedAllergy: 'None reported',
    conditions: 'Benign Sinus Tachycardia',
    meds: 'No active prescriptions · Last visit: Sep 14, 2026',
    historyConsultTitle: 'Outpatient Electrophysiology · Sep 14, 2026',
    historyConsultDetail:
      'Diagnosis: Sinus tachycardia · Plan: 48-hour Holter monitor and hydration counseling',
    historyLabTitle: 'TSH & Thyroid Panel #LAB-812 · Sep 14, 2026',
    historyLabDetail: 'TSH 1.9 mIU/L · Normal thyroid function',
    historyLabTone: 'success',
    historyLabBadge: 'Normal',
    aiSummary:
      'Visit cancelled prior to check-in. Prior electrophysiology note indicates benign sinus tachycardia with normal thyroid screening.',
    aiSources: 'Sources: Encounter #ENC-812 (Sep 14, 2026) · Lab #LAB-812 (Sep 14, 2026)',
    missingDocs: [
      'Rescheduled follow-up date pending outreach',
      '48-hour Holter summary upload pending',
    ],
    suggestedQuestions: [
      'Confirm reason for cancellation and preferred reschedule slot?',
      'Any ongoing episodes of racing heart at rest?',
      'Caffeine and hydration intake since September visit?',
    ],
  },
];

export function filterDoctorQueue(
  queue: DoctorQueueEncounter[],
  query: string,
  statusFilter: string,
): DoctorQueueEncounter[] {
  const q = query.trim().toLowerCase();
  return queue.filter((item) => {
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.pid.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.reason.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchQuery && matchStatus;
  });
}

export function computeDoctorWorkspaceMetrics(
  queue: DoctorQueueEncounter[],
  approvedNoteIds: string[],
) {
  const baseQueueSize = 5;
  const addedCount = Math.max(0, queue.length - baseQueueSize);

  const completedInQueue = queue.filter((q) => q.status === 'Completed').length;
  const initialCompleted = 1; // David Lindqvist
  const completedDelta = completedInQueue - initialCompleted;

  const waitingOrCheckedIn = queue.filter(
    (q) => q.status === 'Waiting' || q.status === 'Checked In',
  ).length;
  const initialWaitingOrChecked = 2; // Marcus Chen + Amara Okafor
  const waitingDelta = waitingOrCheckedIn - initialWaitingOrChecked;

  const checkedInCount = queue.filter((q) => q.status === 'Checked In').length;
  const remainingCount = Math.max(
    0,
    2 + addedCount - Math.max(0, completedDelta),
  );

  const approvedActiveCount = approvedNoteIds.length;

  return {
    todaysAppointments: 8 + addedCount,
    remainingText: `${remainingCount} remaining`,
    waitingPatients: Math.max(0, 3 + waitingDelta),
    checkedInText: `${checkedInCount} checked in`,
    completedConsultations: Math.max(0, 4 + completedDelta),
    pendingNotes: Math.max(0, 2 - Math.min(2, approvedActiveCount)),
    aiDraftLabel: approvedActiveCount > 0 ? '0 AI drafts pending' : '1 AI draft',
  };
}

export function mergeNewBookingsIntoDoctorQueue(
  baseQueue: DoctorQueueEncounter[],
  dashboardAppointments: DashboardAppointment[],
  patients: DashboardPatient[],
  seedAppointmentIds: Set<string>,
): DoctorQueueEncounter[] {
  const existingIds = new Set(baseQueue.map((item) => item.id));
  const additions: DoctorQueueEncounter[] = [];

  for (const apt of dashboardAppointments) {
    if (seedAppointmentIds.has(apt.id) || existingIds.has(apt.id)) continue;

    const matchedPatient =
      (apt.pid ? patients.find((p) => p.id === apt.pid) : undefined) ??
      patients.find((p) => p.name.toLowerCase() === apt.patient.toLowerCase());

    const initials = matchedPatient?.initials ??
      apt.patient
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

    const pid = apt.pid ?? matchedPatient?.id ?? '#MV-NEW';
    const phone = apt.phone ?? matchedPatient?.phone ?? '+1 (555) 204-8800';
    const demo = matchedPatient
      ? `${matchedPatient.age} yrs · ${matchedPatient.gender} · Blood Group: ${matchedPatient.bloodGroup ?? 'A+'} · ${phone}`
      : `Adult · Registry Patient · ${phone}`;

    additions.push({
      id: apt.id,
      time: apt.time,
      name: apt.patient,
      initials: initials || 'PT',
      pid,
      type: apt.type ?? 'Consultation',
      reason: apt.notes?.trim() || `${apt.department} ${apt.type ?? 'consultation'}`,
      status: apt.status,
      demo,
      confirmedAllergy: 'No known drug allergies (verify on intake)',
      unverifiedAllergy: 'None reported',
      conditions: `${apt.department} clinical follow-up`,
      meds: `Managed by ${apt.doctor} · Last visit: ${matchedPatient?.lastVisit ?? 'Dec 03, 2026'}`,
      historyConsultTitle: `Intake Scheduling Note · ${apt.date ?? 'Dec 03, 2026'}`,
      historyConsultDetail: `Scheduled for ${apt.type ?? 'consultation'} in ${apt.department} with ${apt.doctor}.`,
      historyLabTitle: `Pre-Visit Screening · ${apt.date ?? 'Dec 03, 2026'}`,
      historyLabDetail: 'Baseline vitals and intake checklist queued for rooming.',
      historyLabTone: 'success',
      historyLabBadge: 'Queued',
      aiSummary: `${apt.patient} (${pid}) scheduled for ${apt.type ?? 'consultation'} in ${apt.department} at ${apt.time}. Verify chief complaint and allergies prior to signing clinical note.`,
      aiSources: `Sources: Appointment ${apt.id} (${apt.date ?? 'Dec 03, 2026'}) · Patient Registry ${pid}`,
      missingDocs: [
        'Chief complaint intake confirmation',
        'Current medication reconciliation pending',
      ],
      suggestedQuestions: [
        'Primary symptom onset and severity today?',
        'Any recent medication adjustments since last visit?',
        'Any new drug or environmental allergies?',
      ],
    });
  }

  return [...additions, ...baseQueue];
}
