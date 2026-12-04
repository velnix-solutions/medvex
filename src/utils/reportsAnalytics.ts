import type { MedvexRole } from '../data/dashboardData';

export type ReportingDateRange = '30d' | '7d' | 'q4' | 'ytd';

export type AnalyticsCategory =
  | 'overview'
  | 'patient'
  | 'appointment'
  | 'clinical'
  | 'inpatient'
  | 'financial'
  | 'pharmacy'
  | 'laboratory';

export type ExportFormat = 'PDF' | 'Excel' | 'CSV';

export interface RoleAnalyticsScope {
  label: string;
  bannerText: string;
  allowFinancial: boolean;
  allowOperationalView: boolean;
}

export interface ReportLibraryItem {
  id: string;
  name: string;
  description: string;
  category: Exclude<AnalyticsCategory, 'overview'>;
  department: string;
  updated: string;
  recordsAnalyzed: number;
  slaAttainment: string;
  financialOnly?: boolean;
}

export interface MonthlyTrendPoint {
  month: string;
  x: number;
  yAppt: number;
  yReg: number;
  appointments: number;
  registrations: number;
  tip: string;
}

export interface DepartmentActivityItem {
  department: string;
  encounters: number;
  pct: number;
  barColorClass: string;
}

export interface DateRangeAnalyticsData {
  periodPill: string;
  rangeLabel: string;
  kpis: {
    totalPatients: string;
    patientsDelta: string;
    patientsSub: string;
    totalAppointments: string;
    apptsDelta: string;
    apptsSub: string;
    admissions: string;
    admissionsDelta: string;
    admissionsPositive: boolean;
    admissionsSub: string;
    alos: string;
    alosDelta: string;
    alosSub: string;
    completionRate: string;
    completionDelta: string;
    completionSub: string;
    revenue: string;
    revenueDelta: string;
    revenueSub: string;
  };
  monthlyPoints: MonthlyTrendPoint[];
  departmentActivity: DepartmentActivityItem[];
  mix: {
    completionPct: string;
    newVsReturning: string;
    completedVisits: string;
    cancelledNoShow: string;
    activePatients: string;
  };
  inpatientOps: {
    occupancyPct: string;
    occupiedLabel: string;
    availableLabel: string;
    occupancyWidthPct: number;
    notesSigned: string;
    discharges: string;
  };
  pharmacyLab: {
    lowStockBadge: string;
    rxDispensedPending: string;
    inventoryAdequacy: string;
    labDoneOpen: string;
    avgLabTurnaround: string;
  };
  financial: {
    paidInvoices: string;
    outstandingInvoices: string;
    topDept: string;
    topDeptAmount: string;
  };
}

export interface AiOperationalInsight {
  id: string;
  title: string;
  metricLabel: string;
  metricTone: 'success' | 'warning' | 'neutral';
  summaryPrefix: string;
  uncertaintyBold: string;
  uncertaintyDetail: string;
  source: string;
}

export const ANALYTICS_CATEGORIES: { id: AnalyticsCategory; label: string }[] = [
  { id: 'overview', label: 'All Categories' },
  { id: 'patient', label: 'Patient' },
  { id: 'appointment', label: 'Appointment' },
  { id: 'clinical', label: 'Clinical' },
  { id: 'inpatient', label: 'Inpatient' },
  { id: 'financial', label: 'Financial' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'laboratory', label: 'Laboratory' },
];

