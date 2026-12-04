import {
  Activity,
  BarChart3,
  BedDouble,
  CalendarDays,
  FileText,
  FlaskConical,
  FolderKanban,
  Pill,
  Receipt,
  Shield,
  Sparkles,
  Stethoscope,
  Store,
  Users,
} from 'lucide-react';
import {
  BENEFIT_ITEMS,
  FEATURE_MODULES,
  ONBOARDING_STEPS,
  type FeatureModule,
  type ShowcaseKey,
} from '../../data/medvexData';

interface FeaturesBenefitsSectionsProps {
  onSelectShowcase: (key: ShowcaseKey) => void;
}

function ModuleIcon({ icon }: { icon: FeatureModule['icon'] }) {
  const props = {
    className: 'w-5 h-5 text-light-primary shrink-0',
    'aria-hidden': true as const,
  };

  switch (icon) {
    case 'group':
      return <Users {...props} />;
    case 'calendar_month':
      return <CalendarDays {...props} />;
    case 'folder_shared':
      return <FolderKanban {...props} />;
    case 'stethoscope':
      return <Stethoscope {...props} />;
    case 'edit_note':
      return <FileText {...props} />;
    case 'prescriptions':
      return <Pill {...props} />;
    case 'biotech':
      return <FlaskConical {...props} />;
    case 'bed':
      return <BedDouble {...props} />;
    case 'medical_services':
      return <Activity {...props} />;
    case 'receipt_long':
      return <Receipt {...props} />;
    case 'local_pharmacy':
      return <Store {...props} />;
    case 'analytics':
      return <BarChart3 {...props} />;
    case 'auto_awesome':
      return <Sparkles {...props} />;
    case 'manage_accounts':
      return <Shield {...props} />;
  }
}

export function FeaturesBenefitsSections({
  onSelectShowcase,
}: FeaturesBenefitsSectionsProps) {
  const handleLearnMore = (targetShowcase: ShowcaseKey) => {
    onSelectShowcase(targetShowcase);
    const el = document.getElementById('showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <section
        id="features"
        className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8"
      >
        <div className="max-w-2xl">
          <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
            Everything Your Healthcare Organization Needs.
          </h2>
          <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant mt-1.5 text-pretty">
            Modular capabilities designed to work together across every department.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md">
          {FEATURE_MODULES.map((mod) => (
            <article
              key={mod.id}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2"
            >
              <ModuleIcon icon={mod.icon} />
              <h3 className="font-title text-[15px] leading-[22px] font-semibold text-light-on-surface">
                {mod.title}
              </h3>
              <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant flex-1 text-pretty">
                {mod.description}
              </p>
              <button
                type="button"
                onClick={() => handleLearnMore(mod.targetShowcase)}
                className="self-start text-[12px] font-medium text-light-primary hover:underline underline-offset-2 cursor-pointer pt-1"
              >
                Learn More
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-light-surface-container-lowest border-y border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8">
          <div className="max-w-2xl">
            <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
              Better Workflows. Better Operational Visibility.
            </h2>
            <p className="font-body text-[15px] leading-[22px] text-light-on-surface-variant mt-1.5 text-pretty">
              Practical operational improvements built for busy clinical and
              administrative teams.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {BENEFIT_ITEMS.map((benefit) => (
              <div
                key={benefit.id}
                className="rounded-md border border-light-outline-variant p-4 flex flex-col gap-1.5"
              >
                <h3 className="font-title text-[15px] leading-[22px] font-semibold text-light-on-surface">
                  {benefit.title}
                </h3>
                <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant text-pretty">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8"
      >
        <div>
          <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
            Get Started with MEDVEX in Four Steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {ONBOARDING_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-2"
            >
              <span className="text-[11px] font-semibold tracking-[0.25px] text-light-primary">
                {item.step}
              </span>
              <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant text-pretty">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
