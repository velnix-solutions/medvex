export type MedvexRole =
  | 'Doctor'
  | 'System Administrator'
  | 'Nurse'
  | 'Receptionist'
  | 'Hospital Administrator'
  | 'Pharmacist'
  | 'Lab Technician'
  | 'Patient';

export type DashboardModuleId =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'doctor-portal'
  | 'clinical-records'
  | 'lab-imaging'
  | 'e-prescriptions'
  | 'inpatient'
  | 'outpatient'
  | 'billing'
  | 'pharmacy'
  | 'reports'
  | 'ai-assistant'
  | 'integrations'
  | 'user-management'
  | 'settings';

export type QuickActionType =
  | 'Add Clinical Record'
  | 'Book Appointment'
  | 'Register Patient'
  | 'View Reports'
  | 'Manage Users'
  | 'Review Prescriptions'
  | 'Upload Lab Report';

export interface RoleConfiguration {
  userName: string;
  initials: string;
  primaryAction: QuickActionType;
  actions: { label: QuickActionType; icon: string }[];
}

export type AppointmentStatus =
  | 'Scheduled'
  | 'Confirmed'
  | 'Checked In'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'No-Show'
  | 'Waiting';

export interface DashboardAppointment {
  id: string;
  patient: string;
  pid?: string;
  doctor: string;
  date?: string;
  time: string;
  type?: string;
  phone?: string;
  notes?: string;
  status: AppointmentStatus;
  department: string;
}

export interface DashboardPatient {
  id: string;
  name: string;
  initials: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  phone: string;
  email: string;
  registered: string;
  regDate: string;
  lastVisit: string;
  doctor: string;
  department: string;
  status: 'Inpatient' | 'Outpatient' | 'Observation';
  recordStatus: 'Active' | 'Inactive';
  dob?: string;
  bloodGroup?: string;
  address?: string;
  emergencyContact?: string;
  wardLocation?: string;
  insurer?: string;
}

export interface ModuleViewSpec {
  id: DashboardModuleId;
  title: string;
  subtitle: string;
  metrics: { label: string; value: string }[];
  columns: string[];
  rows: { cells: string[]; badge?: string; tone?: 'success' | 'primary' | 'warning' | 'neutral' }[];
  primaryButton: string;
}

export const SIDEBAR_MODULES: { id: DashboardModuleId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'patients', label: 'Patients' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'doctor-portal', label: 'Doctor Workspace' },
  { id: 'clinical-records', label: 'Clinical Records' },
  { id: 'lab-imaging', label: 'Lab & Imaging' },
  { id: 'e-prescriptions', label: 'E-Prescriptions' },
  { id: 'inpatient', label: 'Inpatient Management' },
  { id: 'outpatient', label: 'Outpatient Management' },
  { id: 'billing', label: 'Billing & Insurance' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'reports', label: 'Reports & Analytics' },
  { id: 'ai-assistant', label: 'AI Assistant' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'user-management', label: 'User Management' },
  { id: 'settings', label: 'Settings' },
];