export const INITIAL_REPORT_LIBRARY: ReportLibraryItem[] = [
  {
    id: 'RPT-101',
    name: 'Patient Registration Report',
    description: 'Patient registration trends',
    category: 'patient',
    department: 'General Medicine',
    updated: 'Dec 03, 2026',
    recordsAnalyzed: 1920,
    slaAttainment: '98.4%',
  },
  {
    id: 'RPT-102',
    name: 'Appointment Report',
    description: 'Appointment activity and status',
    category: 'appointment',
    department: 'Cardiology',
    updated: 'Dec 03, 2026',
    recordsAnalyzed: 3412,
    slaAttainment: '91.4%',
  },
  {
    id: 'RPT-103',
    name: 'Admission Report',
    description: 'Inpatient admission and discharge data',
    category: 'inpatient',
    department: 'Cardiology',
    updated: 'Dec 03, 2026',
    recordsAnalyzed: 486,
    slaAttainment: '84.0%',
  },
  {
    id: 'RPT-104',
    name: 'Revenue Report',
    description: 'Financial performance',
    category: 'financial',
    department: 'Cardiology',
    updated: 'Dec 02, 2026',
    recordsAnalyzed: 2840,
    slaAttainment: '85.0%',
    financialOnly: true,
  },
  {
    id: 'RPT-105',
    name: 'Pharmacy Report',
    description: 'Prescription and inventory activity',
    category: 'pharmacy',
    department: 'Pharmacy',
    updated: 'Dec 03, 2026',
    recordsAnalyzed: 2332,
    slaAttainment: '92.8%',
  },
  {
    id: 'RPT-106',
    name: 'Laboratory Report',
    description: 'Laboratory workload and results status',
    category: 'laboratory',
    department: 'Laboratory',
    updated: 'Dec 03, 2026',
    recordsAnalyzed: 2036,
    slaAttainment: '95.8%',
  },
  {
    id: 'RPT-107',
    name: 'Doctor Performance Report',
    description: 'Operational workload indicators',
    category: 'clinical',
    department: 'Orthopedics',
    updated: 'Dec 01, 2026',
    recordsAnalyzed: 3263,
    slaAttainment: '94.2%',
  },
];

export function getRoleAnalyticsScope(role: MedvexRole): RoleAnalyticsScope {
  switch (role) {
    case 'Hospital Administrator':
      return {
        label: 'Hospital Administrator',
        bannerText:
          'Hospital Administrator view: Full hospital operational & financial analytics enabled. General analytics display aggregated, non-identifiable metrics only.',
        allowFinancial: true,
        allowOperationalView: true,
      };
    case 'System Administrator':
      return {
        label: 'System Administrator',
        bannerText:
          'System Administrator view: System-wide operational, integration & performance reports enabled. General analytics display aggregated, non-identifiable metrics only.',
        allowFinancial: true,
        allowOperationalView: true,
      };
    case 'Doctor':
      return {
        label: 'Doctor',
        bannerText:
          'Doctor view: Authorized clinical and personal workload reports enabled. Financial totals restricted. General analytics display aggregated data only.',
        allowFinancial: false,
        allowOperationalView: true,
      };
    case 'Nurse':
      return {
        label: 'Nurse',
        bannerText:
          'Nurse view: Nursing workflow, inpatient bed & clinical documentation reports enabled. General analytics display aggregated data only.',
        allowFinancial: false,
        allowOperationalView: true,
      };
    case 'Receptionist':
      return {
        label: 'Receptionist',
        bannerText:
          'Receptionist view: Registration and appointment analytics enabled. Financial & restricted clinical totals locked.',
        allowFinancial: false,
        allowOperationalView: true,
      };
    case 'Pharmacist':
      return {
        label: 'Pharmacist',
        bannerText:
          'Pharmacist view: Pharmacy dispensing, inventory & low-stock alerts enabled. Financial totals restricted.',
        allowFinancial: false,
        allowOperationalView: true,
      };
    case 'Lab Technician':
      return {
        label: 'Lab Technician',
        bannerText:
          'Lab Technician view: Laboratory workload, turnaround & pending test analytics enabled. Financial totals restricted.',
        allowFinancial: false,
        allowOperationalView: true,
      };
    case 'Patient':
    default:
      return {
        label: 'Patient',
        bannerText:
          'Access Denied: Reports & Analytics contains hospital operational metrics restricted to authorized clinicians and administrators.',
        allowFinancial: false,
        allowOperationalView: false,
      };
  }
}

