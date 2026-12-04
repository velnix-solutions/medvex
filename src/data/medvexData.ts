export type ShowcaseKey =
  | 'dashboard'
  | 'patients'
  | 'doctor'
  | 'calendar'
  | 'records'
  | 'ai';

export interface ProblemItem {
  id: string;
  title: string;
  description: string;
  severity: 'error' | 'warning';
  icon:
    | 'link_off'
    | 'folder_off'
    | 'event_busy'
    | 'hourglass_bottom'
    | 'visibility_off'
    | 'clinical_notes';
}

export interface ArchitectureNode {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
  targetShowcase: ShowcaseKey;
  connectedRoles: string;
}

export interface FeatureModule {
  id: string;
  title: string;
  description: string;
  icon:
    | 'group'
    | 'calendar_month'
    | 'folder_shared'
    | 'stethoscope'
    | 'edit_note'
    | 'prescriptions'
    | 'biotech'
    | 'bed'
    | 'medical_services'
    | 'receipt_long'
    | 'local_pharmacy'
    | 'analytics'
    | 'auto_awesome'
    | 'manage_accounts';
  targetShowcase: ShowcaseKey;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
}

export interface OnboardingStep {
  step: string;
  title: string;
  description: string;
}

export interface ShowcaseMetric {
  label: string;
  value: string;
}

export interface ShowcasePreviewRow {
  primary: string;
  secondary: string;
  status: string;
  tone: 'success' | 'primary' | 'warning';
}

export interface ShowcaseTabData {
  key: ShowcaseKey;
  tabLabel: string;
  title: string;
  description: string;
  metrics: [ShowcaseMetric, ShowcaseMetric, ShowcaseMetric];
  previewHeader: string;
  rows: ShowcasePreviewRow[];
  calloutTitle?: string;
  calloutBody?: string;
}

export interface TestimonialItem {
  id: string;
  initials: string;
  name: string;
  role: string;
  organization: string;
  quote: string;
}

export interface PricingTier {
  id: string;
  name: string;
  subtitle: string;
  priceLabel: string;
  priceNote: string;
  featured: boolean;
  ctaLabel: string;
  ctaMode: 'demo' | 'sales';
  features: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface InfoModalContent {
  key: string;
  title: string;
  summary: string;
  points: string[];
}

export const PROBLEM_ITEMS: ProblemItem[] = [
  {
    id: 'disconnected',
    title: 'Disconnected Healthcare Systems',
    description:
      'Separate tools for scheduling, labs, and billing force staff to re-enter the same data across portals.',
    severity: 'error',
    icon: 'link_off',
  },
  {
    id: 'manual-records',
    title: 'Manual Patient Record Management',
    description:
      'Paper charts and scattered PDFs slow down intake and make historical encounters difficult to locate.',
    severity: 'error',
    icon: 'folder_off',
  },
  {
    id: 'scheduling',
    title: 'Appointment Scheduling Difficulties',
    description:
      'Double bookings, missed follow-ups, and unclear clinician availability create waiting room bottlenecks.',
    severity: 'error',
    icon: 'event_busy',
  },
  {
    id: 'admin-processes',
    title: 'Time-Consuming Admin Processes',
    description:
      'Clinicians and coordinators spend excessive time on repetitive documentation and manual billing checks.',
    severity: 'warning',
    icon: 'hourglass_bottom',
  },
  {
    id: 'visibility',
    title: 'Limited Operational Visibility',
    description:
      'Administrators lack real-time insight into bed occupancy, lab turnaround, and departmental workload.',
    severity: 'warning',
    icon: 'visibility_off',
  },
  {
    id: 'fragmented-clinical',
    title: 'Fragmented Clinical Information',
    description:
      'Lab results, prescriptions, and SOAP notes sit in silos instead of one unified patient timeline.',
    severity: 'warning',
    icon: 'clinical_notes',
  },
];

export const SOLUTION_CHECKLIST: string[] = [
  'Centralized patient management',
  'Digital clinical records & SOAP notes',
  'Appointment & queue management',
  'Hospital inpatient & outpatient administration',
  'Billing, invoicing, and insurance tracking',
  'AI-assisted workflows with clinician review',
  'Integrated laboratory & pharmacy operations',
];

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: 'intake',
    title: 'Intake & Triage',
    subtitle: 'Registration & queue',
    detail:
      'Captures patient demographics, insurance eligibility, and triage priority once at arrival—propagating directly to clinician queues.',
    targetShowcase: 'patients',
    connectedRoles: 'Front Desk · Triage Nurse',
  },
  {
    id: 'doctor-portal',
    title: 'Doctor Portal',
    subtitle: 'SOAP & orders',
    detail:
      'Consolidates vitals, encounter timelines, AI-drafted SOAP notes, and diagnostic orders inside one focused consultation screen.',
    targetShowcase: 'doctor',
    connectedRoles: 'Attending Physician · Specialist',
  },
  {
    id: 'lab-imaging',
    title: 'Lab & Imaging',
    subtitle: 'Requests & reports',
    detail:
      'Routes specimen tracking and radiology requisitions directly from clinician orders and flags critical results in the patient chart.',
    targetShowcase: 'records',
    connectedRoles: 'Lab Technician · Radiologist',
  },
  {
    id: 'e-prescriptions',
    title: 'E-Prescriptions',
    subtitle: 'Pharmacy handoff',
    detail:
      'Transmits signed medication orders with allergy and interaction checks straight to the inpatient or outpatient pharmacy queue.',
    targetShowcase: 'doctor',
    connectedRoles: 'Clinician · Pharmacist',
  },
  {
    id: 'inpatient-beds',
    title: 'Inpatient Beds',
    subtitle: 'Ward & discharge',
    detail:
      'Tracks ward occupancy, bed turnover status, inter-unit transfers, and structured discharge summaries across hospital wings.',
    targetShowcase: 'dashboard',
    connectedRoles: 'Charge Nurse · Bed Coordinator',
  },
  {
    id: 'billing-reports',
    title: 'Billing & Reports',
    subtitle: 'Invoices & KPIs',
    detail:
      'Generates itemized invoices from completed visits, tracks insurance claims, and aggregates departmental throughput metrics.',
    targetShowcase: 'calendar',
    connectedRoles: 'Billing Coordinator · Hospital Admin',
  },
];

