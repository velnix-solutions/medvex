export type InpatientTab =
  | 'admitted'
  | 'beds'
  | 'admissions'
  | 'transfers'
  | 'discharges';

export type AdmissionStatus =
  | 'Admitted'
  | 'Discharge Pending'
  | 'Transferred'
  | 'Discharged'
  | 'Pending';

export type BedStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Reserved';

export interface InpatientAdmission {
  id: string;
  patientName: string;
  patientId: string;
  ward: string;
  room: string;
  bedId: string;
  doctor: string;
  admittedDate: string;
  expectedDischargeDate: string;
  status: AdmissionStatus;
  billingCleared?: boolean;
  clinicalNote?: string;
}

export interface HospitalBed {
  id: string;
  ward: string;
  room: string;
  status: BedStatus;
  occupantLabel: string;
  patientId?: string;
  admissionId?: string;
}

export interface AdmissionRequest {
  id: string;
  patientName: string;
  patientId: string;
  department: string;
  requestedDate: string;
  priority: 'Urgent' | 'Routine';
  status: 'Pending Bed Allocation' | 'Approved & Admitted';
  assignedBed?: string;
}

export interface TransferRecord {
  id: string;
  admissionId: string;
  patientName: string;
  patientId: string;
  fromLocation: string;
  toLocation: string;
  date: string;
  reason: string;
  status: 'Completed' | 'In Transit';
}

export interface InpatientMetrics {
  admittedCount: number;
  availableBeds: number;
  occupiedBeds: number;
  pendingAdmits: number;
  expectedDischarges: number;
  occupancyRate: number;
  cleaningBedsCount: number;
}

export const INITIAL_INPATIENT_ADMISSIONS: InpatientAdmission[] = [
  {
    id: 'ADM-2041',
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    ward: 'ICU Step-Down',
    room: 'Rm 4B',
    bedId: '4B-01',
    doctor: 'Dr. Elena Vance',
    admittedDate: '2026-12-03',
    expectedDischargeDate: '2026-12-05',
    status: 'Admitted',
    billingCleared: false,
    clinicalNote: 'Awaiting repeat Troponin I prior to discharge clearance.',
  },
  {
    id: 'ADM-2038',
    patientName: 'David Lindqvist',
    patientId: '#MV-4815',
    ward: 'Cardiology 4A',
    room: 'Rm 402',
    bedId: '4A-02',
    doctor: 'Dr. Elena Vance',
    admittedDate: '2026-12-01',
    expectedDischargeDate: '2026-12-03',
    status: 'Discharge Pending',
    billingCleared: true,
    clinicalNote: 'Billing cleared; discharge summary finalized.',
  },
  {
    id: 'ADM-2035',
    patientName: 'Amara Okafor',
    patientId: '#MV-4817',
    ward: 'General Med 3B',
    room: 'Rm 308',
    bedId: '3B-04',
    doctor: 'Dr. Julian Brooks',
    admittedDate: '2026-11-30',
    expectedDischargeDate: '2026-12-04',
    status: 'Transferred',
    billingCleared: false,
    clinicalNote: 'Post-abdominal ultrasound observation.',
  },
];

