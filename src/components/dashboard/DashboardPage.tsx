import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BedDouble,
  Bell,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  FilePlus2,
  FileText,
  FlaskConical,
  FolderKanban,
  HelpCircle,
  Inbox,
  Info,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  Pill,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Store,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_PATIENTS,
  KPI_BY_RANGE,
  ROLE_CONFIG,
  SIDEBAR_MODULES,
  type AppointmentStatus,
  type DashboardAppointment,
  type DashboardModuleId,
  type DashboardPatient,
  type MedvexRole,
  type QuickActionType,
} from '../../data/dashboardData';
import { normalizeAppointmentIdNumber } from '../../utils/appointmentManagement';
import {
  INITIAL_OPERATIONAL_ROWS,
  type OperationalModuleId,
  type OperationalRow,
} from '../../utils/operationalModules';
import {
  INITIAL_EPRESCRIPTIONS,
  type EPrescriptionRecord,
} from '../../utils/ePrescriptions';
import {
  INITIAL_LAB_ORDERS,
  type LabDiagnosticOrder,
} from '../../utils/labImaging';
import {
  computeInpatientMetrics,
  INITIAL_ADMISSION_REQUESTS,
  INITIAL_HOSPITAL_BEDS,
  INITIAL_INPATIENT_ADMISSIONS,
  INITIAL_TRANSFER_RECORDS,
  type AdmissionRequest,
  type HospitalBed,
  type InpatientAdmission,
  type TransferRecord,
} from '../../utils/inpatientManagement';
import {
  INITIAL_CLAIMS,
  INITIAL_INVOICES,
  INITIAL_PAYMENTS,
  type BillingInvoice,
  type InsuranceClaim,
  type PaymentTransaction,
} from '../../utils/billingInsurance';
import { getInitials, normalizePatientIdNumber } from '../../utils/patientDirectory';
import { AiAssistantView } from '../clinical/AiAssistantView';
import { AppointmentsView } from '../clinical/AppointmentsView';
import { BillingView } from '../operations/BillingView';
import { EPrescriptionsView } from '../clinical/EPrescriptionsView';
import { InpatientView } from '../clinical/InpatientView';
import { LabImagingView } from '../clinical/LabImagingView';
import { ClinicalDocumentationView } from '../clinical/ClinicalDocumentationView';
import { DoctorWorkspaceView } from '../clinical/DoctorWorkspaceView';
import { OperationalModulesView } from '../operations/OperationalModulesView';
import { PatientProfileView } from '../patients/PatientProfileView';
import { PatientRegistrationView } from '../patients/PatientRegistrationView';
import { PatientsView } from '../patients/PatientsView';
import { ReportsAnalyticsView } from '../operations/ReportsAnalyticsView';
import { SettingsView } from '../admin/SettingsView';
import { UserManagementView } from '../admin/UserManagementView';

interface DashboardPageProps {
  initialModule?: DashboardModuleId;
  initialProfilePatientId?: string | null;
  initialPatientSubView?: 'list' | 'profile' | 'register';
  onLogout: () => void;
  onBackHome: () => void;
  onOpenSupport: () => void;
}

type DateRangeKey = 'today' | '7d' | '30d';
type ViewStateKey = 'default' | 'loading' | 'empty' | 'error';

function SidebarModuleIcon({ id }: { id: DashboardModuleId }) {
  const props = { className: 'w-4 h-4 shrink-0', strokeWidth: 2, 'aria-hidden': true as const };
  switch (id) {
    case 'dashboard':
      return <LayoutDashboard {...props} />;
    case 'patients':
      return <Users {...props} />;
    case 'appointments':
      return <CalendarDays {...props} />;
    case 'doctor-portal':
      return <Stethoscope {...props} />;
    case 'clinical-records':
      return <FolderKanban {...props} />;
    case 'lab-imaging':
      return <FlaskConical {...props} />;
    case 'e-prescriptions':
      return <Pill {...props} />;
    case 'inpatient':
      return <BedDouble {...props} />;
    case 'outpatient':
      return <Activity {...props} />;
    case 'billing':
      return <Receipt {...props} />;
    case 'pharmacy':
      return <Store {...props} />;
    case 'reports':
      return <BarChart3 {...props} />;
    case 'ai-assistant':
      return <Sparkles {...props} />;
    case 'integrations':
      return <Network {...props} />;
    case 'user-management':
      return <Shield {...props} />;
    case 'settings':
      return <Settings {...props} />;
  }
}

function QuickActionIcon({ icon }: { icon: string }) {
  const props = { className: 'w-4 h-4 text-light-primary shrink-0', 'aria-hidden': true as const };
  switch (icon) {
    case 'note_add':
      return <FilePlus2 {...props} />;
    case 'event_available':
      return <CalendarCheck {...props} />;
    case 'assessment':
      return <BarChart3 {...props} />;
    case 'person_add':
      return <UserPlus {...props} />;
    case 'prescriptions':
      return <Pill {...props} />;
    case 'biotech':
      return <FlaskConical {...props} />;
    default:
      return <Plus {...props} />;
  }
}

