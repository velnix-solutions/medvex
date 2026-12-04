import { useEffect, useState } from 'react';
import {
  Activity,
  BedDouble,
  CalendarCheck,
  CalendarRange,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FlaskConical,
  Lock,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { MedvexRole } from '../../data/dashboardData';
import {
  ANALYTICS_CATEGORIES,
  buildAiOperationalInsights,
  computeLiveAnalyticsForRange,
  filterReportLibrary,
  getRoleAnalyticsScope,
  INITIAL_REPORT_LIBRARY,
  reportsToCsv,
  type AnalyticsCategory,
  type ExportFormat,
  type ReportLibraryItem,
  type ReportingDateRange,
} from '../../utils/reportsAnalytics';

interface ReportsAnalyticsViewProps {
  role: MedvexRole;
  clinicianName: string;
  patientCountDelta: number;
  apptCountDelta: number;
  onGoDashboard: () => void;
  onNotify: (message: string) => void;
}

export function ReportsAnalyticsView({
  role,
  clinicianName,
  patientCountDelta,
  apptCountDelta,
  onGoDashboard,
  onNotify,
}: ReportsAnalyticsViewProps) {
  const [dateRange, setDateRange] = useState<ReportingDateRange>('30d');
  const [activeCategory, setActiveCategory] =
    useState<AnalyticsCategory>('overview');

  const [reports, setReports] = useState<ReportLibraryItem[]>(
    INITIAL_REPORT_LIBRARY,
  );
  const [searchInput, setSearchInput] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [appliedFilter, setAppliedFilter] = useState({
    query: '',
    category: 'all',
    department: 'all',
  });

  const [hoveredTip, setHoveredTip] = useState<string | null>(null);
  const [aiRefreshing, setAiRefreshing] = useState(false);
  const [aiApprovalStatus, setAiApprovalStatus] = useState('Unapproved summary');

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportReportTarget, setExportReportTarget] = useState(
    'Hospital Performance Summary',
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>('PDF');
  const [includeSnapshots, setIncludeSnapshots] = useState(true);

  const [detailModalReport, setDetailModalReport] =
    useState<ReportLibraryItem | null>(null);

  const roleScope = getRoleAnalyticsScope(role);
  const analyticsData = computeLiveAnalyticsForRange(dateRange, {
    patientCountDelta,
    apptCountDelta,
  });
  const aiInsights = buildAiOperationalInsights(analyticsData);

  const visibleReports = filterReportLibrary(reports, appliedFilter);

  useEffect(() => {
    if (!exportModalOpen && !detailModalReport) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportModalOpen(false);
        setDetailModalReport(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [exportModalOpen, detailModalReport]);

  const handleApplyFilters = () => {
    setAppliedFilter({
      query: searchInput,
      category: categoryFilter,
      department: departmentFilter,
    });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setCategoryFilter('all');
    setDepartmentFilter('all');
    setAppliedFilter({ query: '', category: 'all', department: 'all' });
    setActiveCategory('overview');
  };

  const handleGenerateReport = (report: ReportLibraryItem) => {
    if (report.financialOnly && !roleScope.allowFinancial) {
      onNotify(
        `${report.name} is restricted for your current role (${role}).`,
      );
      return;
    }
    setReports((prev) =>
      prev.map((r) =>
        r.id === report.id ? { ...r, updated: 'Dec 03, 2026 (Just now)' } : r,
      ),
    );
    onNotify(
      `${report.name} generated for ${analyticsData.rangeLabel} (${analyticsData.periodPill}).`,
    );
  };

  const handleConfirmExport = () => {
    const matchedSingleReport = reports.find(
      (r) => r.name === exportReportTarget,
    );
    const targetReports = matchedSingleReport
      ? [matchedSingleReport]
      : visibleReports.length > 0
        ? visibleReports
        : reports;

    if (exportFormat === 'CSV') {
      const csvContent = reportsToCsv(
        targetReports,
        analyticsData.periodPill,
        roleScope.allowFinancial,
      );
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `medvex-${exportReportTarget
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    setExportModalOpen(false);
    onNotify(
      `${exportReportTarget} exported as ${exportFormat}${
        includeSnapshots ? ' with aggregated summaries' : ''
      }.`,
    );
  };

  const handleRefreshAi = () => {
    setAiRefreshing(true);
    window.setTimeout(() => {
      setAiRefreshing(false);
      setAiApprovalStatus('Unapproved summary');
      onNotify(
        `AI operational insights refreshed for ${analyticsData.rangeLabel}.`,
      );
    }, 400);
  };

  const lineApptPoints = analyticsData.monthlyPoints
    .map((p) => `${p.x},${p.yAppt}`)
    .join(' ');
  const lineRegPoints = analyticsData.monthlyPoints
    .map((p) => `${p.x},${p.yReg}`)
    .join(' ');
  const areaApptPoints = `${lineApptPoints} 395,145 55,145`;
  const lastPoint =
    analyticsData.monthlyPoints[analyticsData.monthlyPoints.length - 1];

  const showMixCard =
    activeCategory === 'overview' ||
    activeCategory === 'patient' ||
    activeCategory === 'appointment';
  const showInpatientCard =
    activeCategory === 'overview' ||
    activeCategory === 'inpatient' ||
    activeCategory === 'clinical';
  const showPharmacyLabCard =
    activeCategory === 'overview' ||
    activeCategory === 'pharmacy' ||
    activeCategory === 'laboratory';
  const showFinancialCard =
    activeCategory === 'overview' || activeCategory === 'financial';

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <section className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-[12px] text-light-on-surface-variant">
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface font-medium">
              Reports &amp; Analytics
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] sm:text-[30px] leading-[36px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Reports &amp; Analytics
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-[11px] font-medium text-light-on-surface-variant tabular-nums">
              <CalendarRange className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{analyticsData.periodPill}</span>
            </span>
          </div>
          <p className="text-[14px] text-light-on-surface-variant">
            Monitor hospital performance and operational insights
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value as ReportingDateRange);
              setHoveredTip(null);
            }}
            aria-label="Select reporting date range"
            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[13px] font-medium text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
          >
            <option value="30d">Last 30 Days (Nov 03 – Dec 03)</option>
            <option value="7d">Last 7 Days (Nov 26 – Dec 03)</option>
            <option value="q4">Q4 2026 (Oct 01 – Dec 03)</option>
            <option value="ytd">Year to Date (Jan 01 – Dec 03)</option>
          </select>

          <button
            type="button"
            disabled={!roleScope.allowOperationalView}
            onClick={() => {
              setExportReportTarget('Hospital Performance Summary');
              setExportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium shadow-xs hover:bg-light-primary-container transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export Report</span>
          </button>
        </div>
      </section>

      {/* Role-Based Access Scope Notice */}
      <div
        role={roleScope.allowOperationalView ? undefined : 'alert'}
        className={`rounded-md border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
          roleScope.allowOperationalView
            ? 'border-light-outline-variant bg-light-surface-container-low'
            : 'border-light-warning bg-light-warning-container/60 text-light-on-warning-container'
        }`}
      >
        <div className="flex items-center gap-2 text-[12px]">
          {roleScope.allowOperationalView ? (
            <ShieldCheck
              className="w-4 h-4 text-light-primary shrink-0"
              aria-hidden="true"
            />
          ) : (
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span
            className={
              roleScope.allowOperationalView
                ? 'text-light-on-surface-variant'
                : 'font-medium'
            }
          >
            {roleScope.bannerText}
          </span>
        </div>
        {roleScope.allowOperationalView && (
          <span className="text-[11px] font-medium text-light-on-surface-variant">
            Aggregated Data · HIPAA Safe
          </span>
        )}
      </div>

      {roleScope.allowOperationalView && (
        <>
          {/* 6 KPI Summary Cards */}
          <section
            aria-label="Key Performance Indicators"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {/* KPI 1: Total Patients */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Total Patients
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                  {analyticsData.kpis.totalPatients}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{analyticsData.kpis.patientsDelta}</span>
                </span>
              </div>
              <p className="text-[12px] text-light-on-surface-variant">
                {analyticsData.kpis.patientsSub}
              </p>
            </article>

            {/* KPI 2: Total Appointments */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Total Appointments
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <CalendarCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                  {analyticsData.kpis.totalAppointments}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{analyticsData.kpis.apptsDelta}</span>
                </span>
              </div>
              <p className="text-[12px] text-light-on-surface-variant">
                {analyticsData.kpis.apptsSub}
              </p>
            </article>

            {/* KPI 3: Patient Admissions */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Patient Admissions
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Activity className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                  {analyticsData.kpis.admissions}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums ${
                    analyticsData.kpis.admissionsPositive
                      ? 'bg-light-success-container text-light-on-success-container'
                      : 'bg-light-warning-container text-light-on-warning-container'
                  }`}
                >
                  {analyticsData.kpis.admissionsPositive ? (
                    <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{analyticsData.kpis.admissionsDelta}</span>
                </span>
              </div>
              <p className="text-[12px] text-light-on-surface-variant">
                {analyticsData.kpis.admissionsSub}
              </p>
            </article>

            {/* KPI 4: Average Length of Stay */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Average Length of Stay
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <BedDouble className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                  {analyticsData.kpis.alos}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                  <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{analyticsData.kpis.alosDelta}</span>
                </span>
              </div>
              <p className="text-[12px] text-light-on-surface-variant">
                {analyticsData.kpis.alosSub}
              </p>
            </article>

            {/* KPI 5: Appointment Completion Rate */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Appointment Completion Rate
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                  {analyticsData.kpis.completionRate}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{analyticsData.kpis.completionDelta}</span>
                </span>
              </div>
              <p className="text-[12px] text-light-on-surface-variant">
                {analyticsData.kpis.completionSub}
              </p>
            </article>

            {/* KPI 6: Hospital Revenue (Role-gated) */}
            <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-light-on-surface-variant">
                  Hospital Revenue
                </span>
                <span
                  className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center"
                  aria-hidden="true"
                >
                  <Wallet className="w-4 h-4" />
                </span>
              </div>
              {roleScope.allowFinancial ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums">
                      {analyticsData.kpis.revenue}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-[11px] font-medium tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{analyticsData.kpis.revenueDelta}</span>
                    </span>
                  </div>
                  <p className="text-[12px] text-light-on-surface-variant">
                    {analyticsData.kpis.revenueSub}
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-2 py-2 text-[12px] text-light-on-surface-variant">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Restricted for current role permissions</span>
                </div>
              )}
            </article>
          </section>

          {/* Category Tabs */}
          <div
            role="tablist"
            aria-label="Analytics Categories"
            className="flex flex-wrap items-center gap-1.5 border-b border-light-outline-variant pb-2"
          >
            {ANALYTICS_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Main Grid: Left Analytics + Report Library (8 cols) | Right AI Insights Panel (4 cols) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* LEFT COLUMN */}
            <div className="xl:col-span-8 flex flex-col gap-4">
              {/* Primary Visualizations Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Chart 1: Line Chart (Monthly Patient & Appointment Trends) */}
                <section
                  aria-label="Monthly Activity Trends"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
                >
                  <div className="flex flex-col gap-1.5">
                    <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                      Patient &amp; Appointment Trends
                    </h2>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[12px] text-light-on-surface-variant">
                        {analyticsData.rangeLabel} · {analyticsData.periodPill}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] font-medium">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-light-primary" />
                          Appointments
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-light-secondary" />
                          Registrations
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <svg
                      viewBox="0 0 420 175"
                      className="w-full h-44"
                      role="img"
                      aria-label="Line chart showing appointments and patient registrations"
                    >
                      <line x1="40" y1="20" x2="405" y2="20" stroke="#E2E1ED" strokeWidth="1" />
                      <line x1="40" y1="55" x2="405" y2="55" stroke="#E2E1ED" strokeWidth="1" />
                      <line x1="40" y1="90" x2="405" y2="90" stroke="#E2E1ED" strokeWidth="1" />
                      <line x1="40" y1="125" x2="405" y2="125" stroke="#E2E1ED" strokeWidth="1" />
                      <line x1="40" y1="145" x2="405" y2="145" stroke="#C4C5D7" strokeWidth="1" />
                      <text x="34" y="24" textAnchor="end" fill="#434655" fontSize="10">
                        {dateRange === '7d' ? '200' : '4k'}
                      </text>
                      <text x="34" y="59" textAnchor="end" fill="#434655" fontSize="10">
                        {dateRange === '7d' ? '150' : '3k'}
                      </text>
                      <text x="34" y="94" textAnchor="end" fill="#434655" fontSize="10">
                        {dateRange === '7d' ? '100' : '2k'}
                      </text>
                      <text x="34" y="129" textAnchor="end" fill="#434655" fontSize="10">
                        {dateRange === '7d' ? '50' : '1k'}
                      </text>

                      {analyticsData.monthlyPoints.map((pt) => (
                        <text
                          key={pt.month}
                          x={pt.x}
                          y="163"
                          textAnchor="middle"
                          fill="#434655"
                          fontSize="10"
                        >
                          {pt.month}
                        </text>
                      ))}

                      <polygon
                        points={areaApptPoints}
                        fill="#0037B0"
                        fillOpacity="0.08"
                      />
                      <polyline
                        fill="none"
                        stroke="#0037B0"
                        strokeWidth="2.5"
                        points={lineApptPoints}
                      />
                      <polyline
                        fill="none"
                        stroke="#4D5B94"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                        points={lineRegPoints}
                      />

                      {analyticsData.monthlyPoints.map((pt, idx) => {
                        const isLast =
                          idx === analyticsData.monthlyPoints.length - 1;
                        return (
                          <circle
                            key={`pt-${pt.month}`}
                            cx={pt.x}
                            cy={pt.yAppt}
                            r={isLast ? 4.5 : 4}
                            fill={isLast ? '#1D4ED8' : '#0037B0'}
                            stroke={isLast ? '#FFFFFF' : undefined}
                            strokeWidth={isLast ? 1.5 : undefined}
                            className="cursor-pointer"
                            onMouseEnter={() => setHoveredTip(pt.tip)}
                            onClick={() => setHoveredTip(pt.tip)}
                          >
                            <title>{pt.tip}</title>
                          </circle>
                        );
                      })}
                    </svg>
                    <p className="text-[12px] text-light-on-surface-variant mt-1 tabular-nums">
                      {hoveredTip ??
                        `Hover a point to inspect totals · ${lastPoint.tip}`}
                    </p>
                  </div>
                </section>

                {/* Chart 2: Department Comparison Bar Chart */}
                <section
                  aria-label="Department Volume Comparison"
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                        Department Activity
                      </h2>
                      <p className="text-[12px] text-light-on-surface-variant">
                        Completed encounters · {analyticsData.periodPill}
                      </p>
                    </div>
                    <span className="text-[11px] font-medium text-light-on-surface-variant shrink-0">
                      5 Depts
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {analyticsData.departmentActivity.map((dept) => (
                      <div key={dept.department} className="flex flex-col gap-1">
                        <div className="flex justify-between text-[12px] font-medium">
                          <span>{dept.department}</span>
                          <span className="tabular-nums text-light-on-surface-variant">
                            {dept.encounters.toLocaleString('en-US')} encounters (
                            {dept.pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-light-surface-container">
                          <div
                            className={`h-2.5 rounded-full ${dept.barColorClass}`}
                            style={{ width: `${dept.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Domain Analytics Summaries */}
              <section
                aria-label="Domain Analytics Summaries"
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {showMixCard && (
                  <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                      <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                        Patient &amp; Appointment Mix
                      </h3>
                      <span className="text-[11px] font-medium text-light-on-surface-variant shrink-0">
                        Aggregated
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-24 h-24 shrink-0"
                        role="img"
                        aria-label={`Appointment status donut chart: ${analyticsData.mix.completionPct} completed`}
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#E8E7F3"
                          strokeWidth="14"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#0037B0"
                          strokeWidth="14"
                          strokeDasharray="218 239"
                          strokeDashoffset="0"
                          transform="rotate(-90 50 50)"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#904D00"
                          strokeWidth="14"
                          strokeDasharray="13 239"
                          strokeDashoffset="-218"
                          transform="rotate(-90 50 50)"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#BA1A1A"
                          strokeWidth="14"
                          strokeDasharray="8 239"
                          strokeDashoffset="-231"
                          transform="rotate(-90 50 50)"
                        />
                        <text
                          x="50"
                          y="54"
                          textAnchor="middle"
                          fill="#1A1B23"
                          fontSize="14"
                          fontWeight="700"
                        >
                          {analyticsData.mix.completionPct}
                        </text>
                      </svg>
                      <div className="flex-1 flex flex-col gap-1.5 text-[12px]">
                        <div className="flex justify-between">
                          <span className="text-light-on-surface-variant">
                            New vs Returning
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.mix.newVsReturning}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-light-on-surface-variant">
                            Completed Visits
                          </span>
                          <span className="font-medium tabular-nums text-light-success">
                            {analyticsData.mix.completedVisits}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-light-on-surface-variant">
                            Cancelled / No-Show
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.mix.cancelledNoShow}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-light-on-surface-variant">
                            Active Patients
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.mix.activePatients}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                )}

                {showInpatientCard && (
                  <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                      <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                        Inpatient &amp; Clinical Ops
                      </h3>
                      <span className="px-2 py-0.5 rounded bg-light-warning-container text-light-on-warning-container text-[11px] font-medium tabular-nums shrink-0">
                        {analyticsData.inpatientOps.occupancyPct}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-[12px]">
                        <span className="text-light-on-surface-variant">
                          {analyticsData.inpatientOps.occupiedLabel}
                        </span>
                        <span className="font-medium tabular-nums">
                          {analyticsData.inpatientOps.availableLabel}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container">
                        <div
                          className="h-2.5 rounded-full bg-light-warning"
                          style={{
                            width: `${analyticsData.inpatientOps.occupancyWidthPct}%`,
                          }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 text-[12px]">
                        <div className="rounded bg-light-surface-container-low p-2">
                          <span className="block text-light-on-surface-variant">
                            Clinical Notes Signed
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.inpatientOps.notesSigned}
                          </span>
                        </div>
                        <div className="rounded bg-light-surface-container-low p-2">
                          <span className="block text-light-on-surface-variant">
                            Discharges ({analyticsData.rangeLabel})
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.inpatientOps.discharges}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                )}

                {showPharmacyLabCard && (
                  <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                      <div className="flex items-center gap-1.5">
                        <FlaskConical
                          className="w-4 h-4 text-light-primary"
                          aria-hidden="true"
                        />
                        <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                          Pharmacy &amp; Laboratory
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-light-error-container text-light-on-error-container text-[11px] font-medium tabular-nums shrink-0">
                        {analyticsData.pharmacyLab.lowStockBadge}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[12px]">
                      <div className="rounded bg-light-surface-container-low p-2.5">
                        <span className="block text-light-on-surface-variant">
                          Rx Dispensed / Pending
                        </span>
                        <span className="font-medium tabular-nums">
                          {analyticsData.pharmacyLab.rxDispensedPending}
                        </span>
                      </div>
                      <div className="rounded bg-light-surface-container-low p-2.5">
                        <span className="block text-light-on-surface-variant">
                          Inventory Adequacy
                        </span>
                        <span className="font-medium tabular-nums">
                          {analyticsData.pharmacyLab.inventoryAdequacy}
                        </span>
                      </div>
                      <div className="rounded bg-light-surface-container-low p-2.5">
                        <span className="block text-light-on-surface-variant">
                          Lab Requests (Done / Open)
                        </span>
                        <span className="font-medium tabular-nums">
                          {analyticsData.pharmacyLab.labDoneOpen}
                        </span>
                      </div>
                      <div className="rounded bg-light-surface-container-low p-2.5">
                        <span className="block text-light-on-surface-variant">
                          Avg Lab Turnaround
                        </span>
                        <span className="font-medium tabular-nums">
                          {analyticsData.pharmacyLab.avgLabTurnaround}
                        </span>
                      </div>
                    </div>
                  </article>
                )}

                {showFinancialCard && (
                  <article className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                      <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                        Financial Performance
                      </h3>
                      <span className="text-[11px] font-medium text-light-on-surface-variant shrink-0">
                        {analyticsData.periodPill}
                      </span>
                    </div>
                    {roleScope.allowFinancial ? (
                      <div className="grid grid-cols-2 gap-2 text-[12px]">
                        <div className="rounded bg-light-surface-container-low p-2.5">
                          <span className="block text-light-on-surface-variant">
                            Paid Invoices
                          </span>
                          <span className="font-medium tabular-nums text-light-success">
                            {analyticsData.financial.paidInvoices}
                          </span>
                        </div>
                        <div className="rounded bg-light-surface-container-low p-2.5">
                          <span className="block text-light-on-surface-variant">
                            Outstanding / Pending
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.financial.outstandingInvoices}
                          </span>
                        </div>
                        <div className="col-span-2 rounded bg-light-surface-container-low p-2.5 flex items-center justify-between">
                          <span className="text-light-on-surface-variant">
                            {analyticsData.financial.topDept}
                          </span>
                          <span className="font-medium tabular-nums">
                            {analyticsData.financial.topDeptAmount}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 py-4 text-[12px] text-light-on-surface-variant">
                        <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          Financial breakdown is restricted for your active role.
                        </span>
                      </div>
                    )}
                  </article>
                )}
              </section>

              {/* Report Library + Search & Dynamic Filters */}
              <section
                aria-label="Report Library"
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet
                      className="w-4 h-4 text-light-primary"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                        Report Library
                      </h2>
                      <p className="text-[12px] text-light-on-surface-variant">
                        Search, filter, generate, and export structured hospital
                        reports
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-light-on-surface-variant tabular-nums">
                    {visibleReports.length} report
                    {visibleReports.length === 1 ? '' : 's'} available
                  </span>
                </div>

                {/* Search & Filter Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => {
                      const nextQ = e.target.value;
                      setSearchInput(nextQ);
                      setAppliedFilter((prev) => ({ ...prev, query: nextQ }));
                    }}
                    placeholder="Search report name..."
                    aria-label="Search report name"
                    className="flex-1 min-w-[160px] px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filter by report category"
                    className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-medium focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="all">All Categories</option>
                    <option value="patient">Patient</option>
                    <option value="appointment">Appointment</option>
                    <option value="inpatient">Inpatient</option>
                    <option value="financial">Financial</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="laboratory">Laboratory</option>
                    <option value="clinical">Clinical / Doctor</option>
                  </select>
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    aria-label="Filter by department"
                    className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[12px] font-medium focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                  >
                    <option value="all">All Departments</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Pharmacy">Pharmacy</option>
                  </select>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleApplyFilters}
                      className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                    >
                      Apply Filters
                    </button>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Report Library Table */}
                {visibleReports.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-light-outline-variant text-[11px] font-medium text-light-on-surface-variant">
                          <th className="py-2 px-2.5">Report Name</th>
                          <th className="py-2 px-2.5">Description</th>
                          <th className="py-2 px-2.5">Updated</th>
                          <th className="py-2 px-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant text-[13px]">
                        {visibleReports.map((report) => {
                          const isFinLocked = Boolean(
                            report.financialOnly && !roleScope.allowFinancial,
                          );
                          return (
                            <tr key={report.id}>
                              <td className="py-2.5 px-2.5 font-medium text-light-on-surface">
                                <div className="flex items-center gap-1.5">
                                  <span>{report.name}</span>
                                  {isFinLocked && (
                                    <Lock
                                      className="w-3.5 h-3.5 text-light-on-surface-variant"
                                      aria-label="Restricted for current role"
                                    />
                                  )}
                                </div>
                              </td>
                              <td className="py-2.5 px-2.5 text-light-on-surface-variant">
                                {report.description}
                              </td>
                              <td className="py-2.5 px-2.5 tabular-nums text-light-on-surface-variant whitespace-nowrap">
                                {report.updated}
                              </td>
                              <td className="py-2.5 px-2.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    aria-label={`View ${report.name}`}
                                    onClick={() => {
                                      if (isFinLocked) {
                                        onNotify(
                                          `${report.name} is restricted for your current role (${role}).`,
                                        );
                                        return;
                                      }
                                      setDetailModalReport(report);
                                    }}
                                    className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Generate ${report.name}`}
                                    onClick={() => handleGenerateReport(report)}
                                    className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                                  >
                                    Generate
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="py-6 text-center flex flex-col items-center gap-2">
                    <p className="text-[13px] text-light-on-surface-variant">
                      No matching reports found. Try clearing your search or category
                      filter.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* RIGHT COLUMN: AI Operational Insights Panel */}
            <aside
              aria-label="AI Insights Panel"
              className="xl:col-span-4 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2 border-b border-light-outline-variant pb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-8 h-8 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-title text-[15px] font-semibold text-light-on-surface">
                      AI Operational Insights
                    </h2>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-light-warning-container text-light-on-warning-container text-[11px] font-medium">
                      AI-Generated · Requires Review
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={aiRefreshing}
                  onClick={handleRefreshAi}
                  className="px-2.5 py-1 rounded border border-light-outline-variant text-[12px] font-medium hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  Refresh
                </button>
              </div>

              {aiRefreshing ? (
                <div
                  className="py-6 text-center text-[12px] text-light-on-surface-variant"
                  aria-busy="true"
                >
                  Analyzing aggregated hospital metrics...
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {aiInsights.map((insight) => (
                    <div
                      key={insight.id}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-light-on-surface">
                          {insight.title}
                        </span>
                        <span
                          className={`text-[11px] font-medium tabular-nums shrink-0 ${
                            insight.metricTone === 'success'
                              ? 'text-light-success'
                              : insight.metricTone === 'warning'
                                ? 'text-light-warning'
                                : 'text-light-on-surface-variant'
                          }`}
                        >
                          {insight.metricLabel}
                        </span>
                      </div>
                      <p className="text-[12px] text-light-on-surface-variant leading-relaxed">
                        {insight.summaryPrefix}{' '}
                        <strong>{insight.uncertaintyBold}</strong>{' '}
                        {insight.uncertaintyDetail}
                      </p>
                      <span className="text-[11px] font-medium text-light-primary">
                        {insight.source}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
                <span className="text-[12px] text-light-on-surface-variant">
                  {aiApprovalStatus}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAiApprovalStatus(
                      `Approved by ${clinicianName} · Ready to share`,
                    );
                    onNotify(
                      'AI operational summary approved for authorized sharing.',
                    );
                  }}
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container whitespace-nowrap cursor-pointer"
                >
                  Approve for Sharing
                </button>
              </div>
            </aside>
          </div>
        </>
      )}

      {/* Export Report Modal */}
      {exportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExportModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h2
                id="export-modal-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                Export Hospital Report
              </h2>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                aria-label="Close export modal"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2 text-[13px]">
              <div>
                <span className="text-light-on-surface-variant">Report:</span>{' '}
                <strong>{exportReportTarget}</strong>
              </div>
              <div>
                <span className="text-light-on-surface-variant">Generated:</span>{' '}
                <span className="tabular-nums">Dec 03, 2026</span> ·{' '}
                <span>{analyticsData.rangeLabel}</span>
              </div>
              <div>
                <label
                  htmlFor="export-format-select"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  Export Format
                </label>
                <select
                  id="export-format-select"
                  value={exportFormat}
                  onChange={(e) =>
                    setExportFormat(e.target.value as ExportFormat)
                  }
                  className="w-full px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-[13px] font-medium focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                >
                  <option value="PDF">PDF Document (.pdf)</option>
                  <option value="Excel">Excel Workbook (.xlsx)</option>
                  <option value="CSV">CSV Data Table (.csv)</option>
                </select>
              </div>
              <label className="inline-flex items-center gap-2 pt-1 text-[12px] text-light-on-surface-variant">
                <input
                  type="checkbox"
                  checked={includeSnapshots}
                  onChange={(e) => setIncludeSnapshots(e.target.checked)}
                  className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                />
                <span>
                  Include data summary, chart snapshots &amp; table rows
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="px-3.5 py-1.5 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmExport}
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Download Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Detail Modal */}
      {detailModalReport && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailModalReport(null);
          }}
        >
          <div className="w-full max-w-lg rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h2
                id="detail-modal-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                {detailModalReport.name}
              </h2>
              <button
                type="button"
                onClick={() => setDetailModalReport(null)}
                aria-label="Close report preview"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-[12px] text-light-on-surface-variant">
              Aggregated operational summary · {analyticsData.periodPill}
            </p>

            <div className="rounded bg-light-surface-container-low p-3 text-[13px] flex flex-col gap-1.5 tabular-nums">
              <div className="flex justify-between">
                <span>Total Records Analyzed</span>
                <strong>
                  {detailModalReport.recordsAnalyzed.toLocaleString('en-US')}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Completion / SLA Attainment</span>
                <strong>{detailModalReport.slaAttainment}</strong>
              </div>
              <div className="flex justify-between">
                <span>Identifiable Patient Fields</span>
                <strong>Redacted (Aggregated)</strong>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setDetailModalReport(null)}
                className="px-3.5 py-1.5 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetName = detailModalReport.name;
                  setDetailModalReport(null);
                  setExportReportTarget(targetName);
                  setExportModalOpen(true);
                }}
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Export This Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