export const FEATURE_MODULES: FeatureModule[] = [
  {
    id: 'patient-mgmt',
    title: 'Patient Management',
    description: 'Centralized patient profiles, demographics, and visit history.',
    icon: 'group',
    targetShowcase: 'patients',
  },
  {
    id: 'appointment-mgmt',
    title: 'Appointment Management',
    description: 'Calendar scheduling, queue tracking, and status updates.',
    icon: 'calendar_month',
    targetShowcase: 'calendar',
  },
  {
    id: 'ehr',
    title: 'Electronic Health Records',
    description: 'Structured longitudinal records accessible by authorized staff.',
    icon: 'folder_shared',
    targetShowcase: 'records',
  },
  {
    id: 'doctor-workspace',
    title: 'Doctor Workspace',
    description: 'Unified daily consultation queue and patient chart view.',
    icon: 'stethoscope',
    targetShowcase: 'doctor',
  },
  {
    id: 'clinical-docs',
    title: 'Clinical Documentation',
    description: 'Structured SOAP notes with clinician sign-off workflows.',
    icon: 'edit_note',
    targetShowcase: 'records',
  },
  {
    id: 'e-prescriptions',
    title: 'E-Prescriptions',
    description: 'Electronic medication orders with allergy and interaction checks.',
    icon: 'prescriptions',
    targetShowcase: 'doctor',
  },
  {
    id: 'lab-imaging',
    title: 'Laboratory & Imaging',
    description: 'Diagnostic order tracking, sample status, and result review.',
    icon: 'biotech',
    targetShowcase: 'records',
  },
  {
    id: 'inpatient-mgmt',
    title: 'Inpatient Management',
    description: 'Ward and bed occupancy tracking, transfers, and discharge.',
    icon: 'bed',
    targetShowcase: 'dashboard',
  },
  {
    id: 'outpatient-mgmt',
    title: 'Outpatient Management',
    description: 'Coordinated clinic visits, triage, and follow-up scheduling.',
    icon: 'medical_services',
    targetShowcase: 'calendar',
  },
  {
    id: 'billing-insurance',
    title: 'Billing & Insurance',
    description: 'Itemized invoicing, payment logging, and insurance claims.',
    icon: 'receipt_long',
    targetShowcase: 'dashboard',
  },
  {
    id: 'pharmacy-mgmt',
    title: 'Pharmacy Management',
    description: 'Prescription dispensing queues and medication stock alerts.',
    icon: 'local_pharmacy',
    targetShowcase: 'doctor',
  },
  {
    id: 'reports-analytics',
    title: 'Reports & Analytics',
    description: 'Aggregated operational KPIs and exportable department reports.',
    icon: 'analytics',
    targetShowcase: 'dashboard',
  },
  {
    id: 'ai-assistant',
    title: 'AI Healthcare Assistant',
    description: 'Drafting and record summarization under clinician approval.',
    icon: 'auto_awesome',
    targetShowcase: 'ai',
  },
  {
    id: 'user-role-mgmt',
    title: 'User & Role Management',
    description: 'Granular least-privilege permissions and immutable audit logs.',
    icon: 'manage_accounts',
    targetShowcase: 'patients',
  },
];