export const INITIAL_HOSPITAL_BEDS: HospitalBed[] = [
  {
    id: '4B-01',
    ward: 'ICU Step-Down',
    room: 'Rm 4B',
    status: 'Occupied',
    occupantLabel: 'Hannah Abbott',
    patientId: '#MV-4821',
    admissionId: 'ADM-2041',
  },
  {
    id: '4B-02',
    ward: 'ICU Step-Down',
    room: 'Rm 4B',
    status: 'Cleaning',
    occupantLabel: 'Turnover in progress',
  },
  {
    id: '4B-03',
    ward: 'ICU Step-Down',
    room: 'Rm 4B',
    status: 'Available',
    occupantLabel: 'Ready for allocation',
  },
  {
    id: '4A-02',
    ward: 'Cardiology 4A',
    room: 'Rm 402',
    status: 'Occupied',
    occupantLabel: 'David Lindqvist',
    patientId: '#MV-4815',
    admissionId: 'ADM-2038',
  },
  {
    id: '4A-05',
    ward: 'Cardiology 4A',
    room: 'Rm 405',
    status: 'Available',
    occupantLabel: 'Ready for allocation',
  },
  {
    id: '4A-06',
    ward: 'Cardiology 4A',
    room: 'Rm 406',
    status: 'Reserved',
    occupantLabel: 'Lucas Bennett (Pending)',
    patientId: '#MV-4820',
  },
  {
    id: '3B-04',
    ward: 'General Med 3B',
    room: 'Rm 308',
    status: 'Occupied',
    occupantLabel: 'Amara Okafor',
    patientId: '#MV-4817',
    admissionId: 'ADM-2035',
  },
  {
    id: '3B-05',
    ward: 'General Med 3B',
    room: 'Rm 309',
    status: 'Available',
    occupantLabel: 'Ready for allocation',
  },
];

export const INITIAL_ADMISSION_REQUESTS: AdmissionRequest[] = [
  {
    id: 'REQ-512',
    patientName: 'Lucas Bennett',
    patientId: '#MV-4820',
    department: 'Cardiology',
    requestedDate: 'Dec 03, 2026',
    priority: 'Urgent',
    status: 'Pending Bed Allocation',
  },
  {
    id: 'REQ-510',
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    department: 'Cardiology · ICU Step-Down',
    requestedDate: 'Dec 03, 2026',
    priority: 'Urgent',
    status: 'Approved & Admitted',
    assignedBed: '4B-01',
  },
];

export const INITIAL_TRANSFER_RECORDS: TransferRecord[] = [
  {
    id: 'TRF-801',
    admissionId: 'ADM-2041',
    patientName: 'Hannah Abbott',
    patientId: '#MV-4821',
    fromLocation: 'ED Bay 2',
    toLocation: 'ICU Step-Down Bed 4B-01',
    date: 'Dec 03, 2026',
    reason: 'Elevated Troponin I monitoring',
    status: 'Completed',
  },
];

export function filterAdmissions(
  admissions: InpatientAdmission[],
  opts: { query: string; status: string },
): InpatientAdmission[] {
  const q = opts.query.trim().toLowerCase();
  const st = opts.status;

  return admissions.filter((a) => {
    const location = `${a.ward} · ${a.room} · Bed ${a.bedId}`.toLowerCase();
    const matchesQuery =
      !q ||
      a.id.toLowerCase().includes(q) ||
      a.patientName.toLowerCase().includes(q) ||
      a.patientId.toLowerCase().includes(q) ||
      location.includes(q) ||
      a.doctor.toLowerCase().includes(q);
    const matchesStatus = st === 'all' || a.status === st;
    return matchesQuery && matchesStatus;
  });
}

export function computeInpatientMetrics(
  admissions: InpatientAdmission[],
  beds: HospitalBed[],
  requests: AdmissionRequest[],
): InpatientMetrics {
  // Baseline hospital telemetry anchored on seeded census: 318 occupied / 62 available (380 total beds), 11 pending admits, 19 exp discharges
  const activeSeedCount = admissions.filter(
    (a) =>
      ['ADM-2041', 'ADM-2038', 'ADM-2035'].includes(a.id) &&
      a.status !== 'Discharged',
  ).length;
  const dischargedSeedDelta = 3 - activeSeedCount;
  const addedAdmissions = admissions.filter(
    (a) =>
      !['ADM-2041', 'ADM-2038', 'ADM-2035'].includes(a.id) &&
      a.status !== 'Discharged',
  ).length;

  const occupiedBeds = Math.max(0, 318 + addedAdmissions - dischargedSeedDelta);
  const cleaningDelta =
    beds.filter((b) => b.status === 'Cleaning').length - 1;
  const availableBeds = Math.max(0, 380 - occupiedBeds - cleaningDelta);

  const pendingSeedCount = requests.filter(
    (r) => r.status === 'Pending Bed Allocation',
  ).length;
  const pendingAdmits = Math.max(0, 10 + pendingSeedCount);

  const pendingDischargeDelta = admissions.filter(
    (a) => a.status === 'Discharge Pending',
  ).length - 1;
  const expectedDischarges = Math.max(0, 19 + pendingDischargeDelta);

  const occupancyRate = Math.min(100, Math.round((occupiedBeds / 380) * 100));
  const cleaningBedsCount = beds.filter((b) => b.status === 'Cleaning').length;

  return {
    admittedCount: occupiedBeds,
    availableBeds,
    occupiedBeds,
    pendingAdmits,
    expectedDischarges,
    occupancyRate,
    cleaningBedsCount,
  };
}