export const ROLE_CONFIG: Record<MedvexRole, RoleConfiguration> = {
  Doctor: {
    userName: 'Dr. Elena Vance',
    initials: 'EV',
    primaryAction: 'Add Clinical Record',
    actions: [
      { label: 'Add Clinical Record', icon: 'note_add' },
      { label: 'Book Appointment', icon: 'event_available' },
      { label: 'View Reports', icon: 'assessment' },
    ],
  },
  'System Administrator': {
    userName: 'Alex Rivera',
    initials: 'AR',
    primaryAction: 'Manage Users',
    actions: [
      { label: 'Register Patient', icon: 'person_add' },
      { label: 'Book Appointment', icon: 'event_available' },
      { label: 'Add Clinical Record', icon: 'note_add' },
      { label: 'View Reports', icon: 'assessment' },
    ],
  },
  Nurse: {
    userName: 'Jordan Taylor, RN',
    initials: 'JT',
    primaryAction: 'Add Clinical Record',
    actions: [
      { label: 'Add Clinical Record', icon: 'note_add' },
      { label: 'Book Appointment', icon: 'event_available' },
    ],
  },
  Receptionist: {
    userName: 'Maya Patel',
    initials: 'MP',
    primaryAction: 'Register Patient',
    actions: [
      { label: 'Register Patient', icon: 'person_add' },
      { label: 'Book Appointment', icon: 'event_available' },
    ],
  },
  'Hospital Administrator': {
    userName: 'Marcus Sterling',
    initials: 'MS',
    primaryAction: 'View Reports',
    actions: [
      { label: 'View Reports', icon: 'assessment' },
      { label: 'Register Patient', icon: 'person_add' },
    ],
  },
  Pharmacist: {
    userName: 'Dr. Samuel Cho',
    initials: 'SC',
    primaryAction: 'Review Prescriptions',
    actions: [
      { label: 'Review Prescriptions', icon: 'prescriptions' },
      { label: 'View Reports', icon: 'assessment' },
    ],
  },
  'Lab Technician': {
    userName: 'Nadia Kowalski',
    initials: 'NK',
    primaryAction: 'Upload Lab Report',
    actions: [
      { label: 'Upload Lab Report', icon: 'biotech' },
      { label: 'View Reports', icon: 'assessment' },
    ],
  },
  Patient: {
    userName: 'Hannah Abbott',
    initials: 'HA',
    primaryAction: 'Book Appointment',
    actions: [
      { label: 'Book Appointment', icon: 'event_available' },
      { label: 'View Reports', icon: 'assessment' },
    ],
  },
};

export const KPI_BY_RANGE = {
  today: {
    patients: '14,820',
    patientsDelta: '+4.2%',
    appointments: '186',
    appointmentsDelta: '+8.1%',
    doctors: '42',
    admissions: '318',
    admissionsCap: '84% cap.',
  },
  '7d': {
    patients: '15,042',
    patientsDelta: '+5.4%',
    appointments: '1,248',
    appointmentsDelta: '+6.3%',
    doctors: '54',
    admissions: '334',
    admissionsCap: '88% cap.',
  },
  '30d': {
    patients: '15,890',
    patientsDelta: '+9.8%',
    appointments: '5,120',
    appointmentsDelta: '+11.2%',
    doctors: '58',
    admissions: '341',
    admissionsCap: '90% cap.',
  },
} as const;

export const INITIAL_APPOINTMENTS: DashboardAppointment[] = [
  {
    id: 'APT-1042',
    patient: 'Marcus Chen',
    pid: '#MV-4818',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    time: '09:30 AM',
    type: 'Follow-up',
    phone: '+1 (555) 748-1190',
    status: 'Completed',
    department: 'Cardiology',
  },
  {
    id: 'APT-1043',
    patient: 'Amara Okafor',
    pid: '#MV-4817',
    doctor: 'Dr. Julian Brooks',
    date: '2026-12-03',
    time: '10:30 AM',
    type: 'Routine Check-up',
    phone: '+1 (555) 839-2271',
    status: 'In Progress',
    department: 'General Medicine',
  },
  {
    id: 'APT-1044',
    patient: 'Sophia Martinez',
    pid: '#MV-4816',
    doctor: 'Dr. Priya Nair',
    date: '2026-12-03',
    time: '11:15 AM',
    type: 'New Consultation',
    phone: '+1 (555) 901-3345',
    status: 'Checked In',
    department: 'Pediatrics',
  },
  {
    id: 'APT-1045',
    patient: 'David Lindqvist',
    pid: '#MV-4815',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-03',
    time: '01:45 PM',
    type: 'Specialist Consultation',
    phone: '+1 (555) 422-7781',
    status: 'Confirmed',
    department: 'Cardiology',
  },
  {
    id: 'APT-1046',
    patient: 'Hannah Abbott',
    pid: '#MV-4821',
    doctor: 'Dr. Elena Vance',
    date: '2026-12-10',
    time: '10:00 AM',
    type: 'Follow-up',
    phone: '+1 (555) 204-8812',
    status: 'Scheduled',
    department: 'Cardiology',
  },
];

