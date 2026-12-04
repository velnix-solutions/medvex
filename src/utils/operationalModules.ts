import type { DashboardModuleId } from '../data/dashboardData';

export type OperationalModuleId = Exclude<
  DashboardModuleId,
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'doctor-portal'
  | 'clinical-records'
  | 'ai-assistant'
>;

export type OperationalTone = 'success' | 'primary' | 'warning' | 'neutral' | 'error';

export interface OperationalRow {
  id: string;
  cells: string[];
  status: string;
  tone: OperationalTone;
  category?: string;
  actionLabel?: string;
  nextStatus?: string;
  nextTone?: OperationalTone;
}

export interface OperationalModuleState {
  rows: OperationalRow[];
}

export interface OperationalMetric {
  label: string;
  value: string;
}

export interface OperationalModuleMeta {
  id: OperationalModuleId;
  title: string;
  subtitle: string;
  columns: string[];
  primaryButton: string;
  searchPlaceholder: string;
  modalTitle: string;
  field1Label: string;
  field1Placeholder: string;
  field2Label: string;
  field2Placeholder: string;
  field3Label: string;
  field3Options: string[];
  defaultStatus: string;
  defaultTone: OperationalTone;
  defaultActionLabel?: string;
  defaultNextStatus?: string;
  defaultNextTone?: OperationalTone;
}

