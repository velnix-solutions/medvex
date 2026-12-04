/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { DemoModal } from './components/modals/DemoModal';
import { FeaturesBenefitsSections } from './components/landing/FeaturesBenefitsSections';
import { HeroSection } from './components/landing/HeroSection';
import { InfoModal } from './components/modals/InfoModal';
import { LoginPage } from './components/auth/LoginPage';
import { Navbar } from './components/landing/Navbar';
import { ProblemSolutionSections } from './components/landing/ProblemSolutionSections';
import { ShowcaseSection } from './components/landing/ShowcaseSection';
import { SignupPage } from './components/auth/SignupPage';
import { TrustPricingFaqSections } from './components/landing/TrustPricingFaqSections';
import type { ShowcaseKey } from './data/medvexData';

type AppView =
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'appointments'
  | 'doctor-workspace'
  | 'clinical-records'
  | 'lab-imaging'
  | 'e-prescriptions'
  | 'inpatient'
  | 'billing'
  | 'reports'
  | 'ai-assistant'
  | 'user-management'
  | 'settings'
  | 'patients'
  | 'patient-profile'
  | 'patient-registration';

function getViewFromHash(): AppView {
  if (window.location.hash === '#login') return 'login';
  if (window.location.hash === '#signup') return 'signup';
  if (window.location.hash === '#appointments') return 'appointments';
  if (
    window.location.hash === '#doctor-workspace' ||
    window.location.hash === '#doctor-portal'
  ) {
    return 'doctor-workspace';
  }
  if (
    window.location.hash === '#clinical-records' ||
    window.location.hash === '#soap-notes'
  ) {
    return 'clinical-records';
  }
  if (
    window.location.hash === '#lab-imaging' ||
    window.location.hash === '#diagnostics'
  ) {
    return 'lab-imaging';
  }
  if (
    window.location.hash === '#e-prescriptions' ||
    window.location.hash === '#prescriptions'
  ) {
    return 'e-prescriptions';
  }
  if (
    window.location.hash === '#inpatient' ||
    window.location.hash === '#inpatient-management'
  ) {
    return 'inpatient';
  }
  if (
    window.location.hash === '#billing' ||
    window.location.hash === '#billing-insurance'
  ) {
    return 'billing';
  }
  if (
    window.location.hash === '#reports' ||
    window.location.hash === '#reports-analytics'
  ) {
    return 'reports';
  }
  if (window.location.hash === '#ai-assistant') return 'ai-assistant';
  if (window.location.hash === '#user-management') return 'user-management';
  if (window.location.hash === '#settings') return 'settings';
  if (window.location.hash === '#patient-registration') return 'patient-registration';
  if (window.location.hash === '#patient-profile') return 'patient-profile';
  if (window.location.hash === '#patients') return 'patients';
  if (window.location.hash === '#dashboard') return 'dashboard';
  return 'landing';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => getViewFromHash());
  const [activeShowcase, setActiveShowcase] = useState<ShowcaseKey>('dashboard');
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoMode, setDemoMode] = useState<'demo' | 'sales'>('demo');
  const [demoPlan, setDemoPlan] = useState('Professional');
  const [activeInfoKey, setActiveInfoKey] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setView(getViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (target: AppView) => {
    const hash =
      target === 'login'
        ? '#login'
        : target === 'signup'
          ? '#signup'
          : target === 'appointments'
            ? '#appointments'
            : target === 'doctor-workspace'
              ? '#doctor-workspace'
              : target === 'clinical-records'
                ? '#clinical-records'
                : target === 'lab-imaging'
                  ? '#lab-imaging'
                  : target === 'e-prescriptions'
                    ? '#e-prescriptions'
                    : target === 'inpatient'
                      ? '#inpatient'
                      : target === 'billing'
                        ? '#billing'
                        : target === 'reports'
                          ? '#reports'
                          : target === 'ai-assistant'
                            ? '#ai-assistant'
                            : target === 'user-management'
                              ? '#user-management'
                              : target === 'settings'
                                ? '#settings'
                                : target === 'patient-registration'
                              ? '#patient-registration'
                              : target === 'patient-profile'
                                ? '#patient-profile'
                                : target === 'patients'
                                  ? '#patients'
                                  : target === 'dashboard'
                                    ? '#dashboard'
                                    : '#home';
    window.history.pushState(null, '', hash);
    setView(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openDemo = (mode: 'demo' | 'sales' = 'demo', planName = 'Professional') => {
    setDemoMode(mode);
    setDemoPlan(planName);
    setDemoModalOpen(true);
  };

  if (
    view === 'dashboard' ||
    view === 'appointments' ||
    view === 'doctor-workspace' ||
    view === 'clinical-records' ||
    view === 'lab-imaging' ||
    view === 'e-prescriptions' ||
    view === 'inpatient' ||
    view === 'billing' ||
    view === 'reports' ||
    view === 'ai-assistant' ||
    view === 'user-management' ||
    view === 'settings' ||
    view === 'patients' ||
    view === 'patient-profile' ||
    view === 'patient-registration'
  ) {
    return (
      <>
        <DashboardPage
          initialModule={
            view === 'appointments'
              ? 'appointments'
              : view === 'doctor-workspace'
                ? 'doctor-portal'
                : view === 'clinical-records'
                  ? 'clinical-records'
                  : view === 'lab-imaging'
                    ? 'lab-imaging'
                    : view === 'e-prescriptions'
                      ? 'e-prescriptions'
                      : view === 'inpatient'
                        ? 'inpatient'
                        : view === 'billing'
                          ? 'billing'
                          : view === 'reports'
                            ? 'reports'
                            : view === 'ai-assistant'
                              ? 'ai-assistant'
                              : view === 'user-management'
                                ? 'user-management'
                                : view === 'settings'
                                  ? 'settings'
                                  : view === 'patients' ||
                                      view === 'patient-profile' ||
                                      view === 'patient-registration'
                                    ? 'patients'
                                    : 'dashboard'
          }
          initialProfilePatientId={view === 'patient-profile' ? '#MV-4821' : null}
          initialPatientSubView={
            view === 'patient-registration'
              ? 'register'
              : view === 'patient-profile'
                ? 'profile'
                : 'list'
          }
          onLogout={() => navigateTo('login')}
          onBackHome={() => navigateTo('landing')}
          onOpenSupport={() => setActiveInfoKey('support')}
        />
        <InfoModal
          infoKey={activeInfoKey}
          onClose={() => setActiveInfoKey(null)}
        />
      </>
    );
  }

  if (view === 'login') {
    return (
      <>
        <LoginPage
          onBackHome={() => navigateTo('landing')}
          onGoToSignup={() => navigateTo('signup')}
          onLoginSuccess={() => navigateTo('dashboard')}
          onOpenSupport={() => setActiveInfoKey('support')}
        />
        <InfoModal
          infoKey={activeInfoKey}
          onClose={() => setActiveInfoKey(null)}
        />
      </>
    );
  }

  if (view === 'signup') {
    return (
      <>
        <SignupPage
          onBackHome={() => navigateTo('landing')}
          onGoToLogin={() => navigateTo('login')}
          onOpenInfo={(key) => setActiveInfoKey(key)}
        />
        <InfoModal
          infoKey={activeInfoKey}
          onClose={() => setActiveInfoKey(null)}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-surface">
      <Navbar
        onOpenDemo={() => openDemo('demo')}
        onOpenLogin={() => navigateTo('login')}
      />

      <main className="flex-1">
        <HeroSection onOpenDemo={() => openDemo('demo')} />
        <ProblemSolutionSections onSelectShowcase={setActiveShowcase} />
        <FeaturesBenefitsSections onSelectShowcase={setActiveShowcase} />
        <ShowcaseSection
          activeTab={activeShowcase}
          onSelectTab={setActiveShowcase}
          onOpenDashboard={() => navigateTo('dashboard')}
        />
        <TrustPricingFaqSections
          onOpenDemo={openDemo}
          onOpenInfo={(key) => setActiveInfoKey(key)}
          onOpenSignup={() => navigateTo('signup')}
        />
      </main>

      <DemoModal
        open={demoModalOpen}
        mode={demoMode}
        initialPlan={demoPlan}
        onClose={() => setDemoModalOpen(false)}
      />

      <InfoModal
        infoKey={activeInfoKey}
        onClose={() => setActiveInfoKey(null)}
      />
    </div>
  );
}
