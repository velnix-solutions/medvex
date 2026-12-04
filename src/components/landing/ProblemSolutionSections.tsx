import { useState } from 'react';
import {
  ArrowRight,
  CalendarX,
  CheckCircle2,
  ClipboardList,
  EyeOff,
  FolderX,
  Hourglass,
  Link2Off,
} from 'lucide-react';
import {
  ARCHITECTURE_NODES,
  PROBLEM_ITEMS,
  SOLUTION_CHECKLIST,
  type ProblemItem,
  type ShowcaseKey,
} from '../../data/medvexData';

interface ProblemSolutionSectionsProps {
  onSelectShowcase: (key: ShowcaseKey) => void;
}

function ProblemIcon({
  icon,
  severity,
}: {
  icon: ProblemItem['icon'];
  severity: ProblemItem['severity'];
}) {
  const colorClass =
    severity === 'error' ? 'text-light-error' : 'text-light-warning';
  const props = { className: `w-5 h-5 ${colorClass}`, 'aria-hidden': true as const };

  switch (icon) {
    case 'link_off':
      return <Link2Off {...props} />;
    case 'folder_off':
      return <FolderX {...props} />;
    case 'event_busy':
      return <CalendarX {...props} />;
    case 'hourglass_bottom':
      return <Hourglass {...props} />;
    case 'visibility_off':
      return <EyeOff {...props} />;
    case 'clinical_notes':
      return <ClipboardList {...props} />;
  }
}

export function ProblemSolutionSections({
  onSelectShowcase,
}: ProblemSolutionSectionsProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('intake');

  const activeNode =
    ARCHITECTURE_NODES.find((node) => node.id === selectedNodeId) ??
    ARCHITECTURE_NODES[0];

  const handlePreviewNode = (key: ShowcaseKey) => {
    onSelectShowcase(key);
    const el = document.getElementById('showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8">
        <div className="max-w-2xl">
          <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
            Healthcare Operations Shouldn&apos;t Be Complicated.
          </h2>
          <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant mt-1.5 text-pretty">
            Hospitals and clinics lose hours every day navigating fragmented tools and
            manual handoffs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {PROBLEM_ITEMS.map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-2"
            >
              <ProblemIcon icon={item.icon} severity={item.severity} />
              <h3 className="font-title text-[15px] leading-[22px] font-semibold text-light-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant text-pretty">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="solutions"
        className="bg-light-surface-container-lowest border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
              One Platform. Connected Healthcare Operations.
            </h2>
            <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant text-pretty">
              MEDVEX brings essential clinical, administrative, and operational
              workflows into one centralized, role-based platform.
            </p>
            <ul className="flex flex-col gap-2.5 font-body text-[15px] leading-[22px] text-light-on-surface">
              {SOLUTION_CHECKLIST.map((point) => (
                <li key={point} className="flex items-center gap-2.5">
                  <CheckCircle2
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 flex flex-col gap-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
                <span className="font-title text-[14px] font-semibold text-light-on-surface">
                  Unified Hospital Architecture
                </span>
                <span className="text-[12px] font-medium text-light-primary">
                  Role-Based Access
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[12px]">
                {ARCHITECTURE_NODES.map((node) => {
                  const selected = node.id === selectedNodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`rounded p-3 text-left transition-colors duration-150 cursor-pointer border ${
                        selected
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-transparent hover:border-light-outline-variant'
                      }`}
                    >
                      <strong className="block font-semibold text-[13px]">
                        {node.title}
                      </strong>
                      <span
                        className={
                          selected
                            ? 'text-light-on-primary-container'
                            : 'text-light-on-surface-variant'
                        }
                      >
                        {node.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded bg-light-surface-container-low p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="font-semibold text-light-on-surface">
                      {activeNode.title}
                    </span>
                    <span aria-hidden="true" className="text-light-outline">
                      ·
                    </span>
                    <span className="text-light-primary font-medium">
                      {activeNode.connectedRoles}
                    </span>
                  </div>
                  <p className="text-[13px] leading-[19px] text-light-on-surface-variant text-pretty">
                    {activeNode.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePreviewNode(activeNode.targetShowcase)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-medium text-light-primary hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Preview Module</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