export const OPERATIONAL_MODULE_META: Record<OperationalModuleId, OperationalModuleMeta> = {
  'lab-imaging': {
    id: 'lab-imaging',
    title: 'Lab & Imaging',
    subtitle: 'Diagnostic requisitions, specimen tracking, and verified clinical reports.',
    columns: ['Order ID', 'Patient', 'Test / Study', 'Ordered By', 'Status', 'Action'],
    primaryButton: 'New Lab Order',
    searchPlaceholder: 'Search order ID, patient, or test panel...',
    modalTitle: 'Create Diagnostic Order',
    field1Label: 'Patient Name & ID',
    field1Placeholder: 'e.g. Hannah Abbott (#MV-4821)',
    field2Label: 'Test Panel / Study',
    field2Placeholder: 'e.g. Complete Blood Count (CBC)',
    field3Label: 'Ordering Clinician',
    field3Options: ['Dr. Elena Vance', 'Dr. Julian Brooks', 'Dr. Priya Nair'],
    defaultStatus: 'Processing',
    defaultTone: 'primary',
    defaultActionLabel: 'Verify Result',
    defaultNextStatus: 'Completed',
    defaultNextTone: 'success',
  },
  'e-prescriptions': {
    id: 'e-prescriptions',
    title: 'E-Prescriptions',
    subtitle: 'Electronic medication orders with allergy screening and pharmacy routing.',
    columns: ['Rx ID', 'Patient', 'Medication & Dosage', 'Prescriber', 'Status', 'Action'],
    primaryButton: 'New E-Prescription',
    searchPlaceholder: 'Search Rx ID, patient, or medication...',
    modalTitle: 'Create E-Prescription',
    field1Label: 'Patient Name',
    field1Placeholder: 'e.g. Marcus Chen',
    field2Label: 'Medication & Dosage',
    field2Placeholder: 'e.g. Atorvastatin 20mg PO Nocte',
    field3Label: 'Prescribing Clinician',
    field3Options: ['Dr. Elena Vance', 'Dr. Julian Brooks', 'Dr. Priya Nair'],
    defaultStatus: 'Verification',
    defaultTone: 'warning',
    defaultActionLabel: 'Approve & Send',
    defaultNextStatus: 'Pharmacy Queue',
    defaultNextTone: 'primary',
  },
  inpatient: {
    id: 'inpatient',
    title: 'Inpatient Management',
    subtitle: 'Ward occupancy, bed turnover, and structured inpatient admissions.',
    columns: ['Ward / Bed', 'Patient', 'Attending Physician', 'Length of Stay', 'Status', 'Action'],
    primaryButton: 'Admit to Bed',
    searchPlaceholder: 'Search ward, bed, or patient...',
    modalTitle: 'Assign Inpatient Bed',
    field1Label: 'Patient Name & ID',
    field1Placeholder: 'e.g. Lucas Bennett (#MV-4820)',
    field2Label: 'Ward / Bed Assignment',
    field2Placeholder: 'e.g. Cardiology 2B',
    field3Label: 'Attending Physician',
    field3Options: ['Dr. Elena Vance', 'Dr. Julian Brooks', 'Dr. Priya Nair'],
    defaultStatus: 'Monitored',
    defaultTone: 'warning',
    defaultActionLabel: 'Mark Ready for Discharge',
    defaultNextStatus: 'Discharge Ready',
    defaultNextTone: 'success',
  },
  outpatient: {
    id: 'outpatient',
    title: 'Outpatient Management',
    subtitle: 'Coordinated clinic wings, intake triage, and real-time wait times.',
    columns: ['Clinic Wing', 'Lead Clinician', 'Daily Volume', 'Avg Wait', 'Status', 'Action'],
    primaryButton: 'Add Clinic Block',
    searchPlaceholder: 'Search clinic wing or clinician...',
    modalTitle: 'Open Outpatient Clinic Block',
    field1Label: 'Clinic Wing / Suite',
    field1Placeholder: 'e.g. West Annex — Pulmonology',
    field2Label: 'Allocated Visits & Wait Target',
    field2Placeholder: 'e.g. 16 visits · 10 mins',
    field3Label: 'Lead Clinician',
    field3Options: ['Dr. Elena Vance', 'Dr. Julian Brooks', 'Dr. Priya Nair'],
    defaultStatus: 'On Schedule',
    defaultTone: 'success',
    defaultActionLabel: 'Flag High Volume',
    defaultNextStatus: 'High Volume',
    defaultNextTone: 'warning',
  },
  billing: {
    id: 'billing',
    title: 'Billing & Insurance',
    subtitle: 'Itemized clinical invoicing, claim submissions, and settlement logs.',
    columns: ['Invoice ID', 'Patient', 'Coverage Provider', 'Amount', 'Status', 'Action'],
    primaryButton: 'Create Invoice',
    searchPlaceholder: 'Search invoice ID, patient, or insurer...',
    modalTitle: 'Generate Clinical Invoice',
    field1Label: 'Patient Name',
    field1Placeholder: 'e.g. Nadia Al-Mansoor',
    field2Label: 'Insurer & Amount (e.g. Aetna · $320.00)',
    field2Placeholder: 'e.g. BlueCross Regional · $320.00',
    field3Label: 'Billing Department',
    field3Options: ['Outpatient Billing', 'Inpatient Claims', 'Diagnostics Billing'],
    defaultStatus: 'Pending Payment',
    defaultTone: 'warning',
    defaultActionLabel: 'Mark Settled',
    defaultNextStatus: 'Settled',
    defaultNextTone: 'success',
  },
  pharmacy: {
    id: 'pharmacy',
    title: 'Pharmacy',
    subtitle: 'Medication dispensing queues, formulary inventory, and safety checks.',
    columns: ['Order Ref', 'Medication', 'Target Unit', 'Pharmacist', 'Status', 'Action'],
    primaryButton: 'Log Formulary Batch',
    searchPlaceholder: 'Search order ref, medication, or unit...',
    modalTitle: 'Add Pharmacy Dispense / Batch',
    field1Label: 'Medication Name & Strength',
    field1Placeholder: 'e.g. Ceftriaxone 1g IV Vial',
    field2Label: 'Target Unit / Storage',
    field2Placeholder: 'e.g. Inpatient Pharmacy Vault',
    field3Label: 'Responsible Pharmacist',
    field3Options: ['Dr. Samuel Cho', 'Inventory Team'],
    defaultStatus: 'Verifying Dose',
    defaultTone: 'primary',
    defaultActionLabel: 'Mark Ready',
    defaultNextStatus: 'Ready for Pickup',
    defaultNextTone: 'success',
  },
  reports: {
    id: 'reports',
    title: 'Reports & Analytics',
    subtitle: 'Departmental throughput, clinical audit summaries, and exportable KPIs.',
    columns: ['Report Name', 'Scope', 'Generated', 'Format', 'Status', 'Action'],
    primaryButton: 'Generate Report',
    searchPlaceholder: 'Search report name or scope...',
    modalTitle: 'Generate Operational Report',
    field1Label: 'Report Title',
    field1Placeholder: 'e.g. Weekly Cardiology Readmission Audit',
    field2Label: 'Department Scope',
    field2Placeholder: 'e.g. Cardiology & ICU',
    field3Label: 'Export Format',
    field3Options: ['CSV / PDF', 'CSV', 'PDF'],
    defaultStatus: 'Ready',
    defaultTone: 'success',
    defaultActionLabel: 'Export CSV',
  },
  integrations: {
    id: 'integrations',
    title: 'Integrations',
    subtitle: 'Connected HL7 FHIR, diagnostic lab analyzers, and pharmacy feeds.',
    columns: ['Connector', 'Protocol', 'Endpoint Scope', 'Last Sync', 'Status', 'Action'],
    primaryButton: 'Add Connector',
    searchPlaceholder: 'Search connector name or protocol...',
    modalTitle: 'Register Healthcare Connector',
    field1Label: 'System / Connector Name',
    field1Placeholder: 'e.g. Regional Radiology PACS',
    field2Label: 'Protocol & Scope',
    field2Placeholder: 'e.g. DICOMweb / Imaging Studies',
    field3Label: 'Sync Cadence',
    field3Options: ['Real-time Webhook', 'Every 15 mins', 'Hourly Batch'],
    defaultStatus: 'Connected',
    defaultTone: 'success',
    defaultActionLabel: 'Sync Now',
    defaultNextStatus: 'Synced Just Now',
    defaultNextTone: 'success',
  },
  'user-management': {
    id: 'user-management',
    title: 'User Management',
    subtitle: 'Least-privilege role assignments, onboarding approvals, and audit trails.',
    columns: ['User', 'Role', 'Department', 'Last Active', 'Status', 'Action'],
    primaryButton: 'Invite Staff User',
    searchPlaceholder: 'Search staff name, role, or department...',
    modalTitle: 'Invite Clinical or Admin User',
    field1Label: 'Full Name & Credentials',
    field1Placeholder: 'e.g. Dr. Marcus Vance',
    field2Label: 'Department / Unit',
    field2Placeholder: 'e.g. Emergency Medicine',
    field3Label: 'Assigned Role',
    field3Options: ['Doctor', 'Nurse', 'Pharmacist', 'Lab Technician', 'Receptionist'],
    defaultStatus: 'Awaiting Approval',
    defaultTone: 'warning',
    defaultActionLabel: 'Approve Access',
    defaultNextStatus: 'Verified',
    defaultNextTone: 'success',
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    subtitle: 'Organization profile, clinical governance rules, and notification defaults.',
    columns: ['Policy Setting', 'Configuration', 'Scope', 'Updated', 'Status', 'Action'],
    primaryButton: 'Add Policy Rule',
    searchPlaceholder: 'Search policy setting or scope...',
    modalTitle: 'Create Governance Policy Rule',
    field1Label: 'Policy Name',
    field1Placeholder: 'e.g. Controlled Substance Dual Sign-Off',
    field2Label: 'Configuration Rule',
    field2Placeholder: 'e.g. Two-clinician MFA required',
    field3Label: 'Enforcement Scope',
    field3Options: ['All Clinical Units', 'Pharmacy & E-Rx', 'ICU & Emergency'],
    defaultStatus: 'Active',
    defaultTone: 'primary',
    defaultActionLabel: 'Toggle Enforcement',
    defaultNextStatus: 'Enforced',
    defaultNextTone: 'success',
  },
};

