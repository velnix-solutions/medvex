import { useState } from 'react';
import {
  Activity,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import himsCommandCenterImg from '../../assets/images/hims_command_center_1796376494310.jpg';

interface HeroSectionProps {
  onOpenDemo: () => void;
}

export function HeroSection({ onOpenDemo }: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section
      id="home"
      className="bg-light-surface-container-lowest border-b border-light-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 flex flex-col gap-4 lg:pt-3">
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-light-primary">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>AI-Powered Healthcare Information Management System</span>
          </div>

          <h1 className="font-headline text-[30px] leading-[36px] sm:text-[40px] sm:leading-[48px] font-bold tracking-[-0.75px] text-light-on-surface text-balance">
            Transform Healthcare Operations with Intelligent Digital Solutions.
          </h1>

          <p className="font-body text-[16px] leading-[25px] text-light-on-surface-variant text-pretty max-w-xl">
            Manage patients, appointments, clinical records, billing, and hospital
            operations through one integrated healthcare management platform.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenDemo}
              className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-[14px] font-medium hover:bg-light-primary-container shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              Book a Demo
            </button>
            <a
              href="#features"
              className="px-5 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[14px] font-medium hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-light-outline-variant pb-3 gap-1.5 sm:gap-2">
              <div className="flex items-center gap-2">
                <Activity
                  className="w-4 h-4 text-light-primary shrink-0"
                  aria-hidden="true"
                />
                <span className="font-title text-[14px] font-semibold text-light-on-surface whitespace-nowrap">
                  MEDVEX Command Center
                </span>
              </div>
              <span className="text-[12px] font-medium text-light-success whitespace-nowrap">
                Facility MEDVEX-01 · Live Operations
              </span>
            </div>

            <div className="relative w-full aspect-[16/9] max-h-[248px] rounded overflow-hidden bg-light-surface-container-low">
              {!heroImgFailed ? (
                <img
                  src={himsCommandCenterImg}
                  alt="Clinicians reviewing electronic health records, ward occupancy, and schedules on a MEDVEX Healthcare Information Management System workstation"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low to-light-surface-container text-light-primary p-4 text-center">
                  <Building2 className="w-7 h-7" aria-hidden="true" />
                  <span className="font-title text-[13px] font-semibold text-light-on-surface">
                    MEDVEX Healthcare Information Management System
                  </span>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 flex flex-col gap-0.5 text-white">
                <span className="font-title text-[13px] font-semibold leading-[18px]">
                  Healthcare Information Management System
                </span>
                <span className="text-[12px] leading-[16px] text-white/95">
                  Unified EHR, Ward Occupancy, Appointments &amp; Clinical Billing
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 tabular-nums">
              <div className="rounded bg-light-surface-container-low p-3">
                <span className="block text-[11px] font-medium text-light-on-surface-variant">
                  Patients
                </span>
                <strong className="font-title text-[18px] font-semibold text-light-on-surface">
                  14,820
                </strong>
              </div>
              <div className="rounded bg-light-surface-container-low p-3">
                <span className="block text-[11px] font-medium text-light-on-surface-variant">
                  Appointments
                </span>
                <strong className="font-title text-[18px] font-semibold text-light-primary">
                  142 Today
                </strong>
              </div>
              <div className="rounded bg-light-surface-container-low p-3">
                <span className="block text-[11px] font-medium text-light-on-surface-variant">
                  Clinicians Active
                </span>
                <strong className="font-title text-[18px] font-semibold text-light-success">
                  38 Online
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