export function nextAdmissionId(admissions: InpatientAdmission[]): string {
  const maxNum = admissions.reduce((max, a) => {
    const match = /\d+/.exec(a.id);
    return match ? Math.max(max, Number.parseInt(match[0], 10)) : max;
  }, 2041);
  return `ADM-${maxNum + 1}`;
}

export function admitPatientToBed(
  admissions: InpatientAdmission[],
  beds: HospitalBed[],
  requests: AdmissionRequest[],
  draft: {
    patientName: string;
    patientId: string;
    ward: string;
    bedId: string;
    doctor: string;
    expectedDischargeDate?: string;
  },
): {
  error?: string;
  admission?: InpatientAdmission;
  nextAdmissions: InpatientAdmission[];
  nextBeds: HospitalBed[];
  nextRequests: AdmissionRequest[];
} {
  const cleanName = draft.patientName.trim();
  if (!cleanName) {
    return {
      error: 'Please enter or select a patient name.',
      nextAdmissions: admissions,
      nextBeds: beds,
      nextRequests: requests,
    };
  }

  const targetBed = beds.find((b) => b.id === draft.bedId);
  if (!targetBed || targetBed.status !== 'Available') {
    return {
      error: 'Please choose an Available bed for inpatient admission.',
      nextAdmissions: admissions,
      nextBeds: beds,
      nextRequests: requests,
    };
  }

  const newId = nextAdmissionId(admissions);
  const admission: InpatientAdmission = {
    id: newId,
    patientName: cleanName,
    patientId: draft.patientId.trim() || '#MV-4820',
    ward: targetBed.ward,
    room: targetBed.room,
    bedId: targetBed.id,
    doctor: draft.doctor.trim() || 'Dr. Elena Vance',
    admittedDate: '2026-12-03',
    expectedDischargeDate: draft.expectedDischargeDate?.trim() || '2026-12-06',
    status: 'Admitted',
    billingCleared: false,
  };

  const nextBeds = beds.map((b) => {
    if (b.id === targetBed.id) {
      return {
        ...b,
        status: 'Occupied' as BedStatus,
        occupantLabel: cleanName,
        patientId: admission.patientId,
        admissionId: newId,
      };
    }
    if (
      b.status === 'Reserved' &&
      b.patientId === admission.patientId
    ) {
      return {
        ...b,
        status: 'Available' as BedStatus,
        occupantLabel: 'Ready for allocation',
        patientId: undefined,
      };
    }
    return b;
  });

  const nextRequests = requests.map((r) =>
    r.patientId === admission.patientId && r.status === 'Pending Bed Allocation'
      ? {
          ...r,
          status: 'Approved & Admitted' as const,
          assignedBed: targetBed.id,
        }
      : r,
  );

  return {
    admission,
    nextAdmissions: [admission, ...admissions],
    nextBeds,
    nextRequests,
  };
}