export const INITIAL_OPERATIONAL_ROWS: Record<OperationalModuleId, OperationalRow[]> = {
  'lab-imaging': [
    {
      id: '#LAB-904',
      cells: ['#LAB-904', 'Hannah Abbott (#MV-4821)', 'Troponin I STAT', 'Dr. Elena Vance'],
      status: 'Critical Flag',
      tone: 'error',
      actionLabel: 'Verify & Acknowledge',
      nextStatus: 'Verified',
      nextTone: 'success',
    },
    {
      id: '#LAB-910',
      cells: ['#LAB-910', 'Sophia Martinez (#MV-4816)', 'HbA1c + Lipid Panel', 'Dr. Priya Nair'],
      status: 'Processing',
      tone: 'primary',
      actionLabel: 'Verify Result',
      nextStatus: 'Completed',
      nextTone: 'success',
    },
    {
      id: '#IMG-412',
      cells: ['#IMG-412', 'Amara Okafor (#MV-4817)', 'Transthoracic Echo', 'Dr. Julian Brooks'],
      status: 'Completed',
      tone: 'success',
    },
    {
      id: '#LAB-915',
      cells: ['#LAB-915', 'Marcus Chen (#MV-4818)', 'Comprehensive Metabolic Panel', 'Dr. Elena Vance'],
      status: 'Pending Sample',
      tone: 'warning',
      actionLabel: 'Log Sample',
      nextStatus: 'Processing',
      nextTone: 'primary',
    },
  ],
  'e-prescriptions': [
    {
      id: '#RX-7729',
      cells: ['#RX-7729', 'Lucas Bennett', 'Amoxicillin 500mg TID · 7d', 'Dr. Julian Brooks'],
      status: 'Verification',
      tone: 'warning',
      actionLabel: 'Approve & Send',
      nextStatus: 'Pharmacy Queue',
      nextTone: 'primary',
    },
    {
      id: '#RX-7724',
      cells: ['#RX-7724', 'Hannah Abbott', 'Metoprolol Tartrate 25mg BID', 'Dr. Elena Vance'],
      status: 'Pharmacy Queue',
      tone: 'primary',
      actionLabel: 'Mark Dispensed',
      nextStatus: 'Dispensed',
      nextTone: 'success',
    },
    {
      id: '#RX-7721',
      cells: ['#RX-7721', 'Marcus Chen', 'Lisinopril 10mg PO Daily', 'Dr. Elena Vance'],
      status: 'Dispensed',
      tone: 'success',
    },
  ],
  inpatient: [
    {
      id: 'BED-ICU-4B',
      cells: ['ICU Bed 4B', 'Hannah Abbott (#MV-4821)', 'Dr. Elena Vance', '2 days'],
      status: 'Monitored',
      tone: 'warning',
      actionLabel: 'Transfer to Step-Down',
      nextStatus: 'Stable',
      nextTone: 'success',
    },
    {
      id: 'BED-MED-3C',
      cells: ['General Med 3C', 'Nadia Al-Mansoor (#MV-4819)', 'Dr. Priya Nair', '1 day'],
      status: 'Observation',
      tone: 'primary',
      actionLabel: 'Prepare Discharge',
      nextStatus: 'Discharge Ready',
      nextTone: 'success',
    },
    {
      id: 'BED-CRD-2A',
      cells: ['Cardiology 2A', 'Arthur Pendelton (#MV-4790)', 'Dr. Elena Vance', '4 days'],
      status: 'Stable',
      tone: 'success',
      actionLabel: 'Complete Discharge',
      nextStatus: 'Discharged',
      nextTone: 'neutral',
    },
  ],
  outpatient: [
    {
      id: 'WING-NORTH',
      cells: ['North Pavilion — Cardiology', 'Dr. Elena Vance', '24 visits', '9 mins'],
      status: 'On Schedule',
      tone: 'success',
      actionLabel: 'Flag Delay',
      nextStatus: 'High Volume',
      nextTone: 'warning',
    },
    {
      id: 'WING-EAST',
      cells: ['East Wing — Internal Med', 'Dr. Julian Brooks', '28 visits', '14 mins'],
      status: 'Active Flow',
      tone: 'primary',
      actionLabel: 'Mark On Schedule',
      nextStatus: 'On Schedule',
      nextTone: 'success',
    },
    {
      id: 'WING-ENDO',
      cells: ['Endocrinology Suite', 'Dr. Priya Nair', '19 visits', '18 mins'],
      status: 'High Volume',
      tone: 'warning',
      actionLabel: 'Add Triage Support',
      nextStatus: 'Active Flow',
      nextTone: 'primary',
    },
  ],
  billing: [
    {
      id: '#INV-2049',
      cells: ['#INV-2049', 'Lucas Bennett', 'Self-Pay / Outpatient', '$185.00'],
      status: 'Pending Payment',
      tone: 'warning',
      actionLabel: 'Record Payment',
      nextStatus: 'Settled',
      nextTone: 'success',
    },
    {
      id: '#INV-2044',
      cells: ['#INV-2044', 'Hannah Abbott', 'Aetna Health Plan', '$3,840.00'],
      status: 'Claim Submitted',
      tone: 'primary',
      actionLabel: 'Mark Settled',
      nextStatus: 'Settled',
      nextTone: 'success',
    },
    {
      id: '#INV-2041',
      cells: ['#INV-2041', 'Marcus Chen', 'BlueCross Regional', '$420.00'],
      status: 'Settled',
      tone: 'success',
    },
  ],
  pharmacy: [
    {
      id: '#PHM-318',
      cells: ['#PHM-318', 'Epinephrine Auto-Injector', 'Central ER Cart', 'Inventory Team'],
      status: 'Reorder Threshold',
      tone: 'warning',
      actionLabel: 'Restock Batch',
      nextStatus: 'Stock Replenished',
      nextTone: 'success',
    },
    {
      id: '#PHM-315',
      cells: ['#PHM-315', 'Insulin Glargine Pen', 'Outpatient Counter', 'Dr. Samuel Cho'],
      status: 'Verifying Dose',
      tone: 'primary',
      actionLabel: 'Approve Dispense',
      nextStatus: 'Ready for Pickup',
      nextTone: 'success',
    },
    {
      id: '#PHM-312',
      cells: ['#PHM-312', 'Metoprolol Tartrate 25mg', 'ICU Bed 4B', 'Dr. Samuel Cho'],
      status: 'Ready for Pickup',
      tone: 'success',
      actionLabel: 'Confirm Handoff',
      nextStatus: 'Dispensed',
      nextTone: 'neutral',
    },
  ],
  reports: [
    {
      id: 'RPT-01',
      cells: ['Daily Inpatient Bed Utilization', 'All Hospital Wings', 'Dec 03, 2026', 'CSV / PDF'],
      status: 'Ready',
      tone: 'success',
      actionLabel: 'Export CSV',
    },
    {
      id: 'RPT-02',
      cells: ['Outpatient Appointment Throughput', 'Last 30 Days', 'Dec 03, 2026', 'PDF'],
      status: 'Ready',
      tone: 'primary',
      actionLabel: 'Export CSV',
    },
    {
      id: 'RPT-03',
      cells: ['Clinician SOAP Sign-Off Audit', 'Q4 Compliance', 'Dec 02, 2026', 'CSV'],
      status: 'Archived',
      tone: 'neutral',
      actionLabel: 'Export CSV',
    },
  ],
  integrations: [
    {
      id: 'INT-LAB',
      cells: ['Central Diagnostic Lab', 'HL7 v2 / FHIR R4', 'Results & Specimen Status', '08:00 AM'],
      status: 'Connected',
      tone: 'success',
      actionLabel: 'Sync Now',
      nextStatus: 'Synced Just Now',
      nextTone: 'success',
    },
    {
      id: 'INT-PHM',
      cells: ['Regional Pharmacy Network', 'NCPDP SCRIPT', 'E-Prescriptions & Refills', '07:55 AM'],
      status: 'Connected',
      tone: 'success',
      actionLabel: 'Sync Now',
      nextStatus: 'Synced Just Now',
      nextTone: 'success',
    },
    {
      id: 'INT-BIL',
      cells: ['Clearinghouse Billing Gateway', 'X12 837/835', 'Claims & Eligibility', '07:40 AM'],
      status: 'Healthy',
      tone: 'primary',
      actionLabel: 'Run Check',
      nextStatus: 'Connected',
      nextTone: 'success',
    },
  ],
  'user-management': [
    {
      id: 'USR-103',
      cells: ['Dr. Liam Mercer', 'Doctor (Pending)', 'Orthopedics', 'Invited today'],
      status: 'Awaiting Approval',
      tone: 'warning',
      actionLabel: 'Approve Access',
      nextStatus: 'Verified',
      nextTone: 'success',
    },
    {
      id: 'USR-104',
      cells: ['Camille Ortiz, RN', 'Nurse (Pending)', 'Emergency Triage', 'Invited today'],
      status: 'Awaiting Approval',
      tone: 'warning',
      actionLabel: 'Approve Access',
      nextStatus: 'Verified',
      nextTone: 'success',
    },
    {
      id: 'USR-101',
      cells: ['Dr. Elena Vance', 'Doctor', 'Cardiology', 'Active now'],
      status: 'Verified',
      tone: 'success',
    },
    {
      id: 'USR-102',
      cells: ['Jordan Taylor, RN', 'Nurse', 'ICU / Telemetry', '12 mins ago'],
      status: 'Verified',
      tone: 'success',
    },
  ],
  settings: [
    {
      id: 'SET-01',
      cells: ['Clinician AI Sign-Off Gate', 'Mandatory manual approval', 'All SOAP & Summaries', 'Nov 28, 2026'],
      status: 'Enforced',
      tone: 'success',
      actionLabel: 'Review Policy',
      nextStatus: 'Audited Today',
      nextTone: 'success',
    },
    {
      id: 'SET-02',
      cells: ['Session Inactivity Timeout', '15 minutes', 'Clinical Terminals', 'Nov 14, 2026'],
      status: 'Active',
      tone: 'primary',
      actionLabel: 'Enforce 10m Lock',
      nextStatus: 'Enforced',
      nextTone: 'success',
    },
    {
      id: 'SET-03',
      cells: ['Critical Lab Alert Routing', 'Immediate Push + Page', 'ICU & Cardiology', 'Dec 01, 2026'],
      status: 'Active',
      tone: 'primary',
      actionLabel: 'Verify Escalation',
      nextStatus: 'Enforced',
      nextTone: 'success',
    },
  ],
};

