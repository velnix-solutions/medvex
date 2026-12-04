import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  Inbox,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  OPERATIONAL_MODULE_META,
  computeOperationalMetrics,
  createOperationalEntry,
  filterOperationalRows,
  operationalRowsToCsv,
  transitionOperationalRow,
  type OperationalModuleId,
  type OperationalRow,
  type OperationalTone,
} from '../../utils/operationalModules';

interface OperationalModulesViewProps {
  moduleId: OperationalModuleId;
  rows: OperationalRow[];
  onUpdateRows: (moduleId: OperationalModuleId, nextRows: OperationalRow[]) => void;
  onGoDashboard: () => void;
  onNotify: (message: string) => void;
}

function getToneClasses(tone: OperationalTone): string {
  switch (tone) {
    case 'success':
      return 'bg-light-success-container text-light-on-success-container';
    case 'primary':
      return 'bg-light-secondary-container text-light-on-secondary-container';
    case 'warning':
      return 'bg-light-warning-container text-light-on-warning-container';
    case 'error':
      return 'bg-light-error-container text-light-on-error-container';
    case 'neutral':
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

export function OperationalModulesView({
  moduleId,
  rows,
  onUpdateRows,
  onGoDashboard,
  onNotify,
}: OperationalModulesViewProps) {
  const meta = OPERATIONAL_MODULE_META[moduleId];

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');
  const [field3, setField3] = useState(meta.field3Options[0] ?? '');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setModalOpen(false);
    setFormError('');
    setField3(OPERATIONAL_MODULE_META[moduleId].field3Options[0] ?? '');
  }, [moduleId]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const statusOptions = useMemo(() => {
    const unique = Array.from(new Set(rows.map((r) => r.status)));
    return ['all', ...unique];
  }, [rows]);

  const filteredRows = useMemo(
    () => filterOperationalRows(rows, searchQuery, statusFilter),
    [rows, searchQuery, statusFilter],
  );

  const metrics = useMemo(
    () => computeOperationalMetrics(moduleId, rows),
    [moduleId, rows],
  );

  const handleOpenModal = () => {
    setField1('');
    setField2('');
    setField3(meta.field3Options[0] ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = createOperationalEntry(moduleId, rows, {
      field1,
      field2,
      field3,
    });
    if (res.error || !res.row) {
      setFormError(res.error ?? 'Unable to save record.');
      return;
    }
    onUpdateRows(moduleId, [res.row, ...rows]);
    setModalOpen(false);
    onNotify(`${meta.title}: ${res.row.cells[0]} added.`);
  };

  const handleExportCsv = (subset?: OperationalRow[]) => {
    const targetRows = subset ?? filteredRows;
    const csv = operationalRowsToCsv(meta.columns, targetRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medvex-${moduleId}-2026-12-03.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${targetRows.length} ${meta.title.toLowerCase()} record(s) to CSV.`);
  };

  const handleRowAction = (row: OperationalRow) => {
    if (moduleId === 'reports' || row.actionLabel === 'Export CSV') {
      handleExportCsv([row]);
      return;
    }
    const nextRows = transitionOperationalRow(rows, row.id);
    onUpdateRows(moduleId, nextRows);
    const updated = nextRows.find((r) => r.id === row.id);
    onNotify(
      `${row.cells[0]} updated to "${updated?.status ?? 'Completed'}".`,
    );
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Breadcrumb */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant"
          >
            <button
              type="button"
              onClick={onGoDashboard}
              className="hover:text-light-primary hover:underline cursor-pointer"
            >
              Dashboard
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">{meta.title}</span>
          </nav>

          <h1 className="font-headline text-[24px] sm:text-[28px] leading-[34px] font-semibold tracking-[-0.5px] text-light-on-surface">
            {meta.title}
          </h1>
          <p className="text-[14px] text-light-on-surface-variant">
            {meta.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleExportCsv()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[13px] font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4 text-light-on-surface-variant" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{meta.primaryButton}</span>
          </button>
        </div>
      </section>

      {/* Module KPI Summary Cards */}
      <section
        aria-label={`${meta.title} summary metrics`}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4"
          >
            <span className="block text-[12px] font-medium text-light-on-surface-variant">
              {m.label}
            </span>
            <strong className="font-headline text-[24px] font-semibold text-light-on-surface tabular-nums mt-1 block">
              {m.value}
            </strong>
          </div>
        ))}
      </section>

      {/* Search, Filter & Data Grid */}
      <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={meta.searchPlaceholder}
              aria-label={`Search ${meta.title}`}
              className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface text-[13px] placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
            />
          </div>

          <div
            role="tablist"
            aria-label={`Filter ${meta.title} by status`}
            className="flex flex-wrap items-center gap-1 p-1 rounded bg-light-surface-container-low"
          >
            {statusOptions.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {st === 'all' ? 'All Records' : st}
                </button>
              );
            })}
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="py-10 px-4 text-center flex flex-col items-center gap-2 border-t border-light-outline-variant">
            <div className="w-10 h-10 rounded-md bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant">
              <Inbox className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-title text-[15px] font-semibold text-light-on-surface">
              No matching records found
            </p>
            <p className="text-[13px] text-light-on-surface-variant">
              Adjust your search query or clear the active status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
              className="mt-1 px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium hover:bg-light-surface-container-low cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant text-[12px]">
                  {meta.columns.map((col, idx) => (
                    <th
                      key={col}
                      className={`py-2.5 font-medium whitespace-nowrap ${
                        idx === meta.columns.length - 1
                          ? 'text-right pl-4'
                          : 'pr-4'
                      }`}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-[13px]">
                {filteredRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low/40 transition-colors"
                  >
                    {row.cells.map((cell, idx) => (
                      <td
                        key={`${row.id}-${idx}`}
                        className={`py-3 pr-4 tabular-nums ${
                          idx === 0
                            ? 'font-medium text-light-on-surface'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${getToneClasses(
                          row.tone,
                        )}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      {row.actionLabel ? (
                        <button
                          type="button"
                          onClick={() => handleRowAction(row)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-[12px] font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>{row.actionLabel}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] text-light-on-surface-variant">
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-light-success"
                            aria-hidden="true"
                          />
                          <span>Complete</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Creation Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="op-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h2
                id="op-modal-title"
                className="font-title text-[16px] font-semibold text-light-on-surface"
              >
                {meta.modalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              noValidate
              className="flex flex-col gap-3 text-[13px]"
            >
              <div>
                <label
                  htmlFor="op-field-1"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  {meta.field1Label} *
                </label>
                <input
                  id="op-field-1"
                  type="text"
                  value={field1}
                  onChange={(e) => setField1(e.target.value)}
                  placeholder={meta.field1Placeholder}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="op-field-2"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  {meta.field2Label} *
                </label>
                <input
                  id="op-field-2"
                  type="text"
                  value={field2}
                  onChange={(e) => setField2(e.target.value)}
                  placeholder={meta.field2Placeholder}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="op-field-3"
                  className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
                >
                  {meta.field3Label}
                </label>
                <select
                  id="op-field-3"
                  value={field3}
                  onChange={(e) => setField3(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  {meta.field3Options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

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
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
