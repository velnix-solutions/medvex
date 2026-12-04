export type LabOrderType = 'Laboratory' | 'Imaging';

export type LabOrderPriority = 'Routine' | 'Urgent';

export type LabOrderStatus =
  | 'Ordered'
  | 'Sample Collected'
  | 'Processing'
  | 'Awaiting Review'
  | 'Approved';

export type LabCategoryTab = 'all' | 'Laboratory' | 'Imaging' | 'reports';

export interface LabMeasuredParameter {
  parameter: string;
  measured: string;
  referenceRange: string;
  flag: 'Normal' | 'Abnormal (High)' | 'Abnormal (Low)' | 'Pending';
}

export interface LabDiagnosticOrder {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  type: LabOrderType;
  specimenOrModality: string;
  doctor: string;
  date: string;
  priority: LabOrderPriority;
  status: LabOrderStatus;
  hasCriticalAlert: boolean;
  criticalSummary?: string;
  technicianComment: string;
  auditTrail: string;
  aiDraftSummary: string;
  parameters: LabMeasuredParameter[];
}

export interface LabOrderFilterOptions {
  tab: LabCategoryTab;
  query: string;
  status: string;
}

export interface LabDiagnosticMetrics {
  totalOrders: number;
  pendingTests: number;
  collected: number;
  processing: number;
  completed: number;
  awaitingReview: number;
}