export function filterOperationalRows(
  rows: OperationalRow[],
  query: string,
  statusFilter: string,
): OperationalRow[] {
  const normalizedQuery = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (statusFilter !== 'all' && row.status !== statusFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      row.cells.some((c) => c.toLowerCase().includes(normalizedQuery)) ||
      row.status.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function transitionOperationalRow(
  rows: OperationalRow[],
  rowId: string,
): OperationalRow[] {
  return rows.map((row) => {
    if (row.id !== rowId || !row.nextStatus) return row;
    const updatedCells = [...row.cells];
    // Update timestamp or role label cleanly when relevant
    if (row.id.startsWith('USR-') && updatedCells[1]?.includes('(Pending)')) {
      updatedCells[1] = updatedCells[1].replace(' (Pending)', '');
      updatedCells[3] = 'Verified just now';
    }
    if (row.id.startsWith('INT-')) {
      updatedCells[3] = 'Just now';
    }
    if (row.id.startsWith('SET-') && row.id === 'SET-02') {
      updatedCells[1] = '10 minutes';
      updatedCells[3] = 'Dec 03, 2026';
    }
    return {
      ...row,
      cells: updatedCells,
      status: row.nextStatus,
      tone: row.nextTone ?? 'success',
      actionLabel: undefined,
      nextStatus: undefined,
      nextTone: undefined,
    };
  });
}

export function computeOperationalMetrics(
  moduleId: OperationalModuleId,
  rows: OperationalRow[],
): [OperationalMetric, OperationalMetric, OperationalMetric] {
  switch (moduleId) {
    case 'lab-imaging': {
      const pending = rows.filter(
        (r) => r.status !== 'Completed' && r.status !== 'Verified',
      ).length;
      const critical = rows.filter((r) => r.status === 'Critical Flag').length;
      return [
        { label: 'Pending Orders', value: `${21 + pending} active` },
        { label: 'STAT / Critical Flags', value: `${critical} active` },
        { label: 'Avg Turnaround', value: '3h 42m' },
      ];
    }
    case 'e-prescriptions': {
      const pending = rows.filter((r) => r.status !== 'Dispensed').length;
      const dispensed = rows.filter((r) => r.status === 'Dispensed').length;
      return [
        { label: 'Active Rx Queue', value: `${17 + pending} orders` },
        { label: 'Interaction Checks', value: '100% pass' },
        { label: 'Dispensed Today', value: `${127 + dispensed}` },
      ];
    }
    case 'inpatient': {
      const discharged = rows.filter((r) => r.status === 'Discharged').length;
      const occupied = Math.max(0, 318 - discharged);
      return [
        { label: 'Occupied Beds', value: `${occupied} / 380` },
        { label: 'Available Beds', value: `${380 - occupied} open` },
        { label: 'Discharge Ready', value: `${rows.filter((r) => r.status === 'Discharge Ready').length + 14} planned` },
      ];
    }
    case 'outpatient': {
      const highVol = rows.filter((r) => r.status === 'High Volume').length;
      return [
        { label: 'Today Visits', value: `${186 + (rows.length - 3) * 16} total` },
        { label: 'Avg Wait Time', value: highVol > 0 ? '11 mins' : '9 mins' },
        { label: 'Check-In Rate', value: '94.6%' },
      ];
    }
    case 'billing': {
      const openCount = rows.filter((r) => r.status !== 'Settled').length;
      const settledCount = rows.filter((r) => r.status === 'Settled').length;
      const clearedPct = rows.length > 0 ? (95.0 + settledCount * 0.8).toFixed(1) : '96.1';
      return [
        { label: 'Cleared Claims', value: `${clearedPct}%` },
        { label: 'Open Invoices', value: `${36 + openCount} pending` },
        { label: 'Today Collections', value: `$${(48500 + settledCount * 420).toLocaleString()}` },
      ];
    }
    case 'pharmacy': {
      const lowStock = rows.filter((r) => r.status === 'Reorder Threshold').length;
      const queue = rows.filter((r) => r.status !== 'Dispensed').length;
      return [
        { label: 'Dispense Queue', value: `${16 + queue} active` },
        { label: 'Low-Stock Alerts', value: `${3 + lowStock} items` },
        { label: 'Avg Fulfillment', value: '14 mins' },
      ];
    }
    case 'reports': {
      return [
        { label: 'Available Reports', value: `${rows.length} ready` },
        { label: 'Bed Occupancy', value: '84.0%' },
        { label: 'Lab SLA Met', value: '95.8%' },
      ];
    }
    case 'integrations': {
      const synced = rows.filter(
        (r) => r.status === 'Connected' || r.status === 'Synced Just Now',
      ).length;
      return [
        { label: 'Active Connectors', value: `${synced + 3} online` },
        { label: 'Sync Errors (24h)', value: '0 errors' },
        { label: 'Protocol Standard', value: 'HL7 FHIR R4' },
      ];
    }
    case 'user-management': {
      const pending = rows.filter((r) => r.status === 'Awaiting Approval').length;
      const verified = rows.filter((r) => r.status === 'Verified').length;
      return [
        { label: 'Active Staff', value: `${140 + verified} users` },
        { label: 'Pending Approvals', value: `${pending} requests` },
        { label: 'MFA Enforced', value: '100%' },
      ];
    }
    case 'settings': {
      const enforced = rows.filter((r) => r.status === 'Enforced').length;
      return [
        { label: 'Facility Code', value: 'MEDVEX-01' },
        { label: 'Enforced Policies', value: `${enforced} of ${rows.length}` },
        { label: 'Audit Retention', value: '7 years' },
      ];
    }
  }
}

export function createOperationalEntry(
  moduleId: OperationalModuleId,
  existingRows: OperationalRow[],
  input: { field1: string; field2: string; field3: string },
): { row?: OperationalRow; error?: string } {
  const f1 = input.field1.trim();
  const f2 = input.field2.trim();
  const f3 = input.field3.trim();

  if (!f1 || !f2) {
    return { error: 'Please complete all required fields before saving.' };
  }

  const meta = OPERATIONAL_MODULE_META[moduleId];
  const nextIdx = existingRows.length + 1;
  let id = `OP-${Date.now()}-${nextIdx}`;
  let cells: string[] = [];

  switch (moduleId) {
    case 'lab-imaging':
      id = `#LAB-${916 + existingRows.length}`;
      cells = [id, f1, f2, f3];
      break;
    case 'e-prescriptions':
      id = `#RX-${7730 + existingRows.length}`;
      cells = [id, f1, f2, f3];
      break;
    case 'inpatient':
      id = `BED-${100 + existingRows.length}`;
      cells = [f2, f1, f3, 'Day 1'];
      break;
    case 'outpatient': {
      id = `WING-${100 + existingRows.length}`;
      const [visitsPart, waitPart] = f2.split('·').map((s) => s.trim());
      cells = [f1, f3, visitsPart || f2, waitPart || '10 mins'];
      break;
    }
    case 'billing': {
      id = `#INV-${2050 + existingRows.length}`;
      const [insurerPart, amountPart] = f2.split('·').map((s) => s.trim());
      cells = [id, f1, insurerPart || f3, amountPart || '$250.00'];
      break;
    }
    case 'pharmacy':
      id = `#PHM-${320 + existingRows.length}`;
      cells = [id, f1, f2, f3];
      break;
    case 'reports':
      id = `RPT-0${existingRows.length + 1}`;
      cells = [f1, f2, 'Dec 03, 2026', f3];
      break;
    case 'integrations': {
      id = `INT-${100 + existingRows.length}`;
      const [protoPart, scopePart] = f2.split('/').map((s) => s.trim());
      cells = [f1, protoPart || 'HL7 FHIR R4', scopePart || f2, 'Just now'];
      break;
    }
    case 'user-management':
      id = `USR-${105 + existingRows.length}`;
      cells = [f1, `${f3} (Pending)`, f2, 'Invited just now'];
      break;
    case 'settings':
      id = `SET-0${existingRows.length + 1}`;
      cells = [f1, f2, f3, 'Dec 03, 2026'];
      break;
  }

  return {
    row: {
      id,
      cells,
      status: meta.defaultStatus,
      tone: meta.defaultTone,
      actionLabel: meta.defaultActionLabel,
      nextStatus: meta.defaultNextStatus,
      nextTone: meta.defaultNextTone,
    },
  };
}

export function operationalRowsToCsv(
  columns: string[],
  rows: OperationalRow[],
): string {
  const dataCols = columns.slice(0, -1); // exclude trailing 'Action' column
  const escape = (val: string) => {
    if (val.includes(',') || val.includes('"') || val.includes('\n')) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };
  const header = dataCols.map(escape).join(',');
  const lines = rows.map((row) => [...row.cells, row.status].map(escape).join(','));
  return [header, ...lines].join('\n');
}