export const INITIAL_PATIENTS: DashboardPatient[] = [
  {
    id: '#MV-4821',
    name: 'Hannah Abbott',
    initials: 'HA',
    age: 34,
    gender: 'Female',
    phone: '+1 (555) 204-8812',
    email: 'h.abbott@demo.medvex',
    registered: 'Dec 03, 2026',
    regDate: '2026-12-03',
    lastVisit: '2026-12-03',
    doctor: 'Dr. Elena Vance',
    department: 'Cardiology',
    status: 'Inpatient',
    recordStatus: 'Active',
    dob: 'Apr 18, 1992',
    bloodGroup: 'O+',
    address: '742 Evergreen Terrace, Suite 4B, Boston, MA',
    emergencyContact: 'Arthur Abbott (Spouse) · +1 (555) 204-8899',
    wardLocation: 'ICU Step-Down · Bed 4B',
    insurer: 'BlueCross Clinical PPO · Policy #BC-88412',
  },
  {
    id: '#MV-4820',
    name: 'Lucas Bennett',
    initials: 'LB',
    age: 51,
    gender: 'Male',
    phone: '+1 (555) 391-4420',
    email: 'l.bennett@demo.medvex',
    registered: 'Dec 03, 2026',
    regDate: '2026-12-03',
    lastVisit: '2026-12-03',
    doctor: 'Dr. Julian Brooks',
    department: 'General Medicine',
    status: 'Outpatient',
    recordStatus: 'Active',
  },
  {
    id: '#MV-4819',
    name: 'Nadia Al-Mansoor',
    initials: 'NA',
    age: 29,
    gender: 'Female',
    phone: '+1 (555) 612-9034',
    email: 'n.mansoor@demo.medvex',
    registered: 'Dec 02, 2026',
    regDate: '2026-12-02',
    lastVisit: '2026-12-02',
    doctor: 'Dr. Priya Nair',
    department: 'Neurology',
    status: 'Observation',
    recordStatus: 'Active',
  },
  {
    id: '#MV-4818',
    name: 'Marcus Chen',
    initials: 'MC',
    age: 62,
    gender: 'Male',
    phone: '+1 (555) 748-1190',
    email: 'm.chen@demo.medvex',
    registered: 'Nov 28, 2026',
    regDate: '2026-11-28',
    lastVisit: '2026-12-01',
    doctor: 'Dr. Elena Vance',
    department: 'Cardiology',
    status: 'Outpatient',
    recordStatus: 'Active',
  },
  {
    id: '#MV-4817',
    name: 'Amara Okafor',
    initials: 'AO',
    age: 44,
    gender: 'Female',
    phone: '+1 (555) 839-2271',
    email: 'a.okafor@demo.medvex',
    registered: 'Nov 15, 2026',
    regDate: '2026-11-15',
    lastVisit: '2026-11-29',
    doctor: 'Dr. Julian Brooks',
    department: 'General Medicine',
    status: 'Outpatient',
    recordStatus: 'Active',
  },
  {
    id: '#MV-4816',
    name: 'Sophia Martinez',
    initials: 'SM',
    age: 12,
    gender: 'Female',
    phone: '+1 (555) 901-3345',
    email: 's.martinez@demo.medvex',
    registered: 'Oct 12, 2026',
    regDate: '2026-10-12',
    lastVisit: '2026-11-24',
    doctor: 'Dr. Priya Nair',
    department: 'Pediatrics',
    status: 'Outpatient',
    recordStatus: 'Active',
  },
  {
    id: '#MV-4815',
    name: 'David Lindqvist',
    initials: 'DL',
    age: 71,
    gender: 'Male',
    phone: '+1 (555) 422-7781',
    email: 'd.lindqvist@demo.medvex',
    registered: 'Aug 04, 2026',
    regDate: '2026-08-04',
    lastVisit: '2026-10-18',
    doctor: 'Dr. Elena Vance',
    department: 'Cardiology',
    status: 'Outpatient',
    recordStatus: 'Inactive',
  },
  {
    id: '#MV-4814',
    name: 'Claire Beaumont',
    initials: 'CB',
    age: 38,
    gender: 'Female',
    phone: '+1 (555) 519-6632',
    email: 'c.beaumont@demo.medvex',
    registered: 'Jun 22, 2026',
    regDate: '2026-06-22',
    lastVisit: '2026-09-10',
    doctor: 'Dr. Julian Brooks',
    department: 'General Medicine',
    status: 'Outpatient',
    recordStatus: 'Inactive',
  },
];