export function computeLiveAnalyticsForRange(
  range: ReportingDateRange,
  liveAdjustments?: {
    patientCountDelta?: number;
    apptCountDelta?: number;
  },
): DateRangeAnalyticsData {
  const pDelta = liveAdjustments?.patientCountDelta ?? 0;
  const aDelta = liveAdjustments?.apptCountDelta ?? 0;

  if (range === '7d') {
    const appts = 842 + aDelta;
    return {
      periodPill: 'Nov 26 – Dec 03, 2026',
      rangeLabel: 'Last 7 Days',
      kpis: {
        totalPatients: (14820 + pDelta).toLocaleString('en-US'),
        patientsDelta: '+1.9%',
        patientsSub: 'vs. 14,544 prior 7d · Active & registered',
        totalAppointments: appts.toLocaleString('en-US'),
        apptsDelta: '+5.2%',
        apptsSub: 'vs. 800 prior 7d · Scheduled visits',
        admissions: '118',
        admissionsDelta: '-1.7%',
        admissionsPositive: false,
        admissionsSub: 'vs. 120 prior 7d · Inpatient intake',
        alos: '4.1 days',
        alosDelta: '-0.2d',
        alosSub: 'vs. 4.3 days prior 7d · Mean inpatient stay',
        completionRate: '92.6%',
        completionDelta: '+1.2%',
        completionSub: 'vs. 91.4% prior 7d · Completed / total',
        revenue: '$324,800',
        revenueDelta: '+6.1%',
        revenueSub: 'vs. $306,100 prior 7d · Gross billed',
      },
      monthlyPoints: [
        { month: 'Mon', x: 55, yAppt: 78, yReg: 114, appointments: 112, registrations: 42, tip: 'Mon: 112 appointments · 42 registrations' },
        { month: 'Tue', x: 123, yAppt: 66, yReg: 108, appointments: 126, registrations: 49, tip: 'Tue: 126 appointments · 49 registrations' },
        { month: 'Wed', x: 191, yAppt: 58, yReg: 102, appointments: 134, registrations: 56, tip: 'Wed: 134 appointments · 56 registrations' },
        { month: 'Thu', x: 259, yAppt: 52, yReg: 96, appointments: 141, registrations: 61, tip: 'Thu: 141 appointments · 61 registrations' },
        { month: 'Fri', x: 327, yAppt: 44, yReg: 92, appointments: 152, registrations: 64, tip: 'Fri: 152 appointments · 64 registrations' },
        { month: 'Sat', x: 395, yAppt: 64, yReg: 106, appointments: 94 + aDelta, registrations: 38 + pDelta, tip: `Sat: ${94 + aDelta} appointments · ${38 + pDelta} registrations` },
      ],
      departmentActivity: [
        { department: 'Cardiology', encounters: 218, pct: 92, barColorClass: 'bg-light-primary' },
        { department: 'General Medicine', encounters: 196, pct: 84, barColorClass: 'bg-light-primary' },
        { department: 'Orthopedics', encounters: 152, pct: 70, barColorClass: 'bg-light-secondary' },
        { department: 'Pediatrics', encounters: 138, pct: 63, barColorClass: 'bg-light-secondary' },
        { department: 'Emergency', encounters: 124, pct: 56, barColorClass: 'bg-light-primary-container' },
      ],
      mix: {
        completionPct: '92.6%',
        newVsReturning: '26% / 74%',
        completedVisits: String(780 + aDelta),
        cancelledNoShow: '39 / 23',
        activePatients: `${(12410 + pDelta).toLocaleString('en-US')} (83.7%)`,
      },
      inpatientOps: {
        occupancyPct: '82% Occupied',
        occupiedLabel: 'Bed Occupancy (205 / 250 beds)',
        availableLabel: '45 Available',
        occupancyWidthPct: 82,
        notesSigned: '95.1% (798)',
        discharges: '114 patients',
      },
      pharmacyLab: {
        lowStockBadge: '4 Low Stock',
        rxDispensedPending: '542 / 31',
        inventoryAdequacy: '93.4% stocked',
        labDoneOpen: '468 / 48',
        avgLabTurnaround: '3h 28m',
      },
      financial: {
        paidInvoices: '$279,300 (86%)',
        outstandingInvoices: '$45,500 (14%)',
        topDept: 'Top Revenue Dept: Cardiology',
        topDeptAmount: '$104,600',
      },
    };
  }

  if (range === 'q4') {
    const appts = 9840 + aDelta;
    return {
      periodPill: 'Oct 01 – Dec 03, 2026',
      rangeLabel: 'Q4 2026',
      kpis: {
        totalPatients: (14820 + pDelta).toLocaleString('en-US'),
        patientsDelta: '+8.7%',
        patientsSub: 'vs. 13,634 Q3 · Active & registered',
        totalAppointments: appts.toLocaleString('en-US'),
        apptsDelta: '+7.4%',
        apptsSub: 'vs. 9,162 prior period · Scheduled visits',
        admissions: '1,418',
        admissionsDelta: '-1.1%',
        admissionsPositive: false,
        admissionsSub: 'vs. 1,434 prior period · Inpatient intake',
        alos: '4.3 days',
        alosDelta: '-0.2d',
        alosSub: 'vs. 4.5 days Q3 · Mean inpatient stay',
        completionRate: '90.8%',
        completionDelta: '+2.1%',
        completionSub: 'vs. 88.7% Q3 · Completed / total',
        revenue: '$3,712,900',
        revenueDelta: '+9.4%',
        revenueSub: 'vs. $3,393,800 Q3 · Gross billed',
      },
      monthlyPoints: [
        { month: 'Jul', x: 55, yAppt: 72, yReg: 112, appointments: 2680, registrations: 1410, tip: 'Jul: 2,680 appointments · 1,410 registrations' },
        { month: 'Aug', x: 123, yAppt: 64, yReg: 105, appointments: 2890, registrations: 1520, tip: 'Aug: 2,890 appointments · 1,520 registrations' },
        { month: 'Sep', x: 191, yAppt: 56, yReg: 98, appointments: 3020, registrations: 1640, tip: 'Sep: 3,020 appointments · 1,640 registrations' },
        { month: 'Oct', x: 259, yAppt: 48, yReg: 90, appointments: 3150, registrations: 1710, tip: 'Oct: 3,150 appointments · 1,710 registrations' },
        { month: 'Nov', x: 327, yAppt: 42, yReg: 84, appointments: 3278, registrations: 1805, tip: 'Nov: 3,278 appointments · 1,805 registrations' },
        { month: 'Dec', x: 395, yAppt: 36, yReg: 78, appointments: 3412 + aDelta, registrations: 1920 + pDelta, tip: `Dec: ${(3412 + aDelta).toLocaleString('en-US')} appointments · ${(1920 + pDelta).toLocaleString('en-US')} registrations` },
      ],
      departmentActivity: [
        { department: 'Cardiology', encounters: 2490, pct: 95, barColorClass: 'bg-light-primary' },
        { department: 'General Medicine', encounters: 2310, pct: 89, barColorClass: 'bg-light-primary' },
        { department: 'Orthopedics', encounters: 1840, pct: 74, barColorClass: 'bg-light-secondary' },
        { department: 'Pediatrics', encounters: 1580, pct: 66, barColorClass: 'bg-light-secondary' },
        { department: 'Emergency', encounters: 1420, pct: 59, barColorClass: 'bg-light-primary-container' },
      ],
      mix: {
        completionPct: '90.8%',
        newVsReturning: '29% / 71%',
        completedVisits: (8935 + aDelta).toLocaleString('en-US'),
        cancelledNoShow: '532 / 373',
        activePatients: `${(12410 + pDelta).toLocaleString('en-US')} (83.7%)`,
      },
      inpatientOps: {
        occupancyPct: '85% Occupied',
        occupiedLabel: 'Bed Occupancy (212 / 250 beds)',
        availableLabel: '38 Available',
        occupancyWidthPct: 85,
        notesSigned: '93.8% (8,910)',
        discharges: '1,392 patients',
      },
      pharmacyLab: {
        lowStockBadge: '4 Low Stock',
        rxDispensedPending: '6,480 / 310',
        inventoryAdequacy: '92.1% stocked',
        labDoneOpen: '5,310 / 412',
        avgLabTurnaround: '3h 48m',
      },
      financial: {
        paidInvoices: '$3,155,965 (85%)',
        outstandingInvoices: '$556,935 (15%)',
        topDept: 'Top Revenue Dept: Cardiology',
        topDeptAmount: '$1,218,400',
      },
    };
  }

  if (range === 'ytd') {
    const appts = 38420 + aDelta;
    return {
      periodPill: 'Jan 01 – Dec 03, 2026',
      rangeLabel: 'Year to Date',
      kpis: {
        totalPatients: (14820 + pDelta).toLocaleString('en-US'),
        patientsDelta: '+14.2%',
        patientsSub: 'vs. 12,977 prior YTD · Active & registered',
        totalAppointments: appts.toLocaleString('en-US'),
        apptsDelta: '+11.8%',
        apptsSub: 'vs. 34,364 prior YTD · Scheduled visits',
        admissions: '5,620',
        admissionsDelta: '+3.1%',
        admissionsPositive: true,
        admissionsSub: 'vs. 5,451 prior YTD · Inpatient intake',
        alos: '4.4 days',
        alosDelta: '-0.4d',
        alosSub: 'vs. 4.8 days prior YTD · Mean inpatient stay',
        completionRate: '90.2%',
        completionDelta: '+2.4%',
        completionSub: 'vs. 87.8% prior YTD · Completed / total',
        revenue: '$14,680,200',
        revenueDelta: '+12.6%',
        revenueSub: 'vs. $13,037,400 prior YTD · Gross billed',
      },
      monthlyPoints: [
        { month: 'Jul', x: 55, yAppt: 68, yReg: 108, appointments: 2680, registrations: 1410, tip: 'Jul: 2,680 appointments · 1,410 registrations' },
        { month: 'Aug', x: 123, yAppt: 60, yReg: 102, appointments: 2890, registrations: 1520, tip: 'Aug: 2,890 appointments · 1,520 registrations' },
        { month: 'Sep', x: 191, yAppt: 54, yReg: 96, appointments: 3020, registrations: 1640, tip: 'Sep: 3,020 appointments · 1,640 registrations' },
        { month: 'Oct', x: 259, yAppt: 49, yReg: 92, appointments: 3150, registrations: 1710, tip: 'Oct: 3,150 appointments · 1,710 registrations' },
        { month: 'Nov', x: 327, yAppt: 44, yReg: 86, appointments: 3278, registrations: 1805, tip: 'Nov: 3,278 appointments · 1,805 registrations' },
        { month: 'Dec', x: 395, yAppt: 38, yReg: 80, appointments: 3412 + aDelta, registrations: 1920 + pDelta, tip: `Dec: ${(3412 + aDelta).toLocaleString('en-US')} appointments · ${(1920 + pDelta).toLocaleString('en-US')} registrations` },
      ],
      departmentActivity: [
        { department: 'Cardiology', encounters: 9840, pct: 96, barColorClass: 'bg-light-primary' },
        { department: 'General Medicine', encounters: 9120, pct: 90, barColorClass: 'bg-light-primary' },
        { department: 'Orthopedics', encounters: 7210, pct: 73, barColorClass: 'bg-light-secondary' },
        { department: 'Pediatrics', encounters: 6340, pct: 65, barColorClass: 'bg-light-secondary' },
        { department: 'Emergency', encounters: 5910, pct: 60, barColorClass: 'bg-light-primary-container' },
      ],
      mix: {
        completionPct: '90.2%',
        newVsReturning: '31% / 69%',
        completedVisits: (34655 + aDelta).toLocaleString('en-US'),
        cancelledNoShow: '2,210 / 1,555',
        activePatients: `${(12410 + pDelta).toLocaleString('en-US')} (83.7%)`,
      },
      inpatientOps: {
        occupancyPct: '83% Occupied',
        occupiedLabel: 'Bed Occupancy (208 / 250 beds)',
        availableLabel: '42 Available',
        occupancyWidthPct: 83,
        notesSigned: '93.5% (35,180)',
        discharges: '5,498 patients',
      },
      pharmacyLab: {
        lowStockBadge: '4 Low Stock',
        rxDispensedPending: '25,410 / 1,120',
        inventoryAdequacy: '93.1% stocked',
        labDoneOpen: '21,640 / 1,410',
        avgLabTurnaround: '3h 51m',
      },
      financial: {
        paidInvoices: '$12,624,970 (86%)',
        outstandingInvoices: '$2,055,230 (14%)',
        topDept: 'Top Revenue Dept: Cardiology',
        topDeptAmount: '$4,820,500',
      },
    };
  }

  // Default: '30d' (Nov 03 – Dec 03, 2026)
  const appts = 3412 + aDelta;
  return {
    periodPill: 'Nov 03 – Dec 03, 2026',
    rangeLabel: 'Last 30 Days',
    kpis: {
      totalPatients: (14820 + pDelta).toLocaleString('en-US'),
      patientsDelta: '+6.4%',
      patientsSub: 'vs. 13,928 prior period · Active & registered',
      totalAppointments: appts.toLocaleString('en-US'),
      apptsDelta: '+4.1%',
      apptsSub: 'vs. 3,278 prior period · Scheduled visits',
      admissions: '486',
      admissionsDelta: '-2.3%',
      admissionsPositive: false,
      admissionsSub: 'vs. 497 prior period · Inpatient intake',
      alos: '4.2 days',
      alosDelta: '-0.3d',
      alosSub: 'vs. 4.5 days prior period · Mean inpatient stay',
      completionRate: '91.4%',
      completionDelta: '+1.8%',
      completionSub: 'vs. 89.6% prior period · Completed / total',
      revenue: '$1,284,500',
      revenueDelta: '+7.9%',
      revenueSub: 'vs. $1,190,450 prior period · Gross billed',
    },
    monthlyPoints: [
      { month: 'Jul', x: 55, yAppt: 68, yReg: 108, appointments: 2680, registrations: 1410, tip: 'Jul: 2,680 appointments · 1,410 registrations' },
      { month: 'Aug', x: 123, yAppt: 60, yReg: 102, appointments: 2890, registrations: 1520, tip: 'Aug: 2,890 appointments · 1,520 registrations' },
      { month: 'Sep', x: 191, yAppt: 54, yReg: 96, appointments: 3020, registrations: 1640, tip: 'Sep: 3,020 appointments · 1,640 registrations' },
      { month: 'Oct', x: 259, yAppt: 49, yReg: 92, appointments: 3150, registrations: 1710, tip: 'Oct: 3,150 appointments · 1,710 registrations' },
      { month: 'Nov', x: 327, yAppt: 44, yReg: 86, appointments: 3278, registrations: 1805, tip: 'Nov: 3,278 appointments · 1,805 registrations' },
      { month: 'Dec', x: 395, yAppt: 38, yReg: 80, appointments: 3412 + aDelta, registrations: 1920 + pDelta, tip: `Dec: ${(3412 + aDelta).toLocaleString('en-US')} appointments · ${(1920 + pDelta).toLocaleString('en-US')} registrations` },
    ],
    departmentActivity: [
      { department: 'Cardiology', encounters: 842, pct: 94, barColorClass: 'bg-light-primary' },
      { department: 'General Medicine', encounters: 785, pct: 88, barColorClass: 'bg-light-primary' },
      { department: 'Orthopedics', encounters: 614, pct: 72, barColorClass: 'bg-light-secondary' },
      { department: 'Pediatrics', encounters: 530, pct: 64, barColorClass: 'bg-light-secondary' },
      { department: 'Emergency', encounters: 492, pct: 58, barColorClass: 'bg-light-primary-container' },
    ],
    mix: {
      completionPct: '91.4%',
      newVsReturning: '28% / 72%',
      completedVisits: (3118 + aDelta).toLocaleString('en-US'),
      cancelledNoShow: '178 / 116',
      activePatients: `${(12410 + pDelta).toLocaleString('en-US')} (83.7%)`,
    },
    inpatientOps: {
      occupancyPct: '84% Occupied',
      occupiedLabel: 'Bed Occupancy (210 / 250 beds)',
      availableLabel: '40 Available',
      occupancyWidthPct: 84,
      notesSigned: '94.2% (3,060)',
      discharges: '472 patients',
    },
    pharmacyLab: {
      lowStockBadge: '4 Low Stock',
      rxDispensedPending: '2,190 / 142',
      inventoryAdequacy: '92.8% stocked',
      labDoneOpen: '1,840 / 196',
      avgLabTurnaround: '3h 42m',
    },
    financial: {
      paidInvoices: '$1,092,400 (85%)',
      outstandingInvoices: '$192,100 (15%)',
      topDept: 'Top Revenue Dept: Cardiology',
      topDeptAmount: '$418,200',
    },
  };
}

