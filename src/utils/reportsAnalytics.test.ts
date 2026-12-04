import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAiOperationalInsights,
  computeLiveAnalyticsForRange,
  filterReportLibrary,
  getRoleAnalyticsScope,
  INITIAL_REPORT_LIBRARY,
  reportsToCsv,
} from './reportsAnalytics';

test('getRoleAnalyticsScope allows financial metrics only for Hospital Administrator and System Administrator', () => {
  assert.equal(getRoleAnalyticsScope('Hospital Administrator').allowFinancial, true);
  assert.equal(getRoleAnalyticsScope('System Administrator').allowFinancial, true);
  assert.equal(getRoleAnalyticsScope('Doctor').allowFinancial, false);
  assert.equal(getRoleAnalyticsScope('Doctor').allowOperationalView, true);
  assert.equal(getRoleAnalyticsScope('Nurse').allowFinancial, false);
  assert.equal(getRoleAnalyticsScope('Patient').allowOperationalView, false);
});

test('computeLiveAnalyticsForRange returns accurate 30d baseline and distinct 7d / ytd ranges', () => {
  const baseline = computeLiveAnalyticsForRange('30d');
  assert.equal(baseline.kpis.totalPatients, '14,820');
  assert.equal(baseline.kpis.totalAppointments, '3,412');
  assert.equal(baseline.kpis.revenue, '$1,284,500');
  assert.equal(baseline.departmentActivity.length, 5);

  const weekly = computeLiveAnalyticsForRange('7d', { patientCountDelta: 2, apptCountDelta: 3 });
  assert.equal(weekly.periodPill, 'Nov 26 – Dec 03, 2026');
  assert.equal(weekly.kpis.totalPatients, '14,822');
  assert.equal(weekly.kpis.totalAppointments, '845');

  const ytd = computeLiveAnalyticsForRange('ytd');
  assert.equal(ytd.kpis.revenue, '$14,680,200');
});

test('filterReportLibrary filters by query, category, and department', () => {
  const all = filterReportLibrary(INITIAL_REPORT_LIBRARY, {
    query: '',
    category: 'all',
    department: 'all',
  });
  assert.equal(all.length, 7);

  const labOnly = filterReportLibrary(INITIAL_REPORT_LIBRARY, {
    query: 'lab',
    category: 'laboratory',
    department: 'Laboratory',
  });
  assert.equal(labOnly.length, 1);
  assert.equal(labOnly[0].name, 'Laboratory Report');

  const empty = filterReportLibrary(INITIAL_REPORT_LIBRARY, {
    query: 'nonexistent',
    category: 'all',
    department: 'all',
  });
  assert.equal(empty.length, 0);
});

test('reportsToCsv redacts financial values when role lacks financial access', () => {
  const restrictedCsv = reportsToCsv(INITIAL_REPORT_LIBRARY, 'Last 30 Days', false);
  assert.match(restrictedCsv, /Revenue Report,financial,Cardiology,Last 30 Days,Restricted,Restricted/);

  const adminCsv = reportsToCsv(INITIAL_REPORT_LIBRARY, 'Last 30 Days', true);
  assert.match(adminCsv, /Revenue Report,financial,Cardiology,Last 30 Days,2840,85.0%/);
});

test('buildAiOperationalInsights derives insight cards from selected range data', () => {
  const data = computeLiveAnalyticsForRange('30d');
  const insights = buildAiOperationalInsights(data);
  assert.equal(insights.length, 3);
  assert.match(insights[0].summaryPrefix, /91\.4%/);
  assert.match(insights[1].metricLabel, /3h 42m/);
});