export const INITIAL_LAB_ORDERS: LabDiagnosticOrder[] = [
  {
    id: 'LAB-904',
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    testName: 'Troponin I & Electrolytes',
    type: 'Laboratory',
    specimenOrModality: 'Specimen: Serum',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    priority: 'Urgent',
    status: 'Awaiting Review',
    hasCriticalAlert: true,
    criticalSummary:
      'Troponin I (0.08 ng/mL, reference < 0.04 ng/mL) for Hannah Abbott (#MV-4821) requires clinician escalation review.',
    technicianComment:
      'Specimen integrity verified; repeat draw recommended per cardiology protocol.',
    auditTrail:
      'Audit: Entered by Nadia Kowalski (Lab Tech) at 09:55 AM · Pending clinician approval.',
    aiDraftSummary:
      'Highlights values outside configured reference ranges (Troponin I 0.08 vs < 0.04 ng/mL from #LAB-904). AI does not diagnose or approve reports.',
    parameters: [
      {
        parameter: 'Troponin I (hs-cTnI)',
        measured: '0.08 ng/mL',
        referenceRange: '< 0.04 ng/mL',
        flag: 'Abnormal (High)',
      },
      {
        parameter: 'Potassium (K+)',
        measured: '4.1 mEq/L',
        referenceRange: '3.5–5.1 mEq/L',
        flag: 'Normal',
      },
    ],
  },
  {
    id: 'IMG-312',
    patientId: '#MV-4821',
    patientName: 'Hannah Abbott',
    testName: '12-Lead ECG / Chest X-Ray',
    type: 'Imaging',
    specimenOrModality: 'Modality: Portable Chest PA + ECG',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    priority: 'Urgent',
    status: 'Approved',
    hasCriticalAlert: false,
    technicianComment:
      'No acute pulmonary infiltrate or pneumothorax; sinus tachycardia at 94 bpm.',
    auditTrail:
      'Audit: Approved by Dr. Elena Vance at 09:15 AM · Released to Clinical Records.',
    aiDraftSummary:
      'Summarizes finalized radiology/cardiac impression (#IMG-312): clear lung fields, normal cardiomediastinal silhouette. AI does not diagnose or approve reports.',
    parameters: [
      {
        parameter: 'Cardiothoracic Ratio',
        measured: '0.46',
        referenceRange: '< 0.50',
        flag: 'Normal',
      },
      {
        parameter: 'Resting Ventricular Rate',
        measured: '94 bpm',
        referenceRange: '60–100 bpm',
        flag: 'Normal',
      },
    ],
  },
  {
    id: 'LAB-905',
    patientId: '#MV-4818',
    patientName: 'Marcus Chen',
    testName: 'Lipid Panel & HbA1c',
    type: 'Laboratory',
    specimenOrModality: 'Specimen: EDTA Whole Blood + Serum',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    priority: 'Routine',
    status: 'Processing',
    hasCriticalAlert: false,
    technicianComment:
      'Sample loaded on Chemistry Analyzer #2; preliminary HbA1c calibration complete.',
    auditTrail:
      'Audit: Sample received at Central Lab 08:40 AM · Analyzer run in progress.',
    aiDraftSummary:
      'Preliminary chemistry values pending final analyzer QC validation (#LAB-905). AI does not diagnose or approve reports.',
    parameters: [
      {
        parameter: 'HbA1c',
        measured: '6.1%',
        referenceRange: '4.0–5.6%',
        flag: 'Abnormal (High)',
      },
      {
        parameter: 'LDL Cholesterol',
        measured: 'Pending QC',
        referenceRange: '< 100 mg/dL',
        flag: 'Pending',
      },
    ],
  },
  {
    id: 'IMG-315',
    patientId: '#MV-4817',
    patientName: 'Amara Okafor',
    testName: 'Abdominal Ultrasound',
    type: 'Imaging',
    specimenOrModality: 'Modality: Sonography Bay 3',
    doctor: 'Dr. Julian Brooks',
    date: '2026-12-03',
    priority: 'Routine',
    status: 'Sample Collected',
    hasCriticalAlert: false,
    technicianComment:
      'Patient fasting prep verified; DICOM cine loops acquired and queued for radiologist dictation.',
    auditTrail:
      'Audit: Imaging acquisition completed 09:20 AM · Queued for preliminary read.',
    aiDraftSummary:
      'Imaging study #IMG-315 acquired and awaiting radiologist structured report. AI does not diagnose or approve reports.',
    parameters: [
      {
        parameter: 'DICOM Series Count',
        measured: '24 frames',
        referenceRange: 'Standard RUQ protocol',
        flag: 'Normal',
      },
    ],
  },
  {
    id: 'LAB-906',
    patientId: '#MV-4816',
    patientName: 'Sophia Martinez',
    testName: 'Complete Blood Count (CBC)',
    type: 'Laboratory',
    specimenOrModality: 'Specimen: Venous Whole Blood (Lavender)',
    doctor: 'Dr. Priya Nair',
    date: '2026-12-03',
    priority: 'Routine',
    status: 'Ordered',
    hasCriticalAlert: false,
    technicianComment:
      'Phlebotomy requisition queued for Pediatrics Outpatient Draw Station.',
    auditTrail:
      'Audit: Ordered by Dr. Priya Nair at 09:50 AM · Awaiting specimen collection.',
    aiDraftSummary:
      'Order #LAB-906 awaiting specimen draw and hematology processing. AI does not diagnose or approve reports.',
    parameters: [
      {
        parameter: 'WBC / Hemoglobin / Platelets',
        measured: 'Awaiting specimen',
        referenceRange: 'Pediatric age-adjusted',
        flag: 'Pending',
      },
    ],
  },
];

export function filterLabOrders(
  orders: LabDiagnosticOrder[],
  options: LabOrderFilterOptions,
): LabDiagnosticOrder[] {
  const q = options.query.trim().toLowerCase();
  return orders.filter((order) => {
    const matchesTab =
      options.tab === 'all' ||
      (options.tab === 'reports'
        ? order.status === 'Awaiting Review' || order.status === 'Approved'
        : order.type === options.tab);
    const matchesQuery =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.patientName.toLowerCase().includes(q) ||
      order.patientId.toLowerCase().includes(q) ||
      order.testName.toLowerCase().includes(q) ||
      order.doctor.toLowerCase().includes(q);
    const matchesStatus =
      options.status === 'all' || order.status === options.status;
    return matchesTab && matchesQuery && matchesStatus;
  });
}

export function computeLabMetrics(
  orders: LabDiagnosticOrder[],
): LabDiagnosticMetrics {
  const orderedCount = orders.filter((o) => o.status === 'Ordered').length;
  const collectedCount = orders.filter((o) => o.status === 'Sample Collected').length;
  const processingCount = orders.filter((o) => o.status === 'Processing').length;
  const approvedCount = orders.filter((o) => o.status === 'Approved').length;
  const awaitingCount = orders.filter((o) => o.status === 'Awaiting Review').length;

  return {
    totalOrders: 407 + orders.length,
    pendingTests: 28 + orderedCount,
    collected: 17 + collectedCount,
    processing: 13 + processingCount,
    completed: 335 + approvedCount,
    awaitingReview: 14 + awaitingCount,
  };
}