export const BENEFIT_ITEMS: BenefitItem[] = [
  {
    id: 'admin-work',
    title: 'Reduce Repetitive Admin Work',
    description:
      'Shared patient context carries across registration, consultation, lab orders, and billing.',
  },
  {
    id: 'accessibility',
    title: 'Improve Information Accessibility',
    description:
      'Authorized staff locate patient histories and diagnostic updates from a single interface.',
  },
  {
    id: 'coordination',
    title: 'Simplify Appointment Coordination',
    description:
      'Clear daily schedules help front-desk and clinical teams stay aligned on patient flow.',
  },
  {
    id: 'centralize',
    title: 'Centralize Operational Information',
    description:
      'Keep clinical documentation, pharmacy queues, and financial records under one roof.',
  },
  {
    id: 'visibility',
    title: 'Improve Workflow Visibility',
    description:
      'Track pending lab results, bed availability, and open invoices at a glance.',
  },
  {
    id: 'decisions',
    title: 'Support Informed Decisions',
    description:
      'Structured reporting helps leadership review departmental activity with confidence.',
  },
];

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    step: 'STEP 01',
    title: 'Discover',
    description: "Understand the organization's healthcare workflows and requirements.",
  },
  {
    step: 'STEP 02',
    title: 'Configure',
    description: 'Set up modules, users, permissions, and workflows.',
  },
  {
    step: 'STEP 03',
    title: 'Implement',
    description: 'Deploy the platform and integrate supported systems.',
  },
  {
    step: 'STEP 04',
    title: 'Optimize',
    description: 'Monitor operations and improve workflows over time.',
  },
];