export const MODULE_VIEW_SPECS: Record<
  Exclude<
    DashboardModuleId,
    | 'dashboard'
    | 'patients'
    | 'appointments'
    | 'doctor-portal'
    | 'clinical-records'
    | 'ai-assistant'
  >,
  ModuleViewSpec
> = {
  'lab-imaging': {
    id: 'lab-imaging',
    title: 'Lab & Imaging',
    subtitle: 'Diagnostic requisitions, specimen tracking, and verified reports.',
    metrics: [
      { label: 'Pending Labs', value: '24 orders' },
      { label: 'Avg Turnaround', value: '3h 42m' },
      { label: 'STAT Priority', value: '3 active' },
    ],
    columns: ['Order ID', 'Patient', 'Test Panel', 'Ordered By', 'Status'],
    rows: [
      {
        cells: ['#LAB-904', 'Hannah Abbott (#MV-4821)', 'Troponin I STAT', 'Dr. Elena Vance'],
        badge: 'Critical Flag',
        tone: 'warning',
      },
      {
        cells: ['#IMG-412', 'Amara Okafor (#MV-4815)', 'Transthoracic Echo', 'Dr. Julian Brooks'],
        badge: 'Completed',
        tone: 'success',
      },
      {
        cells: ['#LAB-910', 'Sophia Martinez (#MV-4818)', 'HbA1c + Lipid Panel', 'Dr. Priya Nair'],
        badge: 'Processing',
        tone: 'primary',
      },
    ],
    primaryButton: 'Upload Lab Report',
  },
  'e-prescriptions': {
    id: 'e-prescriptions',
    title: 'E-Prescriptions',
    subtitle: 'Electronic medication orders with allergy and interaction checks.',
    metrics: [
      { label: 'Pending Rx', value: '19 orders' },
      { label: 'Interaction Checks', value: '100% pass' },
      { label: 'Dispensed Today', value: '128' },
    ],
    columns: ['Rx ID', 'Patient', 'Medication & Dosage', 'Prescriber', 'Status'],
    rows: [
      {
        cells: ['#RX-7721', 'Marcus Chen', 'Lisinopril 10mg PO Daily', 'Dr. Elena Vance'],
        badge: 'Dispensed',
        tone: 'success',
      },
      {
        cells: ['#RX-7724', 'Hannah Abbott', 'Metoprolol Tartrate 25mg', 'Dr. Elena Vance'],
        badge: 'Pharmacy Queue',
        tone: 'primary',
      },
      {
        cells: ['#RX-7729', 'Lucas Bennett', 'Amoxicillin 500mg TID', 'Dr. Julian Brooks'],
        badge: 'Verification',
        tone: 'warning',
      },
    ],
    primaryButton: 'Review Prescriptions',
  },
  inpatient: {
    id: 'inpatient',
    title: 'Inpatient Management',
    subtitle: 'Ward occupancy, bed turnover, and structured inpatient admissions.',
    metrics: [
      { label: 'Occupied Beds', value: '318 / 380' },
      { label: 'Available Beds', value: '62 open' },
      { label: 'Discharges Today', value: '14 planned' },
    ],
    columns: ['Ward / Bed', 'Patient', 'Admitting Physician', 'Length of Stay', 'Status'],
    rows: [
      {
        cells: ['ICU Bed 4B', 'Hannah Abbott (#MV-4821)', 'Dr. Elena Vance', '2 days'],
        badge: 'Monitored',
        tone: 'warning',
      },
      {
        cells: ['Cardiology 2A', 'Arthur Pendelton (#MV-4790)', 'Dr. Elena Vance', '4 days'],
        badge: 'Stable',
        tone: 'success',
      },
      {
        cells: ['General Med 3C', 'Nadia Al-Mansoor (#MV-4819)', 'Dr. Priya Nair', '1 day'],
        badge: 'Observation',
        tone: 'primary',
      },
    ],
    primaryButton: 'Register Patient',
  },
  outpatient: {
    id: 'outpatient',
    title: 'Outpatient Management',
    subtitle: 'Coordinated clinic visits, intake triage, and follow-up slots.',
    metrics: [
      { label: 'Today Visits', value: '186 total' },
      { label: 'Avg Wait Time', value: '11 mins' },
      { label: 'Check-In Rate', value: '94.6%' },
    ],
    columns: ['Clinic Wing', 'Clinician', 'Scheduled', 'Avg Wait', 'Status'],
    rows: [
      {
        cells: ['North Pavilion — Cardiology', 'Dr. Elena Vance', '24 visits', '9 mins'],
        badge: 'On Schedule',
        tone: 'success',
      },
      {
        cells: ['East Wing — Internal Med', 'Dr. Julian Brooks', '28 visits', '14 mins'],
        badge: 'Active Flow',
        tone: 'primary',
      },
      {
        cells: ['Endocrinology Suite', 'Dr. Priya Nair', '19 visits', '18 mins'],
        badge: 'High Volume',
        tone: 'warning',
      },
    ],
    primaryButton: 'Book Appointment',
  },
  billing: {
    id: 'billing',
    title: 'Billing & Insurance',
    subtitle: 'Itemized clinical invoicing, claim submissions, and settlement logs.',
    metrics: [
      { label: 'Cleared Claims', value: '96.1%' },
      { label: 'Open Invoices', value: '38 pending' },
      { label: 'Today Collections', value: '$48,920' },
    ],
    columns: ['Invoice ID', 'Patient', 'Coverage Provider', 'Amount', 'Status'],
    rows: [
      {
        cells: ['#INV-2041', 'Marcus Chen', 'BlueCross Regional', '$420.00'],
        badge: 'Settled',
        tone: 'success',
      },
      {
        cells: ['#INV-2044', 'Hannah Abbott', 'Aetna Health Plan', '$3,840.00'],
        badge: 'Claim Submitted',
        tone: 'primary',
      },
      {
        cells: ['#INV-2049', 'Lucas Bennett', 'Self-Pay / Outpatient', '$185.00'],
        badge: 'Pending Payment',
        tone: 'warning',
      },
    ],
    primaryButton: 'View Reports',
  },
  pharmacy: {
    id: 'pharmacy',
    title: 'Pharmacy',
    subtitle: 'Medication dispensing queues, formulary inventory, and safety checks.',
    metrics: [
      { label: 'Dispense Queue', value: '19 active' },
      { label: 'Low-Stock Alerts', value: '4 items' },
      { label: 'Avg Fulfillment', value: '14 mins' },
    ],
    columns: ['Order Ref', 'Medication', 'Target Unit', 'Pharmacist', 'Status'],
    rows: [
      {
        cells: ['#PHM-312', 'Metoprolol Tartrate 25mg', 'ICU Bed 4B', 'Dr. Samuel Cho'],
        badge: 'Ready for Pickup',
        tone: 'success',
      },
      {
        cells: ['#PHM-315', 'Insulin Glargine Pen', 'Outpatient Counter', 'Dr. Samuel Cho'],
        badge: 'Verifying Dose',
        tone: 'primary',
      },
      {
        cells: ['#PHM-318', 'Epinephrine Auto-Injector', 'Central ER Cart', 'Inventory Team'],
        badge: 'Reorder Threshold',
        tone: 'warning',
      },
    ],
    primaryButton: 'Review Prescriptions',
  },
  reports: {
    id: 'reports',
    title: 'Reports & Analytics',
    subtitle: 'Departmental throughput, clinical audit summaries, and exportable KPIs.',
    metrics: [
      { label: 'Monthly Visits', value: '5,120' },
      { label: 'Bed Occupancy', value: '84.0%' },
      { label: 'Lab SLA Met', value: '95.8%' },
    ],
    columns: ['Report Name', 'Scope', 'Last Generated', 'Format', 'Status'],
    rows: [
      {
        cells: ['Daily Inpatient Bed Utilization', 'All Hospital Wings', 'Dec 03, 2026', 'CSV / PDF'],
        badge: 'Ready',
        tone: 'success',
      },
      {
        cells: ['Outpatient Appointment Throughput', 'Last 30 Days', 'Dec 03, 2026', 'PDF'],
        badge: 'Ready',
        tone: 'primary',
      },
      {
        cells: ['Clinician SOAP Sign-Off Audit', 'Q4 Compliance', 'Dec 02, 2026', 'CSV'],
        badge: 'Archived',
        tone: 'neutral',
      },
    ],
    primaryButton: 'View Reports',
  },
  integrations: {
    id: 'integrations',
    title: 'Integrations',
    subtitle: 'Connected HL7 FHIR, diagnostic lab analyzers, and pharmacy feeds.',
    metrics: [
      { label: 'Active Connectors', value: '6 online' },
      { label: 'Sync Errors (24h)', value: '0 errors' },
      { label: 'Last FHIR Sync', value: '08:00 AM' },
    ],
    columns: ['Connector', 'Protocol', 'Endpoint Scope', 'Last Sync', 'Status'],
    rows: [
      {
        cells: ['Central Diagnostic Lab', 'HL7 v2 / FHIR R4', 'Results & Specimen Status', '08:00 AM'],
        badge: 'Connected',
        tone: 'success',
      },
      {
        cells: ['Regional Pharmacy Network', 'NCPDP SCRIPT', 'E-Prescriptions & Refills', '07:55 AM'],
        badge: 'Connected',
        tone: 'success',
      },
      {
        cells: ['Clearinghouse Billing Gateway', 'X12 837/835', 'Claims & Eligibility', '07:40 AM'],
        badge: 'Healthy',
        tone: 'primary',
      },
    ],
    primaryButton: 'View Reports',
  },
  'user-management': {
    id: 'user-management',
    title: 'User Management',
    subtitle: 'Least-privilege role assignments, onboarding approvals, and audit trails.',
    metrics: [
      { label: 'Active Staff', value: '142 users' },
      { label: 'Pending Approvals', value: '2 requests' },
      { label: 'MFA Enforced', value: '100%' },
    ],
    columns: ['User', 'Role', 'Department', 'Last Active', 'Status'],
    rows: [
      {
        cells: ['Dr. Elena Vance', 'Doctor', 'Cardiology', 'Active now'],
        badge: 'Verified',
        tone: 'success',
      },
      {
        cells: ['Jordan Taylor, RN', 'Nurse', 'ICU / Telemetry', '12 mins ago'],
        badge: 'Verified',
        tone: 'success',
      },
      {
        cells: ['Dr. Liam Mercer', 'Doctor (Pending)', 'Orthopedics', 'Invited today'],
        badge: 'Awaiting Approval',
        tone: 'warning',
      },
    ],
    primaryButton: 'Manage Users',
  },
  settings: {
    id: 'settings',
    title: 'Settings',
    subtitle: 'Organization profile, clinical governance rules, and notification defaults.',
    metrics: [
      { label: 'Facility Code', value: 'MEDVEX-01' },
      { label: 'Audit Retention', value: '7 years' },
      { label: 'AI Review Gate', value: 'Enforced' },
    ],
    columns: ['Policy Setting', 'Current Configuration', 'Scope', 'Updated', 'Status'],
    rows: [
      {
        cells: ['Clinician AI Sign-Off Gate', 'Mandatory manual approval', 'All SOAP & Summaries', 'Nov 28, 2026'],
        badge: 'Enforced',
        tone: 'success',
      },
      {
        cells: ['Session Inactivity Timeout', '15 minutes', 'Clinical Terminals', 'Nov 14, 2026'],
        badge: 'Active',
        tone: 'primary',
      },
      {
        cells: ['Critical Lab Alert Routing', 'Immediate Push + Page', 'ICU & Cardiology', 'Dec 01, 2026'],
        badge: 'Active',
        tone: 'primary',
      },
    ],
    primaryButton: 'View Reports',
  },
};
