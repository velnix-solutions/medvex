import { ArrowRight, ShieldAlert } from 'lucide-react';
import { SHOWCASE_TABS, type ShowcaseKey } from '../../data/medvexData';

interface ShowcaseSectionProps {
  activeTab: ShowcaseKey;
  onSelectTab: (key: ShowcaseKey) => void;
  onOpenDashboard: () => void;
}

export function ShowcaseSection({
  activeTab,
  onSelectTab,
  onOpenDashboard,
}: ShowcaseSectionProps) {
  const activeData =
    SHOWCASE_TABS.find((t) => t.key === activeTab) ?? SHOWCASE_TABS[0];

  return (
    <section
      id="showcase"
      className="bg-light-surface-container-lowest border-y border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
              Explore the MEDVEX Platform.
            </h2>
            <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant mt-1">
              Select a module to preview its interface layout.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="Product Showcase Modules"
          >
            {SHOWCASE_TABS.map((tab) => {
              const selected = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectTab(tab.key)}
                  className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  {tab.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-xs flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between border-b border-light-outline-variant pb-2.5 gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                {activeData.title}
              </h3>
              <span className="text-[12px] font-medium text-light-on-surface-variant whitespace-nowrap hidden sm:inline">
                · MEDVEX Interface Preview
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-[12px] font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Live Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant text-pretty">
            {activeData.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {activeData.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded bg-light-surface-container-low p-3"
              >
                <span className="block text-[11px] font-medium text-light-on-surface-variant">
                  {metric.label}
                </span>
                <strong className="font-title text-[16px] font-semibold text-light-on-surface tabular-nums">
                  {metric.value}
                </strong>
              </div>
            ))}
          </div>

          <div className="rounded border border-light-outline-variant overflow-hidden">
            <div className="bg-light-surface-container-low px-3.5 py-2 border-b border-light-outline-variant flex items-center justify-between">
              <span className="text-[12px] font-semibold text-light-on-surface">
                {activeData.previewHeader}
              </span>
              <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                {activeData.rows.length} records shown
              </span>
            </div>
            <div className="divide-y divide-light-outline-variant/60">
              {activeData.rows.map((row) => (
                <div
                  key={row.primary}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-light-surface-container-lowest"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-light-on-surface truncate">
                      {row.primary}
                    </p>
                    <p className="text-[12px] text-light-on-surface-variant truncate">
                      {row.secondary}
                    </p>
                  </div>
                  <span
                    className={`self-start sm:self-center text-[12px] font-medium whitespace-nowrap shrink-0 ${
                      row.tone === 'success'
                        ? 'text-light-success'
                        : row.tone === 'warning'
                          ? 'text-light-warning'
                          : 'text-light-primary'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {activeData.calloutTitle && activeData.calloutBody && (
            <div className="rounded bg-light-surface-container-low p-3 flex items-start gap-2.5">
              <ShieldAlert
                className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  {activeData.calloutTitle}
                </span>
                <p className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  {activeData.calloutBody}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