export const SHOWCASE_TABS: ShowcaseTabData[] = [
  {
    key: 'dashboard',
    tabLabel: 'Hospital Dashboard',
    title: 'Hospital Dashboard',
    description:
      'Centralized operational overview showing patient intake, daily appointments, active clinicians, and bed capacity in one view.',
    metrics: [
      { label: 'Active Admissions', value: '210 / 250 beds' },
      { label: "Today's Visits", value: '142 scheduled' },
      { label: 'Lab Turnaround', value: '3h 42m avg' },
    ],
    previewHeader: 'Department Throughput & Ward Capacity',
    rows: [
      {
        primary: 'Cardiology & Telemetry Wing',
        secondary: '42 / 46 beds occupied · 4 discharges pending',
        status: '91% Capacity',
        tone: 'primary',
      },
      {
        primary: 'Outpatient Clinic — North Pavilion',
        secondary: '18 clinicians active · Avg wait 11 mins',
        status: 'On Schedule',
        tone: 'success',
      },
      {
        primary: 'Central Diagnostics Laboratory',
        secondary: '29 panels in processing · 3 priority STAT',
        status: 'Active Queue',
        tone: 'warning',
      },
    ],
  },
  {
    key: 'patients',
    tabLabel: 'Patient Management',
    title: 'Patient Management',
    description:
      'Unified patient directory with demographics, allergy alerts, visit timelines, and one-click profile access.',
    metrics: [
      { label: 'Registered Patients', value: '14,820' },
      { label: 'Active Profiles', value: '12,410' },
      { label: 'New This Month', value: '318' },
    ],
    previewHeader: 'Recent Patient Registrations & Intake Status',
    rows: [
      {
        primary: 'MRN-40812 · Maya Lin (DOB 1984-06-12)',
        secondary: 'Allergies: Penicillin · Primary: Dr. Marcus Chen',
        status: 'Checked In',
        tone: 'success',
      },
      {
        primary: 'MRN-40819 · Robert Alvarez (DOB 1968-11-04)',
        secondary: 'Cardiology Follow-up · Insurance Verified',
        status: 'Vitals Logged',
        tone: 'primary',
      },
      {
        primary: 'MRN-40825 · Aisha Patel (DOB 1993-02-27)',
        secondary: 'Outpatient Lab Draw · Order #LAB-3104',
        status: 'Awaiting Sample',
        tone: 'warning',
      },
    ],
  },
  {
    key: 'doctor',
    tabLabel: 'Doctor Workspace',
    title: 'Doctor Workspace',
    description:
      'Streamlined clinician portal combining daily consultation queues, vitals, SOAP notes, and e-prescribing.',
    metrics: [
      { label: 'Daily Queue', value: '18 patients' },
      { label: 'Pending Sign-Offs', value: '3 notes' },
      { label: 'Avg Consult', value: '22 mins' },
    ],
    previewHeader: 'Clinician Consultation Queue — Dr. Elena Vance',
    rows: [
      {
        primary: '09:30 · Room 204 — James K. (Hypertension Review)',
        secondary: 'BP 134/84 mmHg · HR 72 bpm · Lipid panel attached',
        status: 'In Consult',
        tone: 'success',
      },
      {
        primary: '10:00 · Room 204 — Nadia S. (Post-op Follow-up)',
        secondary: 'E-Rx renewal ready · Discharge summary linked',
        status: '3 Waiting',
        tone: 'primary',
      },
      {
        primary: '10:30 · Telehealth — Samuel T. (Medication Check)',
        secondary: 'Allergy check clear · Draft SOAP ready for review',
        status: 'Scheduled',
        tone: 'warning',
      },
    ],
  },
  {
    key: 'calendar',
    tabLabel: 'Appointment Calendar',
    title: 'Appointment Calendar',
    description:
      'Multi-doctor scheduling grid with status tracking, conflict prevention, and department filters.',
    metrics: [
      { label: 'Completion Rate', value: '91.4%' },
      { label: 'Cancelled', value: '5.2%' },
      { label: 'Departments', value: '6 active' },
    ],
    previewHeader: 'Multi-Department Slot Allocation (Morning Block)',
    rows: [
      {
        primary: '09:00–12:00 · General Medicine (4 Clinicians)',
        secondary: '36 / 38 slots booked · 2 urgent walk-in buffers',
        status: '95% Booked',
        tone: 'primary',
      },
      {
        primary: '09:00–12:00 · Cardiology Diagnostics',
        secondary: '14 / 16 echo & ECG slots confirmed via SMS',
        status: 'Confirmed',
        tone: 'success',
      },
      {
        primary: '13:00–16:00 · Orthopedics Outpatient',
        secondary: '18 / 24 slots filled · 6 follow-ups pending confirmation',
        status: 'Open Slots',
        tone: 'warning',
      },
    ],
  },
  {
    key: 'records',
    tabLabel: 'Clinical Records',
    title: 'Clinical Records (SOAP)',
    description:
      'Structured Subjective, Objective, Assessment, and Plan documentation with full audit history.',
    metrics: [
      { label: 'Signed Notes', value: '94.2%' },
      { label: 'Drafts Pending', value: '14' },
      { label: 'Access Control', value: 'Clinician-only' },
    ],
    previewHeader: 'Encounter Documentation & Diagnostic Attachments',
    rows: [
      {
        primary: '#ENC-902 · SOAP Encounter Note — Cardiology',
        secondary: 'Subjective & Objective verified · Assessment drafted',
        status: 'Signed',
        tone: 'success',
      },
      {
        primary: '#LAB-884 · Comprehensive Metabolic Panel',
        secondary: 'Reviewed by Dr. Marcus Chen · Patient portal synced',
        status: 'Verified',
        tone: 'primary',
      },
      {
        primary: '#ENC-917 · Acute Respiratory Triage Note',
        secondary: 'Awaiting attending physician co-signature',
        status: 'Draft Review',
        tone: 'warning',
      },
    ],
  },
  {
    key: 'ai',
    tabLabel: 'AI Assistant',
    title: 'AI Healthcare Assistant',
    description:
      'Natural-language summarization and draft assistance with transparent sources and mandatory clinician approval.',
    metrics: [
      { label: 'Draft Mode', value: 'Review Required' },
      { label: 'Source Linking', value: 'Enabled' },
      { label: 'Auto-Prescribe', value: 'Disabled' },
    ],
    previewHeader: 'Clinician-Gated AI Drafts & Record Summaries',
    rows: [
      {
        primary: 'Encounter #ENC-902 · Longitudinal 6-Month Summary',
        secondary: 'Citations: 3 prior SOAP notes, 2 lab panels, 1 discharge note',
        status: 'Ready for Review',
        tone: 'primary',
      },
      {
        primary: 'Encounter #ENC-909 · Discharge Instruction Draft',
        secondary: 'Plain-language medication schedule prepared for patient packet',
        status: 'Clinician Approved',
        tone: 'success',
      },
      {
        primary: 'Ward Bed Turnover Brief · Morning Huddle',
        secondary: 'Aggregated 14 pending discharges across 3 inpatient units',
        status: 'Draft Only',
        tone: 'warning',
      },
    ],
    calloutTitle: 'Mandatory Human-in-the-Loop Governance',
    calloutBody:
      'Every AI-generated summary and SOAP draft cites source encounter IDs and remains locked in draft state until an authorized clinician reviews and signs off.',
  },
];