export function transferPatientToBed(
  admissions: InpatientAdmission[],
  beds: HospitalBed[],
  transfers: TransferRecord[],
  opts: {
    admissionId: string;
    targetBedId: string;
    reason: string;
  },
): {
  error?: string;
  nextAdmissions: InpatientAdmission[];
  nextBeds: HospitalBed[];
  nextTransfers: TransferRecord[];
} {
  const current = admissions.find((a) => a.id === opts.admissionId);
  const targetBed = beds.find((b) => b.id === opts.targetBedId);
  if (!current) {
    return {
      error: 'Admission record not found.',
      nextAdmissions: admissions,
      nextBeds: beds,
      nextTransfers: transfers,
    };
  }
  if (!targetBed || targetBed.status !== 'Available') {
    return {
      error: 'Destination bed must be Available.',
      nextAdmissions: admissions,
      nextBeds: beds,
      nextTransfers: transfers,
    };
  }

  const oldLocation = `${current.ward} Bed ${current.bedId}`;
  const newLocation = `${targetBed.ward} Bed ${targetBed.id}`;

  const nextAdmissions = admissions.map((a) =>
    a.id === current.id
      ? {
          ...a,
          ward: targetBed.ward,
          room: targetBed.room,
          bedId: targetBed.id,
          status: 'Transferred' as AdmissionStatus,
        }
      : a,
  );

  const nextBeds = beds.map((b) => {
    if (b.id === current.bedId) {
      return {
        ...b,
        status: 'Cleaning' as BedStatus,
        occupantLabel: 'Turnover in progress',
        patientId: undefined,
        admissionId: undefined,
      };
    }
    if (b.id === targetBed.id) {
      return {
        ...b,
        status: 'Occupied' as BedStatus,
        occupantLabel: current.patientName,
        patientId: current.patientId,
        admissionId: current.id,
      };
    }
    return b;
  });

  const nextTransfer: TransferRecord = {
    id: `TRF-${801 + transfers.length}`,
    admissionId: current.id,
    patientName: current.patientName,
    patientId: current.patientId,
    fromLocation: oldLocation,
    toLocation: newLocation,
    date: 'Dec 03, 2026',
    reason: opts.reason.trim() || 'Clinical level-of-care transfer',
    status: 'Completed',
  };

  return {
    nextAdmissions,
    nextBeds,
    nextTransfers: [nextTransfer, ...transfers],
  };
}

export function dischargeInpatient(
  admissions: InpatientAdmission[],
  beds: HospitalBed[],
  admissionId: string,
): {
  nextAdmissions: InpatientAdmission[];
  nextBeds: HospitalBed[];
} {
  const target = admissions.find((a) => a.id === admissionId);
  if (!target) {
    return { nextAdmissions: admissions, nextBeds: beds };
  }

  const nextAdmissions = admissions.map((a) =>
    a.id === admissionId
      ? {
          ...a,
          status: 'Discharged' as AdmissionStatus,
          billingCleared: true,
        }
      : a,
  );

  const nextBeds = beds.map((b) =>
    b.id === target.bedId
      ? {
          ...b,
          status: 'Cleaning' as BedStatus,
          occupantLabel: 'Turnover in progress',
          patientId: undefined,
          admissionId: undefined,
        }
      : b,
  );

  return { nextAdmissions, nextBeds };
}

export function markBedAvailable(
  beds: HospitalBed[],
  bedId: string,
): HospitalBed[] {
  return beds.map((b) =>
    b.id === bedId && (b.status === 'Cleaning' || b.status === 'Reserved')
      ? {
          ...b,
          status: 'Available',
          occupantLabel: 'Ready for allocation',
          patientId: undefined,
          admissionId: undefined,
        }
      : b,
  );
}

export function admissionsToCsv(admissions: InpatientAdmission[]): string {
  const header = [
    'Admission ID',
    'Patient',
    'Patient ID',
    'Ward',
    'Room',
    'Bed',
    'Responsible Doctor',
    'Admitted Date',
    'Expected Discharge',
    'Status',
  ];
  const escape = (val: string) =>
    /[",\n]/.test(val) ? `"${val.replace(/"/g, '""')}"` : val;

  const lines = admissions.map((a) =>
    [
      a.id,
      a.patientName,
      a.patientId,
      a.ward,
      a.room,
      a.bedId,
      a.doctor,
      a.admittedDate,
      a.expectedDischargeDate,
      a.status,
    ]
      .map((cell) => escape(String(cell)))
      .join(','),
  );
  return [header.join(','), ...lines].join('\n');
}