export function buildAiOperationalInsights(
  data: DateRangeAnalyticsData,
): AiOperationalInsight[] {
  return [
    {
      id: 'insight-completion',
      title: 'Observed Trend: Appointment Completion',
      metricLabel: data.kpis.completionDelta,
      metricTone: 'success',
      summaryPrefix: `Completion reached ${data.kpis.completionRate} (${data.mix.completedVisits}/${data.kpis.totalAppointments}) during ${data.rangeLabel}.`,
      uncertaintyBold: 'Possible explanation (unverified):',
      uncertaintyDetail: 'Automated SMS appointment reminders active across clinics.',
      source: `Source: Appointment Report · ${data.periodPill}`,
    },
    {
      id: 'insight-lab',
      title: 'Bottleneck Alert: Lab Turnaround',
      metricLabel: `${data.pharmacyLab.avgLabTurnaround} avg`,
      metricTone: 'warning',
      summaryPrefix: `Pending lab orders peaked between 10 AM–1 PM (${data.pharmacyLab.labDoneOpen.split('/')[1]?.trim() ?? '196'} open).`,
      uncertaintyBold: 'Uncertainty:',
      uncertaintyDetail: 'Shift staffing logs are not yet linked to confirm root cause.',
      source: `Source: Laboratory Report · ${data.rangeLabel}`,
    },
    {
      id: 'insight-beds',
      title: 'Capacity Watch: Inpatient Beds',
      metricLabel: data.inpatientOps.occupancyPct,
      metricTone: 'neutral',
      summaryPrefix: `${data.inpatientOps.availableLabel} while ALOS stood at ${data.kpis.alos} (${data.kpis.alosDelta}).`,
      uncertaintyBold: 'Scope note:',
      uncertaintyDetail: 'Aggregated census only; no autonomous clinical conclusions generated.',
      source: `Source: Admission Report · ${data.inpatientOps.occupiedLabel}`,
    },
  ];
}

export function filterReportLibrary(
  reports: ReportLibraryItem[],
  opts: { query: string; category: string; department: string },
): ReportLibraryItem[] {
  const q = opts.query.trim().toLowerCase();
  return reports.filter((r) => {
    const matchesQuery =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.description.toLowerCase().includes(q) ||
      r.department.toLowerCase().includes(q);
    const matchesCategory =
      opts.category === 'all' || r.category === opts.category;
    const matchesDept =
      opts.department === 'all' || r.department === opts.department;
    return matchesQuery && matchesCategory && matchesDept;
  });
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function reportsToCsv(
  reports: ReportLibraryItem[],
  periodLabel: string,
  allowFinancial: boolean,
): string {
  const headers = [
    'Report ID',
    'Report Name',
    'Category',
    'Department',
    'Period',
    'Records Analyzed',
    'SLA Attainment',
    'Updated',
  ];
  const rows = reports.map((r) => {
    const isRestricted = Boolean(r.financialOnly && !allowFinancial);
    return [
      r.id,
      r.name,
      r.category,
      r.department,
      periodLabel,
      isRestricted ? 'Restricted' : String(r.recordsAnalyzed),
      isRestricted ? 'Restricted' : r.slaAttainment,
      r.updated,
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