export const TESTIMONIAL_ITEMS: TestimonialItem[] = [
  {
    id: 't1',
    initials: 'PN',
    name: 'Dr. Priya Nair',
    role: 'Medical Director',
    organization: 'Crestview Regional Medical Center',
    quote:
      'Having unified patient charts alongside live consultation queues cut cross-portal lookups during morning rounds and standardized our SOAP sign-off flow across departments.',
  },
  {
    id: 't2',
    initials: 'DL',
    name: 'David Lindqvist',
    role: 'Operations Lead',
    organization: 'Northstar Multi-Specialty Clinic Group',
    quote:
      'Role-based permissions and shared intake records eliminated duplicate registration entry between our front desk, diagnostic coordinators, and billing team.',
  },
  {
    id: 't3',
    initials: 'SM',
    name: 'Sarah Morales, RN',
    role: 'Chief Nursing Officer',
    organization: 'Harborview Health System',
    quote:
      'Real-time inpatient bed visibility and immediate lab turnaround flags allow our charge nurses to coordinate ward transfers and discharges without chasing phone updates.',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    subtitle: 'For small clinics and outpatient practices.',
    priceLabel: '$490 / month',
    priceNote: 'Billed annually · Custom onboarding available',
    featured: false,
    ctaLabel: 'Get Started',
    ctaMode: 'demo',
    features: [
      'Core Patient, Appointment & SOAP modules',
      'Up to 25 staff user accounts',
      'Standard business-hours support',
      'Basic CSV/PDF report exports',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    subtitle: 'For multi-specialty clinics and regional hospitals.',
    priceLabel: '$1,290 / month',
    priceNote: 'Billed annually · Tailored per department',
    featured: true,
    ctaLabel: 'Book a Demo',
    ctaMode: 'demo',
    features: [
      'Full Clinical, Lab, Pharmacy & Billing modules',
      'Up to 200 staff user accounts',
      'Priority support & guided onboarding',
      'Supported EHR & lab integrations',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    subtitle: 'For hospital networks and health systems.',
    priceLabel: 'Custom Quote',
    priceNote: 'Volume & multi-facility licensing',
    featured: false,
    ctaLabel: 'Contact Sales',
    ctaMode: 'sales',
    features: [
      'All MEDVEX modules + AI Assistant governance',
      'Unlimited users & multi-facility roles',
      'Dedicated account team & 24/7 SLA',
      'Custom API & enterprise integrations',
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is-medvex',
    question: 'What is MEDVEX?',
    answer:
      'MEDVEX is an AI-powered Healthcare Information Management System designed to connect patient records, appointments, clinical documentation, diagnostics, pharmacy, billing, and analytics in one platform.',
  },
  {
    id: 'who-can-use',
    question: 'Who can use MEDVEX?',
    answer:
      'Hospitals, outpatient clinics, doctors, nurses, pharmacists, lab technicians, receptionists, and healthcare administrators.',
  },
  {
    id: 'which-modules',
    question: 'Which healthcare modules are available?',
    answer:
      'Patient Management, Appointments, Doctor Portal, Clinical Records (SOAP), Lab & Imaging, E-Prescriptions, Inpatient & Outpatient Management, Billing & Insurance, Pharmacy, Reports & Analytics, AI Assistant, User Management, and Settings.',
  },
  {
    id: 'multi-department',
    question: 'Can different hospital departments use the platform?',
    answer:
      'Yes. Departments share a unified patient record while viewing role-appropriate queues, orders, and operational metrics.',
  },
  {
    id: 'role-based-access',
    question: 'Does MEDVEX support role-based access?',
    answer:
      'Yes. Granular permissions enforce least-privilege access, ensuring clinical approvals and sensitive financial data remain restricted to authorized roles.',
  },
  {
    id: 'integrations',
    question: 'Can MEDVEX integrate with existing systems?',
    answer:
      'MEDVEX supports configurable integration connectors for supported EHR/EMR, laboratory, pharmacy, and payment systems.',
  },
  {
    id: 'ai-capabilities',
    question: 'Does MEDVEX include AI capabilities?',
    answer:
      'Yes. The AI Assistant supports record summarization, note drafting, and operational trend summaries. All AI-generated drafts require clinician review and approval.',
  },
  {
    id: 'request-demo',
    question: 'How can we request a product demonstration?',
    answer:
      'Click any "Book a Demo" button on this page to submit your organization details and schedule a walkthrough.',
  },
  {
    id: 'support-onboarding',
    question: 'What support and onboarding options are available?',
    answer:
      'Onboarding includes workflow discovery, role configuration, staff training, and ongoing technical support aligned with your plan.',
  },
];

export const INFO_MODAL_CONTENT: Record<string, InfoModalContent> = {
  privacy: {
    key: 'privacy',
    title: 'MEDVEX Privacy Policy Overview',
    summary:
      'MEDVEX enforces strict role-scoped access to patient records and administrative logs across every deployment.',
    points: [
      'Patient health information is partitioned per organization with encrypted storage and transport.',
      'Access events, chart views, and clinical sign-offs are recorded in immutable audit logs.',
      'AI Assistant summaries process strictly within authorized clinical session boundaries.',
    ],
  },
  terms: {
    key: 'terms',
    title: 'Terms of Service Summary',
    summary:
      'Commercial usage terms governing licensed healthcare organizations, user seats, and clinical review responsibilities.',
    points: [
      'Authorized clinicians retain full responsibility for reviewing and approving AI-drafted notes and orders.',
      'Service uptime commitments and SLA response tiers correspond to your active deployment plan.',
      'Organizations retain full ownership and export rights for all clinical and billing records.',
    ],
  },
  security: {
    key: 'security',
    title: 'Platform Security & Access Governance',
    summary:
      'Built on least-privilege role enforcement, session auditing, and separated clinical versus administrative scopes.',
    points: [
      'Granular RBAC presets for Physicians, Nurses, Pharmacists, Lab Technicians, Billing, and Admins.',
      'Mandatory clinician sign-off gates before e-prescriptions or AI-assisted drafts enter active records.',
      'Configurable data retention schedules and exportable compliance audit trails.',
    ],
  },
  careers: {
    key: 'careers',
    title: 'Careers at MEDVEX',
    summary:
      'Our engineering and clinical workflow teams partner directly with hospitals to simplify frontline care delivery.',
    points: [
      'Healthcare Systems Engineering — Full-stack TypeScript & HL7/FHIR integration pipelines.',
      'Clinical Product Design — Workflow research alongside physicians, nurses, and pharmacy leads.',
      'Reach out via Book a Demo or email contact@medvex-example.org with your portfolio.',
    ],
  },
  support: {
    key: 'support',
    title: 'Implementation & Technical Support',
    summary:
      'Structured onboarding and ongoing technical support tailored to outpatient clinics and multi-site hospitals.',
    points: [
      'Starter Plan: Standard business-hours email and portal support.',
      'Professional Plan: Priority ticket routing with guided departmental onboarding.',
      'Enterprise Plan: Dedicated account team with 24/7 clinical-operations SLA.',
    ],
  },
};