export function advanceLabOrderStatus(
  order: LabDiagnosticOrder,
  nextStatus: LabOrderStatus,
  clinicianName: string,
): LabDiagnosticOrder {
  if (nextStatus === 'Approved') {
    return {
      ...order,
      status: 'Approved',
      hasCriticalAlert: false,
      auditTrail: `Audit: Approved by ${clinicianName} · Released to Clinical Records.`,
    };
  }
  if (nextStatus === 'Processing') {
    return {
      ...order,
      status: 'Processing',
      auditTrail: `Audit: Returned to laboratory for QC/correction by ${clinicianName}.`,
    };
  }
  if (nextStatus === 'Sample Collected') {
    return {
      ...order,
      status: 'Sample Collected',
      auditTrail: `Audit: Specimen/study collected and logged for #${order.id}.`,
    };
  }
  if (nextStatus === 'Awaiting Review') {
    return {
      ...order,
      status: 'Awaiting Review',
      auditTrail: `Audit: Validation draft submitted · Pending clinician approval.`,
    };
  }
  return { ...order, status: nextStatus };
}

export function createDiagnosticOrder(
  existingOrders: LabDiagnosticOrder[],
  input: {
    patientId: string;
    patientName: string;
    type: LabOrderType;
    priority: LabOrderPriority;
    testName: string;
    doctor: string;
  },
): { order?: LabDiagnosticOrder; error?: string } {
  const trimmedTest = input.testName.trim();
  if (!input.patientName.trim() || !trimmedTest) {
    return { error: 'Patient and Test / Procedure Name are required.' };
  }

  const prefix = input.type === 'Imaging' ? 'IMG' : 'LAB';
  const maxNum = existingOrders
    .filter((o) => o.id.startsWith(`${prefix}-`))
    .reduce((max, o) => {
      const m = o.id.match(/(\d+)$/);
      const parsed = m ? Number.parseInt(m[1], 10) : 0;
      return Number.isNaN(parsed) ? max : Math.max(max, parsed);
    }, prefix === 'IMG' ? 315 : 906);

  const id = `${prefix}-${maxNum + 1}`;
  const order: LabDiagnosticOrder = {
    id,
    patientId: input.patientId,
    patientName: input.patientName.trim(),
    testName: trimmedTest,
    type: input.type,
    specimenOrModality:
      input.type === 'Imaging' ? 'Modality: Diagnostic Imaging' : 'Specimen: Venous Serum',
    doctor: input.doctor,
    date: '2026-12-03',
    priority: input.priority,
    status: 'Ordered',
    hasCriticalAlert: false,
    technicianComment:
      input.type === 'Imaging'
        ? 'Imaging requisition queued at Radiology Dispatch.'
        : 'Specimen draw requisition queued for phlebotomy.',
    auditTrail: `Audit: Ordered by ${input.doctor} · Awaiting specimen/acquisition.`,
    aiDraftSummary: `New diagnostic order #${id} queued (${input.priority}). AI does not diagnose or approve reports.`,
    parameters: [
      {
        parameter: trimmedTest,
        measured: 'Pending collection',
        referenceRange: 'Configured protocol',
        flag: 'Pending',
      },
    ],
  };

  return { order };
}

function escapeCsvCell(value: string): string {
  const safe = value.replaceAll('"', '""');
  return /[",\n]/.test(safe) ? `"${safe}"` : safe;
}

export function labOrdersToCsv(orders: LabDiagnosticOrder[]): string {
  const header = [
    'Order ID',
    'Patient ID',
    'Patient Name',
    'Test / Procedure',
    'Type',
    'Ordering Clinician',
    'Date',
    'Priority',
    'Status',
  ]
    .map(escapeCsvCell)
    .join(',');

  const lines = orders.map((o) =>
    [
      o.id,
      o.patientId,
      o.patientName,
      o.testName,
      o.type,
      o.doctor,
      o.date,
      o.priority,
      o.status,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return [header, ...lines].join('\n');
}