export function DashboardPage({
  initialModule = 'dashboard',
  initialProfilePatientId = null,
  initialPatientSubView,
  onLogout,
  onBackHome,
  onOpenSupport,
}: DashboardPageProps) {
  const [activeModule, setActiveModule] = useState<DashboardModuleId>(initialModule);
  const [selectedProfilePatientId, setSelectedProfilePatientId] = useState<string | null>(
    initialProfilePatientId,
  );
  const [patientSubView, setPatientSubView] = useState<'list' | 'profile' | 'register'>(
    initialPatientSubView ?? (initialProfilePatientId ? 'profile' : 'list'),
  );
  const [role, setRole] = useState<MedvexRole>('Doctor');
  const [dateRange, setDateRange] = useState<DateRangeKey>('today');
  const [viewState, setViewState] = useState<ViewStateKey>('default');

  useEffect(() => {
    setActiveModule(initialModule);
  }, [initialModule]);

  useEffect(() => {
    setSelectedProfilePatientId(initialProfilePatientId ?? null);
    setPatientSubView(
      initialPatientSubView ?? (initialProfilePatientId ? 'profile' : 'list'),
    );
  }, [initialProfilePatientId, initialPatientSubView]);

  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifUnread, setNotifUnread] = useState(true);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const [appointments, setAppointments] =
    useState<DashboardAppointment[]>(INITIAL_APPOINTMENTS);
  const [patients, setPatients] = useState<DashboardPatient[]>(INITIAL_PATIENTS);
  const [operationalRows, setOperationalRows] = useState<
    Record<OperationalModuleId, OperationalRow[]>
  >(INITIAL_OPERATIONAL_ROWS);
  const [ePrescriptions, setEPrescriptions] = useState<EPrescriptionRecord[]>(
    INITIAL_EPRESCRIPTIONS,
  );
  const [labOrders, setLabOrders] =
    useState<LabDiagnosticOrder[]>(INITIAL_LAB_ORDERS);
  const [inpatientAdmissions, setInpatientAdmissions] = useState<
    InpatientAdmission[]
  >(INITIAL_INPATIENT_ADMISSIONS);
  const [hospitalBeds, setHospitalBeds] =
    useState<HospitalBed[]>(INITIAL_HOSPITAL_BEDS);
  const [admissionRequests, setAdmissionRequests] = useState<
    AdmissionRequest[]
  >(INITIAL_ADMISSION_REQUESTS);
  const [inpatientTransfers, setInpatientTransfers] = useState<
    TransferRecord[]
  >(INITIAL_TRANSFER_RECORDS);
  const [billingInvoices, setBillingInvoices] =
    useState<BillingInvoice[]>(INITIAL_INVOICES);
  const [billingPayments, setBillingPayments] =
    useState<PaymentTransaction[]>(INITIAL_PAYMENTS);
  const [billingClaims, setBillingClaims] =
    useState<InsuranceClaim[]>(INITIAL_CLAIMS);

  const [activeActionModal, setActiveActionModal] = useState<QuickActionType | null>(
    null,
  );
  const [actionToast, setActionToast] = useState<string>('');

  // Quick Action Modal form states
  const [formPrimary, setFormPrimary] = useState('');
  const [formSecondary, setFormSecondary] = useState('Dr. Elena Vance');
  const [formTimeOrDept, setFormTimeOrDept] = useState('02:30 PM');
  const [formStatus, setFormStatus] = useState<'Outpatient' | 'Inpatient' | 'Observation'>(
    'Outpatient',
  );
  const [formError, setFormError] = useState('');

  const roleCfg = ROLE_CONFIG[role];
  const kpi = KPI_BY_RANGE[dateRange];

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('click', handleDocClick);
    return () => document.removeEventListener('click', handleDocClick);
  }, []);

  useEffect(() => {
    if (!actionToast) return;
    const timer = window.setTimeout(() => setActionToast(''), 4000);
    return () => window.clearTimeout(timer);
  }, [actionToast]);

  const searchableItems: {
    title: string;
    sub: string;
    targetModule: DashboardModuleId;
    profileId?: string;
  }[] = [
    {
      title: 'Marcus Chen (#MV-4818)',
      sub: 'Appointment · 09:30 AM',
      targetModule: 'appointments',
    },
    {
      title: 'Hannah Abbott (#MV-4821)',
      sub: 'Inpatient · ICU Bed 4B',
      targetModule: 'patients',
      profileId: '#MV-4821',
    },
    {
      title: 'Dr. Elena Vance',
      sub: 'Cardiology · On duty',
      targetModule: 'doctor-portal',
    },
    {
      title: 'Lab Report #LAB-904',
      sub: 'Pending verification',
      targetModule: 'lab-imaging',
    },
    ...patients.slice(1).map((p) => ({
      title: `${p.name} (${p.id})`,
      sub: `${p.status} · ${p.doctor}`,
      targetModule: 'patients' as DashboardModuleId,
      profileId: p.id,
    })),
  ];

  const searchMatches = searchQuery.trim()
    ? searchableItems.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.sub.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      )
    : [];

  const handleQuickAction = (action: QuickActionType) => {
    if (action === 'View Reports') {
      setActiveModule('reports');
      return;
    }
    if (action === 'Manage Users') {
      setActiveModule('user-management');
      return;
    }
    if (action === 'Review Prescriptions') {
      setActiveModule('e-prescriptions');
      return;
    }
    if (action === 'Upload Lab Report') {
      setActiveModule('lab-imaging');
      return;
    }
    if (action === 'Register Patient') {
      setActiveModule('patients');
      setSelectedProfilePatientId(null);
      setPatientSubView('register');
      return;
    }
    if (action === 'Add Clinical Record') {
      setActiveModule('clinical-records');
      setSelectedProfilePatientId(null);
      return;
    }
    setFormPrimary('');
    setFormSecondary('Dr. Elena Vance');
    setFormTimeOrDept('02:30 PM');
    setFormStatus('Outpatient');
    setFormError('');
    setActiveActionModal(action);
  };

  const handleActionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formPrimary.trim()) {
      setFormError('Please enter a patient or record name.');
      return;
    }

    if (activeActionModal === 'Book Appointment') {
      const trimmedName = formPrimary.trim();
      const matchedPatient = patients.find(
        (p) => p.name.toLowerCase() === trimmedName.toLowerCase(),
      );
      const maxAptNum = appointments.reduce(
        (max, a) => Math.max(max, normalizeAppointmentIdNumber(a.id)),
        1046,
      );
      const nextApt: DashboardAppointment = {
        id: `APT-${maxAptNum + 1}`,
        patient: trimmedName,
        pid: matchedPatient?.id,
        doctor: formSecondary,
        date: '2026-12-03',
        time: formTimeOrDept || '02:30 PM',
        type: 'New Consultation',
        phone: matchedPatient?.phone,
        status: 'Confirmed',
        department: matchedPatient?.department ?? 'Cardiology',
      };
      setAppointments((prev) => [nextApt, ...prev]);
      setActionToast(`Appointment booked for ${nextApt.patient} at ${nextApt.time}.`);
    } else if (activeActionModal === 'Register Patient') {
      const trimmedName = formPrimary.trim();
      const maxIdNum = patients.reduce(
        (max, p) => Math.max(max, normalizePatientIdNumber(p.id)),
        4821,
      );
      const nextPatient: DashboardPatient = {
        id: `#MV-${maxIdNum + 1}`,
        name: trimmedName,
        initials: getInitials(trimmedName),
        age: 36,
        gender: 'Female',
        phone: '+1 (555) 290-1840',
        email: `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@demo.medvex`,
        registered: 'Dec 03, 2026',
        regDate: '2026-12-03',
        lastVisit: '2026-12-03',
        doctor: formSecondary,
        department: 'General Medicine',
        status: formStatus,
        recordStatus: 'Active',
      };
      setPatients((prev) => [nextPatient, ...prev]);
      setActionToast(`Patient ${nextPatient.name} (${nextPatient.id}) registered.`);
    } else {
      setActionToast(
        `${activeActionModal} saved for ${formPrimary.trim()} (${formSecondary}).`,
      );
    }

    setActiveActionModal(null);
  };

  const getAppointmentBadgeClass = (status: AppointmentStatus) => {
    switch (status) {
      case 'Completed':
        return 'bg-light-success-container text-light-on-success-container';
      case 'In Progress':
      case 'Confirmed':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'Checked In':
      case 'Waiting':
        return 'bg-light-warning-container text-light-on-warning-container';
      case 'Cancelled':
      case 'No-Show':
        return 'bg-light-error-container text-light-on-error-container';
      case 'Scheduled':
      default:
        return 'bg-light-surface-container text-light-on-surface';
    }
  };

  const getPatientBadgeClass = (status: DashboardPatient['status']) => {
    switch (status) {
      case 'Inpatient':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'Outpatient':
        return 'bg-light-success-container text-light-on-success-container';
      case 'Observation':
        return 'bg-light-surface-container text-light-on-surface';
    }
  };

  const handleRefreshDashboard = () => {
    setViewState('loading');
    window.setTimeout(() => {
      setViewState('default');
      setActionToast('Clinical operations summary synced.');
    }, 320);
  };

  const livePendingLabs = labOrders.filter(
    (o) => o.status !== 'Approved',
  ).length + 20;
  const livePendingRx = ePrescriptions.filter(
    (r) => r.status === 'Pending Review' || r.status === 'Draft',
  ).length + 17;
  const inpatientMetrics = computeInpatientMetrics(
    inpatientAdmissions,
    hospitalBeds,
    admissionRequests,
  );
  const liveOccupiedBeds = inpatientMetrics.occupiedBeds;
  const liveAvailableBeds = inpatientMetrics.availableBeds;

  const chartSeries = {
    today: {
      regPoints: '10,78 55,66 100,70 145,48 190,38 235,32 270,20',
      regLastY: 20,
      regSummary: '+28 today',
      bars: [42, 28, 36, 18, 30, 52, 60],
      volSummary: '186 visits',
      splitPairs: [
        [35, 22],
        [30, 18],
        [40, 25],
        [28, 14],
        [32, 20],
      ],
      splitSummary: '318 in / 186 out',
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    '7d': {
      regPoints: '10,72 55,58 100,52 145,44 190,30 235,26 270,16',
      regLastY: 16,
      regSummary: '+222 (7d)',
      bars: [34, 24, 30, 16, 22, 40, 48],
      volSummary: '1,248 visits',
      splitPairs: [
        [30, 16],
        [26, 14],
        [34, 20],
        [24, 12],
        [28, 18],
      ],
      splitSummary: '334 in / 1,248 out',
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    '30d': {
      regPoints: '10,82 55,70 100,56 145,42 190,32 235,22 270,12',
      regLastY: 12,
      regSummary: '+1,070 (30d)',
      bars: [48, 38, 32, 24, 20, 18, 14],
      volSummary: '5,120 visits',
      splitPairs: [
        [38, 26],
        [32, 20],
        [28, 18],
        [22, 14],
        [24, 12],
      ],
      splitSummary: '341 in / 5,120 out',
      labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Now'],
    },
  }[dateRange];

  const renderSecondaryModule = () => {
    if (activeModule === 'patients') {
      if (patientSubView === 'register') {
        return (
          <PatientRegistrationView
            existingPatients={patients}
            onGoDashboard={() => {
              setSelectedProfilePatientId(null);
              setPatientSubView('list');
              setActiveModule('dashboard');
            }}
            onBackToPatients={() => {
              setSelectedProfilePatientId(null);
              setPatientSubView('list');
            }}
            onPatientCreated={(newPatient) => {
              setPatients((prev) => [newPatient, ...prev]);
            }}
            onViewCreatedProfile={(patientId) => {
              setSelectedProfilePatientId(patientId);
              setPatientSubView('profile');
            }}
            onReviewDuplicate={(patientId) => {
              setSelectedProfilePatientId(patientId);
              setPatientSubView('profile');
            }}
            onNotify={(msg) => setActionToast(msg)}
          />
        );
      }

      const profilePatient =
        patientSubView === 'profile' && selectedProfilePatientId
          ? patients.find((p) => p.id === selectedProfilePatientId) ?? null
          : null;

      if (profilePatient) {
        return (
          <PatientProfileView
            patient={profilePatient}
            dashboardAppointments={appointments}
            onUpdatePatient={(patientId, patch) => {
              setPatients((prev) =>
                prev.map((item) =>
                  item.id === patientId ? { ...item, ...patch } : item,
                ),
              );
            }}
            onGoDashboard={() => {
              setSelectedProfilePatientId(null);
              setPatientSubView('list');
              setActiveModule('dashboard');
            }}
            onBackToPatients={() => {
              setSelectedProfilePatientId(null);
              setPatientSubView('list');
            }}
            onBookAppointment={(patientName, doctor) => {
              setFormPrimary(patientName);
              setFormSecondary(doctor);
              setFormTimeOrDept('02:30 PM');
              setFormError('');
              setActiveActionModal('Book Appointment');
            }}
            onNotify={(msg) => setActionToast(msg)}
          />
        );
      }

      return (
        <PatientsView
          patients={patients}
          onUpdatePatients={setPatients}
          onGoDashboard={() => setActiveModule('dashboard')}
          onNotify={(msg) => setActionToast(msg)}
          onOpenProfile={(patientId) => {
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onOpenRegistration={() => {
            setSelectedProfilePatientId(null);
            setPatientSubView('register');
          }}
          onBookAppointmentForPatient={(patientName, doctor) => {
            setFormPrimary(patientName);
            setFormSecondary(doctor);
            setFormTimeOrDept('02:30 PM');
            setFormError('');
            setActiveActionModal('Book Appointment');
          }}
        />
      );
    }

    if (activeModule === 'appointments') {
      return (
        <AppointmentsView
          appointments={appointments}
          patients={patients}
          onUpdateAppointments={setAppointments}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenRegistration={() => {
            setActiveModule('patients');
            setSelectedProfilePatientId(null);
            setPatientSubView('register');
          }}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'doctor-portal') {
      return (
        <DoctorWorkspaceView
          doctorName={role === 'Doctor' ? roleCfg.userName : 'Dr. Elena Vance'}
          appointments={appointments}
          patients={patients}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNavigateModule={(moduleId, patientId) => {
            setActiveModule(moduleId);
            setSelectedProfilePatientId(patientId ?? null);
            setPatientSubView('list');
          }}
          onUpdateAppointmentStatus={(apptId, status) => {
            setAppointments((prev) =>
              prev.map((a) => (a.id === apptId ? { ...a, status } : a)),
            );
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'clinical-records') {
      const targetPatient =
        (selectedProfilePatientId
          ? patients.find((p) => p.id === selectedProfilePatientId)
          : undefined) ?? patients[0];
      return (
        <ClinicalDocumentationView
          patient={targetPatient}
          doctorName={role === 'Doctor' ? roleCfg.userName : 'Dr. Elena Vance'}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'lab-imaging') {
      return (
        <LabImagingView
          orders={labOrders}
          patients={patients}
          doctorName={role === 'Doctor' ? roleCfg.userName : 'Dr. Elena Vance'}
          onUpdateOrders={setLabOrders}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'e-prescriptions') {
      return (
        <EPrescriptionsView
          prescriptions={ePrescriptions}
          patients={patients}
          doctorName={role === 'Doctor' ? roleCfg.userName : 'Dr. Elena Vance'}
          onUpdatePrescriptions={setEPrescriptions}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'inpatient') {
      return (
        <InpatientView
          admissions={inpatientAdmissions}
          beds={hospitalBeds}
          admissionRequests={admissionRequests}
          transfers={inpatientTransfers}
          patients={patients}
          doctorName={role === 'Doctor' ? roleCfg.userName : 'Dr. Elena Vance'}
          onUpdateAdmissions={setInpatientAdmissions}
          onUpdateBeds={setHospitalBeds}
          onUpdateRequests={setAdmissionRequests}
          onUpdateTransfers={setInpatientTransfers}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'billing') {
      return (
        <BillingView
          invoices={billingInvoices}
          payments={billingPayments}
          claims={billingClaims}
          patients={patients}
          onUpdateInvoices={setBillingInvoices}
          onUpdatePayments={setBillingPayments}
          onUpdateClaims={setBillingClaims}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'ai-assistant') {
      return (
        <AiAssistantView
          role={role}
          clinicianName={roleCfg.userName}
          patients={patients}
          labOrders={labOrders}
          prescriptions={ePrescriptions}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenPatientProfile={(patientId) => {
            setActiveModule('patients');
            setSelectedProfilePatientId(patientId);
            setPatientSubView('profile');
          }}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'reports') {
      return (
        <ReportsAnalyticsView
          role={role}
          clinicianName={roleCfg.userName}
          patientCountDelta={patients.length - INITIAL_PATIENTS.length}
          apptCountDelta={appointments.length - INITIAL_APPOINTMENTS.length}
          onGoDashboard={() => setActiveModule('dashboard')}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'user-management') {
      return (
        <UserManagementView
          role={role}
          actorName={roleCfg.userName}
          onGoDashboard={() => setActiveModule('dashboard')}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'settings') {
      return (
        <SettingsView
          role={role}
          actorName={roleCfg.userName}
          onGoDashboard={() => setActiveModule('dashboard')}
          onOpenUserManagement={() => setActiveModule('user-management')}
          onOpenIntegrations={() => setActiveModule('integrations')}
          onNotify={(msg) => setActionToast(msg)}
        />
      );
    }

    if (activeModule === 'dashboard') {
      return null;
    }

    const opModuleId = activeModule as OperationalModuleId;
    return (
      <OperationalModulesView
        moduleId={opModuleId}
        rows={operationalRows[opModuleId]}
        onUpdateRows={(modId, nextRows) =>
          setOperationalRows((prev) => ({ ...prev, [modId]: nextRows }))
        }
        onGoDashboard={() => setActiveModule('dashboard')}
        onNotify={(msg) => setActionToast(msg)}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((prev) => !prev)}
            aria-label="Open navigation sidebar"
            aria-expanded={mobileSidebarOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="w-8 h-8 rounded-md bg-light-primary flex items-center justify-center shadow-xs"
              aria-hidden="true"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9.5 4.5C9.5 3.94772 9.94772 3.5 10.5 3.5H13.5C14.0523 3.5 14.5 3.94772 14.5 4.5V9.5H19.5C20.0523 9.5 20.5 9.94772 20.5 10.5V13.5C20.5 14.0523 20.0523 14.5 19.5 14.5H14.5V19.5C14.5 20.0523 14.0523 20.5 13.5 20.5H10.5C9.94772 20.5 9.5 20.0523 9.5 19.5V14.5H4.5C3.94772 14.5 3.5 14.0523 3.5 13.5V10.5C3.5 9.94772 3.94772 9.5 4.5 9.5H9.5V4.5Z"
                  fill="#FFFFFF"
                />
                <circle cx="18" cy="6" r="2" fill="#CAD3FF" />
              </svg>
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface tracking-tight hidden sm:inline">
              MEDVEX
            </span>
          </button>
        </div>

        {/* Center: Global Search */}
        <div
          ref={searchContainerRef}
          className="relative flex-1 max-w-md hidden sm:block"
        >
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(Boolean(e.target.value.trim()));
            }}
            onFocus={() => {
              if (searchQuery.trim()) setSearchOpen(true);
            }}
            placeholder="Search patients, appointments, doctors, IDs..."
            aria-label="Global search"
            className="w-full pl-9 pr-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px] placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 transition-colors"
          />
          {searchOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-md p-2 z-40">
              <div className="px-2 py-1 text-[11px] font-medium text-light-on-surface-variant">
                Quick matches
              </div>
              <div className="flex flex-col gap-1">
                {searchMatches.length > 0 ? (
                  searchMatches.map((m) => (
                    <button
                      key={m.title}
                      type="button"
                      onClick={() => {
                        setActiveModule(m.targetModule);
                        setSelectedProfilePatientId(m.profileId ?? null);
                        setPatientSubView(m.profileId ? 'profile' : 'list');
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex flex-col text-left px-2.5 py-1.5 rounded hover:bg-light-surface-container-low cursor-pointer"
                    >
                      <span className="text-[12px] font-medium text-light-on-surface">
                        {m.title}
                      </span>
                      <span className="text-[11px] text-light-on-surface-variant">
                        {m.sub}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="px-2.5 py-2 text-[12px] text-light-on-surface-variant">
                    No matching clinical records.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Role Switcher, Notifications, Help, Profile, Logout */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden md:flex items-center">
            <label htmlFor="role-switcher" className="sr-only">
              Active User Role
            </label>
            <select
              id="role-switcher"
              value={role}
              onChange={(e) => setRole(e.target.value as MedvexRole)}
              aria-label="Switch user role"
              className="pl-2.5 pr-7 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[12px] font-medium focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            >
              {Object.keys(ROLE_CONFIG).map((roleName) => (
                <option key={roleName} value={roleName}>
                  {roleName}
                </option>
              ))}
            </select>
          </div>

          <div ref={notifContainerRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Open notifications"
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {notifUnread && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full bg-light-error"
                  aria-hidden="true"
                />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-md p-3 z-40">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-light-outline-variant">
                  <span className="font-title text-[14px] font-semibold text-light-on-surface">
                    Notifications
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifUnread(false);
                      setNotifOpen(false);
                    }}
                    className="text-[12px] font-medium text-light-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start gap-2.5 p-2 rounded bg-light-surface-container-low">
                    <ClipboardList
                      className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="text-[12px] font-medium text-light-on-surface">
                        Critical Lab Result
                      </span>
                      <span className="text-[12px] text-light-on-surface-variant">
                        Troponin I elevated for Patient #MV-4821.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded bg-light-surface-container-low">
                    <CalendarDays
                      className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="text-[12px] font-medium text-light-on-surface">
                        Upcoming Consultation
                      </span>
                      <span className="text-[12px] text-light-on-surface-variant">
                        Marcus Chen at 10:30 AM in Room 4B.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-2 rounded bg-light-surface-container-low">
                    <ShieldAlert
                      className="w-4 h-4 text-light-warning shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col">
                      <span className="text-[12px] font-medium text-light-on-surface">
                        Pending Staff Approval
                      </span>
                      <span className="text-[12px] text-light-on-surface-variant">
                        2 new clinician accounts awaiting review.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSupport}
            aria-label="Help and documentation"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface cursor-pointer"
          >
            <HelpCircle className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 pl-2 border-l border-light-outline-variant">
            <div
              className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center text-[12px] font-medium shrink-0"
              aria-hidden="true"
            >
              {roleCfg.initials}
            </div>
            <div className="hidden lg:flex flex-col">
              <span className="text-[12px] font-medium text-light-on-surface leading-tight">
                {roleCfg.userName}
              </span>
              <span className="text-[11px] text-light-on-surface-variant leading-tight">
                {role}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            aria-label="Log out of MEDVEX"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-on-error-container text-[12px] font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-20 bg-light-scrim/30 lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* Sidebar Navigation (All 16 MEDVEX Modules) */}
        <aside
          aria-label="Primary navigation"
          className={`fixed lg:sticky top-16 left-0 z-20 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between py-3 px-3 transition-all duration-150 h-[calc(100vh-4rem)] overflow-y-auto ${
            desktopCollapsed ? 'lg:w-[72px]' : 'lg:w-64'
          } w-64 ${
            mobileSidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex flex-col gap-2">
            {/* Premium HIMS Menu Header */}
            <div
              className={`hidden lg:flex items-center pb-2.5 mb-0.5 border-b border-light-outline-variant/75 ${
                desktopCollapsed ? 'justify-center' : 'justify-between px-1'
              }`}
            >
              {!desktopCollapsed && (
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-md bg-gradient-to-br from-light-primary to-light-primary-container text-light-on-primary shadow-xs flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Layers className="w-3.5 h-3.5" strokeWidth={2.2} />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-light-on-surface">
                    HIMS Menu
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setDesktopCollapsed((prev) => !prev)}
                aria-label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!desktopCollapsed}
                title={desktopCollapsed ? 'Expand HIMS Menu' : 'Collapse HIMS Menu'}
                className={`inline-flex items-center justify-center rounded-lg border border-light-primary/25 bg-light-primary/8 text-light-primary hover:bg-light-primary hover:text-light-on-primary hover:border-light-primary transition-all duration-150 cursor-pointer shadow-2xs ${
                  desktopCollapsed ? 'w-9 h-9' : 'w-7 h-7'
                }`}
              >
                {desktopCollapsed ? (
                  <ChevronsRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <ChevronsLeft className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                )}
              </button>
            </div>

            <nav className="flex flex-col gap-1">
              {SIDEBAR_MODULES.map((mod) => {
                const active = mod.id === activeModule;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    title={desktopCollapsed ? mod.label : undefined}
                    onClick={() => {
                      setActiveModule(mod.id);
                      setSelectedProfilePatientId(null);
                      setPatientSubView('list');
                      setMobileSidebarOpen(false);
                    }}
                    className={`group flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150 cursor-pointer text-left ${
                      active
                        ? 'bg-gradient-to-r from-light-primary to-light-primary-container text-light-on-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low/80 hover:text-light-on-surface'
                    } ${desktopCollapsed ? 'lg:justify-center lg:px-0 lg:py-1.5' : ''}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-light-surface-container-low text-light-secondary group-hover:bg-light-primary/12 group-hover:text-light-primary'
                      }`}
                    >
                      <SidebarModuleIcon id={mod.id} />
                    </span>
                    <span
                      className={`truncate ${desktopCollapsed ? 'lg:hidden' : ''}`}
                    >
                      {mod.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            className={`pt-4 mt-4 border-t border-light-outline-variant ${
              desktopCollapsed ? 'lg:hidden' : ''
            }`}
          >
            <button
              type="button"
              onClick={onBackHome}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer text-left"
            >
              View Public Landing Page
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 flex flex-col gap-6">
          {actionToast && (
            <div
              role="status"
              className="rounded border border-light-success/30 bg-light-success-container text-light-on-success-container px-4 py-2.5 flex items-center justify-between gap-3 text-[13px]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{actionToast}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionToast('')}
                className="text-[12px] font-medium hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeModule !== 'dashboard' ? (
            renderSecondaryModule()
          ) : (
            <>
              {/* Dashboard Header */}
              <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-headline text-[24px] sm:text-[30px] leading-[36px] font-semibold tracking-[-0.5px] text-light-on-surface">
                      Dashboard
                    </h1>
                    <span className="text-[12px] text-light-on-surface-variant">
                      · Facility MEDVEX-01
                    </span>
                  </div>
                  <p className="text-[14px] text-light-on-surface-variant">
                    Welcome back, {roleCfg.userName} · Thursday, Dec 3, 2026
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                    aria-label="Date range filter"
                    className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="today">Today (Dec 3)</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleRefreshDashboard}
                    aria-label="Refresh operational metrics"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-light-on-surface-variant" aria-hidden="true" />
                    <span>Refresh</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickAction(roleCfg.primaryAction)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{roleCfg.primaryAction}</span>
                  </button>
                </div>
              </section>

              {/* Role-Based Quick Actions Bar */}
              <section
                aria-label="Quick actions"
                className="flex flex-wrap items-center gap-2"
              >
                <span className="text-[12px] font-medium text-light-on-surface-variant mr-1">
                  Quick actions:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {roleCfg.actions.map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => handleQuickAction(act.label)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[12px] font-medium shadow-xs hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <QuickActionIcon icon={act.icon} />
                      <span>{act.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {viewState === 'error' && (
                <section className="rounded-md border border-light-error/30 bg-light-error-container text-light-on-error-container p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className="w-6 h-6 text-light-error shrink-0"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-1">
                      <h2 className="font-title text-[16px] font-semibold">
                        Unable to load hospital telemetry
                      </h2>
                      <p className="text-[14px]">
                        We could not retrieve live clinical metrics. Please check
                        your network connection and try again.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewState('default')}
                    className="px-4 py-2 rounded bg-light-error text-light-on-error text-[13px] font-medium shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </section>
              )}

              {viewState === 'empty' && (
                <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-12 flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-md bg-light-surface-container-low flex items-center justify-center text-light-primary">
                    <Inbox className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
                    No activity recorded for this range
                  </h2>
                  <p className="text-[14px] text-light-on-surface-variant max-w-md">
                    There are no scheduled appointments, admissions, or clinical
                    updates matching the selected date filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setViewState('default');
                      setDateRange('today');
                    }}
                    className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Reset to Today
                  </button>
                </section>
              )}

              {viewState === 'loading' && (
                <section
                  className="flex flex-col gap-6"
                  aria-busy="true"
                  aria-label="Loading dashboard"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="h-28 rounded-md bg-light-surface-container animate-pulse" />
                    <div className="h-28 rounded-md bg-light-surface-container animate-pulse" />
                    <div className="h-28 rounded-md bg-light-surface-container animate-pulse" />
                    <div className="h-28 rounded-md bg-light-surface-container animate-pulse" />
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    <div className="xl:col-span-8 h-72 rounded-md bg-light-surface-container animate-pulse" />
                    <div className="xl:col-span-4 h-72 rounded-md bg-light-surface-container animate-pulse" />
                  </div>
                </section>
              )}

              {viewState === 'default' && (
                <div className="flex flex-col gap-6">
                  {/* 3A. Key Statistics Cards */}
                  <section
                    aria-label="Key statistics"
                    className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
                  >
                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-light-on-surface-variant">
                          Total Patients
                        </span>
                        <span className="w-9 h-9 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center">
                          <Users className="w-5 h-5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-headline text-[30px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
                          {kpi.patients}
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                          <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {kpi.patientsDelta}
                        </span>
                      </div>
                    </article>

                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-light-on-surface-variant">
                          Today&apos;s Appointments
                        </span>
                        <span className="w-9 h-9 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center">
                          <CalendarDays className="w-5 h-5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-headline text-[30px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
                          {kpi.appointments}
                        </span>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                          <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {kpi.appointmentsDelta}
                        </span>
                      </div>
                    </article>

                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-light-on-surface-variant">
                          Available Doctors
                        </span>
                        <span className="w-9 h-9 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center">
                          <Stethoscope className="w-5 h-5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-headline text-[30px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
                          {kpi.doctors}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container text-[11px] font-medium tabular-nums">
                          On duty
                        </span>
                      </div>
                    </article>

                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-light-on-surface-variant">
                          Active Admissions
                        </span>
                        <span className="w-9 h-9 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center">
                          <BedDouble className="w-5 h-5" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-headline text-[30px] leading-[36px] font-semibold text-light-on-surface tabular-nums">
                          {kpi.admissions}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium tabular-nums">
                          {kpi.admissionsCap}
                        </span>
                      </div>
                    </article>
                  </section>

                  {/* Main Grid */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    <div className="xl:col-span-8 flex flex-col gap-4">
                      {/* 3B. Appointment Overview */}
                      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                              Appointment Overview
                            </h2>
                            <p className="text-[12px] text-light-on-surface-variant">
                              Today&apos;s scheduled clinical visits
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveModule('appointments')}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary hover:underline cursor-pointer whitespace-nowrap"
                          >
                            <span>View all appointments</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                                <th className="py-2.5 pr-4 font-medium">Patient</th>
                                <th className="py-2.5 pr-4 font-medium">Doctor</th>
                                <th className="py-2.5 pr-4 font-medium">Time</th>
                                <th className="py-2.5 font-medium">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-light-outline-variant text-[14px]">
                              {appointments.slice(0, 5).map((apt) => (
                                <tr
                                  key={apt.id}
                                  className="hover:bg-light-surface-container-low/40"
                                >
                                  <td className="py-3 pr-4 font-medium text-light-on-surface">
                                    <button
                                      type="button"
                                      onClick={() => setActiveModule('appointments')}
                                      className="text-left hover:text-light-primary hover:underline cursor-pointer"
                                    >
                                      {apt.patient}
                                    </button>
                                  </td>
                                  <td className="py-3 pr-4 text-light-on-surface-variant">
                                    {apt.doctor}
                                  </td>
                                  <td className="py-3 pr-4 text-light-on-surface tabular-nums">
                                    {apt.time}
                                  </td>
                                  <td className="py-3">
                                    <span
                                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getAppointmentBadgeClass(
                                        apt.status,
                                      )}`}
                                    >
                                      {apt.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>

                      {/* 3C. Patient Activity */}
                      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                              Patient Activity
                            </h2>
                            <p className="text-[12px] text-light-on-surface-variant">
                              Recently registered patients
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveModule('patients')}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary hover:underline cursor-pointer whitespace-nowrap"
                          >
                            <span>All patients</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                                <th className="py-2.5 pr-4 font-medium">
                                  Patient ID
                                </th>
                                <th className="py-2.5 pr-4 font-medium">Name</th>
                                <th className="py-2.5 pr-4 font-medium">
                                  Registered
                                </th>
                                <th className="py-2.5 pr-4 font-medium">
                                  Assigned Doctor
                                </th>
                                <th className="py-2.5 font-medium">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-light-outline-variant text-[14px]">
                              {patients.slice(0, 5).map((pt) => (
                                <tr
                                  key={pt.id}
                                  className="hover:bg-light-surface-container-low/40"
                                >
                                  <td className="py-3 pr-4 font-mono text-[13px] text-light-on-surface tabular-nums">
                                    {pt.id}
                                  </td>
                                  <td className="py-3 pr-4 font-medium text-light-on-surface">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActiveModule('patients');
                                        setSelectedProfilePatientId(pt.id);
                                        setPatientSubView('profile');
                                      }}
                                      className="text-left hover:text-light-primary hover:underline cursor-pointer"
                                    >
                                      {pt.name}
                                    </button>
                                  </td>
                                  <td className="py-3 pr-4 text-light-on-surface-variant tabular-nums">
                                    {pt.registered}
                                  </td>
                                  <td className="py-3 pr-4 text-light-on-surface-variant">
                                    {pt.doctor}
                                  </td>
                                  <td className="py-3">
                                    <span
                                      className={`px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getPatientBadgeClass(
                                        pt.status,
                                      )}`}
                                    >
                                      {pt.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    </div>

                    <div className="xl:col-span-4 flex flex-col gap-4">
                      {/* 3D. Hospital Operations */}
                      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-4">
                        <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                          Hospital Operations
                        </h2>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveModule('inpatient')}
                            className="p-3 rounded bg-light-surface-container-low hover:bg-light-surface-container transition-colors text-left flex flex-col gap-1 cursor-pointer"
                          >
                            <span className="text-[11px] font-medium text-light-on-surface-variant">
                              Available Beds
                            </span>
                            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
                              {liveAvailableBeds}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveModule('inpatient')}
                            className="p-3 rounded bg-light-surface-container-low hover:bg-light-surface-container transition-colors text-left flex flex-col gap-1 cursor-pointer"
                          >
                            <span className="text-[11px] font-medium text-light-on-surface-variant">
                              Occupied Beds
                            </span>
                            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-on-surface tabular-nums">
                              {liveOccupiedBeds}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveModule('lab-imaging')}
                            className="p-3 rounded bg-light-surface-container-low hover:bg-light-surface-container transition-colors text-left flex flex-col gap-1 cursor-pointer"
                          >
                            <span className="text-[11px] font-medium text-light-on-surface-variant">
                              Pending Labs
                            </span>
                            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-primary tabular-nums">
                              {livePendingLabs}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveModule('e-prescriptions')}
                            className="p-3 rounded bg-light-surface-container-low hover:bg-light-surface-container transition-colors text-left flex flex-col gap-1 cursor-pointer"
                          >
                            <span className="text-[11px] font-medium text-light-on-surface-variant">
                              Pending Rx
                            </span>
                            <span className="font-headline text-[24px] leading-[32px] font-semibold text-light-primary tabular-nums">
                              {livePendingRx}
                            </span>
                          </button>
                        </div>
                      </section>

                      {/* 3E. Notifications & Alerts */}
                      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-2">
                        <h2 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface mb-1">
                          Notifications &amp; Alerts
                        </h2>

                        <div className="flex items-start gap-2.5 p-3 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container">
                          <AlertTriangle
                            className="w-4 h-4 text-light-error shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col">
                            <span className="text-[12px] font-medium">
                              Clinical Alert
                            </span>
                            <span className="text-[12px]">
                              ICU Bed 4B vitals threshold triggered for #MV-4821.
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface">
                          <CalendarDays
                            className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col">
                            <span className="text-[12px] font-medium">
                              Upcoming Appointment
                            </span>
                            <span className="text-[12px] text-light-on-surface-variant">
                              Amara Okafor · Cardiology Follow-up in 15 mins.
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3 rounded border border-light-warning/30 bg-light-warning-container text-light-on-warning-container">
                          <FileText
                            className="w-4 h-4 text-light-warning shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col">
                            <span className="text-[12px] font-medium">
                              Administrative Task
                            </span>
                            <span className="text-[12px]">
                              2 staff onboarding requests awaiting sign-off.
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface">
                          <Info
                            className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col">
                            <span className="text-[12px] font-medium">
                              System Notice
                            </span>
                            <span className="text-[12px] text-light-on-surface-variant">
                              HL7 FHIR sync completed at 08:00 AM with 0 errors.
                            </span>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>

                  {/* 3F. Analytics Section */}
                  <section
                    aria-label="Analytics"
                    className="grid grid-cols-1 lg:grid-cols-3 gap-4"
                  >
                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                          Patient Registrations
                        </h3>
                        <span className="text-[12px] font-mono font-medium text-light-primary tabular-nums">
                          {chartSeries.regSummary}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 280 110"
                        className="w-full h-28"
                        role="img"
                        aria-label="Patient registration trend chart"
                      >
                        <line
                          x1="0"
                          y1="90"
                          x2="280"
                          y2="90"
                          stroke="#C4C5D7"
                          strokeWidth="1"
                        />
                        <line
                          x1="0"
                          y1="50"
                          x2="280"
                          y2="50"
                          stroke="#EDEDF9"
                          strokeWidth="1"
                        />
                        <polyline
                          fill="none"
                          stroke="#1D4ED8"
                          strokeWidth="2.5"
                          points={chartSeries.regPoints}
                        />
                        <circle cx="270" cy={chartSeries.regLastY} r="4" fill="#0037B0" />
                      </svg>
                      <div className="flex justify-between text-[11px] font-medium text-light-on-surface-variant tabular-nums">
                        {chartSeries.labels.map((lbl) => (
                          <span key={`reg-${lbl}`}>{lbl}</span>
                        ))}
                      </div>
                    </article>

                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                          Appointment Volume
                        </h3>
                        <span className="text-[12px] font-mono font-medium text-light-primary tabular-nums">
                          {chartSeries.volSummary}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 280 110"
                        className="w-full h-28"
                        role="img"
                        aria-label="Appointment statistics bar chart"
                      >
                        <line
                          x1="0"
                          y1="90"
                          x2="280"
                          y2="90"
                          stroke="#C4C5D7"
                          strokeWidth="1"
                        />
                        {chartSeries.bars.map((topY, idx) => {
                          const xPositions = [14, 54, 94, 134, 174, 214, 250];
                          const width = idx === 6 ? 20 : 24;
                          const height = Math.max(10, 90 - topY);
                          const fill =
                            idx === 3 ? '#0037B0' : idx >= 5 ? '#B0BEFE' : '#1D4ED8';
                          return (
                            <rect
                              key={`bar-${idx}`}
                              x={xPositions[idx]}
                              y={topY}
                              width={width}
                              height={height}
                              rx="4"
                              fill={fill}
                            />
                          );
                        })}
                      </svg>
                      <div className="flex justify-between text-[11px] font-medium text-light-on-surface-variant tabular-nums">
                        {chartSeries.labels.map((lbl) => (
                          <span key={`vol-${lbl}`}>{lbl}</span>
                        ))}
                      </div>
                    </article>

                    <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 shadow-xs flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                          Inpatient vs. Outpatient
                        </h3>
                        <span className="text-[12px] font-mono font-medium text-light-on-surface-variant tabular-nums">
                          {chartSeries.splitSummary}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 280 110"
                        className="w-full h-28"
                        role="img"
                        aria-label="Inpatient and outpatient activity chart"
                      >
                        <line
                          x1="0"
                          y1="90"
                          x2="280"
                          y2="90"
                          stroke="#C4C5D7"
                          strokeWidth="1"
                        />
                        {chartSeries.splitPairs.map(([inY, outY], idx) => {
                          const baseX = [16, 70, 124, 178, 232][idx];
                          return (
                            <g key={`pair-${idx}`}>
                              <rect
                                x={baseX}
                                y={inY}
                                width="12"
                                height={90 - inY}
                                rx="3"
                                fill="#0037B0"
                              />
                              <rect
                                x={baseX + 14}
                                y={outY}
                                width="12"
                                height={90 - outY}
                                rx="3"
                                fill="#B0BEFE"
                              />
                            </g>
                          );
                        })}
                      </svg>
                      <div className="flex items-center justify-between text-[11px] font-medium text-light-on-surface-variant">
                        <span>Inpatient (Primary)</span>
                        <span>Outpatient (Secondary)</span>
                      </div>
                    </article>
                  </section>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Quick Action Modal */}
      {activeActionModal && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-action-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveActionModal(null);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="quick-action-modal-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                {activeActionModal}
              </h2>
              <button
                type="button"
                onClick={() => setActiveActionModal(null)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="flex flex-col gap-3 text-[13px]">
              <div>
                <label
                  htmlFor="qa-patient-name"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Patient Full Name *
                </label>
                <input
                  id="qa-patient-name"
                  type="text"
                  value={formPrimary}
                  onChange={(e) => setFormPrimary(e.target.value)}
                  placeholder="e.g. Jordan Mercer"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="qa-doctor"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Assigned Clinician
                </label>
                <select
                  id="qa-doctor"
                  value={formSecondary}
                  onChange={(e) => setFormSecondary(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option>Dr. Elena Vance</option>
                  <option>Dr. Julian Brooks</option>
                  <option>Dr. Priya Nair</option>
                </select>
              </div>

              {activeActionModal === 'Book Appointment' && (
                <div>
                  <label
                    htmlFor="qa-time"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Appointment Time
                  </label>
                  <input
                    id="qa-time"
                    type="text"
                    value={formTimeOrDept}
                    onChange={(e) => setFormTimeOrDept(e.target.value)}
                    placeholder="02:30 PM"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              )}

              {activeActionModal === 'Register Patient' && (
                <div>
                  <label
                    htmlFor="qa-status"
                    className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                  >
                    Care Setting
                  </label>
                  <select
                    id="qa-status"
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(
                        e.target.value as 'Outpatient' | 'Inpatient' | 'Observation',
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="Outpatient">Outpatient</option>
                    <option value="Inpatient">Inpatient</option>
                    <option value="Observation">Observation</option>
                  </select>
                </div>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
                >
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setActiveActionModal(null)}
                  className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
