import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  FAQ_ITEMS,
  PRICING_TIERS,
  TESTIMONIAL_ITEMS,
} from '../../data/medvexData';

interface TrustPricingFaqSectionsProps {
  onOpenDemo: (mode: 'demo' | 'sales', planName?: string) => void;
  onOpenInfo: (key: string) => void;
  onOpenSignup: () => void;
}

export function TrustPricingFaqSections({
  onOpenDemo,
  onOpenInfo,
  onOpenSignup,
}: TrustPricingFaqSectionsProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const [billingCadence, setBillingCadence] = useState<'annual' | 'monthly'>('annual');

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? '' : id));
  };

  const getTierPrice = (tierId: string, fallbackPrice: string, fallbackNote: string) => {
    if (tierId === 'starter') {
      return billingCadence === 'annual'
        ? { price: '$490 / month', note: 'Billed annually ($5,880/yr) · Custom onboarding' }
        : { price: '$590 / month', note: 'Billed monthly · Cancel or upgrade anytime' };
    }
    if (tierId === 'professional') {
      return billingCadence === 'annual'
        ? { price: '$1,290 / month', note: 'Billed annually ($15,480/yr) · Tailored per department' }
        : { price: '$1,490 / month', note: 'Billed monthly · Tailored per department' };
    }
    return { price: fallbackPrice, note: fallbackNote };
  };

  return (
    <>
      <section className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8">
        <div>
          <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
            Built Around Real Healthcare Workflows.
          </h2>
          <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant mt-1">
            Clinical, operational, and nursing leadership perspectives from integrated
            deployments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {TESTIMONIAL_ITEMS.map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-4 flex flex-col gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-md bg-light-surface-container-high text-light-on-surface text-[12px] font-semibold flex items-center justify-center shrink-0">
                  {item.initials}
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-[14px] font-semibold text-light-on-surface truncate">
                    {item.name}
                  </h3>
                  <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                    {item.role} · {item.organization}
                  </p>
                </div>
              </div>
              <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                &ldquo;{item.quote}&rdquo;
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="pricing"
        className="bg-light-surface-container-lowest border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-balance">
                Flexible Solutions for Healthcare Organizations.
              </h2>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant mt-1">
                Transparent plan structures — final deployment scope is tailored during
                onboarding.{' '}
                <button
                  type="button"
                  onClick={onOpenSignup}
                  className="text-light-primary font-medium hover:underline cursor-pointer"
                >
                  Create an institutional or clinical account
                </button>
                .
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Billing cadence"
              className="inline-flex items-center gap-1 p-1 rounded bg-light-surface-container-low self-start lg:self-auto shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={billingCadence === 'annual'}
                onClick={() => setBillingCadence('annual')}
                className={`px-3.5 py-1.5 rounded text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  billingCadence === 'annual'
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Annual (Save 17%)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={billingCadence === 'monthly'}
                onClick={() => setBillingCadence('monthly')}
                className={`px-3.5 py-1.5 rounded text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  billingCadence === 'monthly'
                    ? 'bg-light-surface-container-lowest text-light-on-surface shadow-xs'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {PRICING_TIERS.map((tier) => {
              const display = getTierPrice(tier.id, tier.priceLabel, tier.priceNote);
              return (
                <article
                  key={tier.id}
                  className={`rounded-md bg-light-surface-container-lowest p-6 flex flex-col gap-4 ${
                    tier.featured
                      ? 'border-2 border-light-primary shadow-sm'
                      : 'border border-light-outline-variant'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface">
                        {tier.name}
                      </h3>
                      {tier.featured && (
                        <span className="text-[12px] font-semibold text-light-primary whitespace-nowrap">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="font-body text-[13px] leading-[19px] text-light-on-surface-variant mt-1">
                      {tier.subtitle}
                    </p>
                  </div>

                  <div>
                    <div
                      className={`font-headline text-[20px] leading-[28px] font-semibold tabular-nums ${
                        tier.featured
                          ? 'text-light-primary'
                          : 'text-light-on-surface'
                      }`}
                    >
                      {display.price}
                    </div>
                    <p className="text-[12px] text-light-on-surface-variant mt-0.5">
                      {display.note}
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 font-body text-[13px] leading-[19px] text-light-on-surface-variant flex-1">
                    {tier.features.map((feat) => (
                      <li key={feat}>• {feat}</li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onOpenDemo(tier.ctaMode, tier.name)}
                    className={`w-full py-2.5 rounded text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      tier.featured
                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="faq-accordion"
        className="max-w-4xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 flex flex-col gap-6"
      >
        <h2 className="font-headline text-[24px] leading-[32px] font-semibold tracking-[-0.25px] text-light-on-surface text-center">
          Frequently Asked Questions.
        </h2>

        <div className="flex flex-col gap-2.5">
          {FAQ_ITEMS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-light-surface-container-low/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary"
                >
                  <span className="font-title text-[14px] font-semibold text-light-on-surface">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-0.5">
                    <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section id="contact" className="bg-light-primary text-light-on-primary">
        <div className="max-w-5xl mx-auto px-gutter-md lg:px-gutter-lg py-12 lg:py-16 text-center flex flex-col items-center gap-4">
          <h2 className="font-headline text-[24px] sm:text-[28px] leading-[34px] font-semibold tracking-[-0.25px] text-balance">
            Ready to Modernize Your Healthcare Operations?
          </h2>
          <p className="font-body text-[16px] leading-[24px] text-light-on-primary-container max-w-2xl text-pretty">
            Discover how MEDVEX can help your organization connect healthcare
            workflows and simplify daily operations.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenDemo('demo')}
              className="px-5 py-2.5 rounded bg-light-surface-container-lowest text-light-primary text-[14px] font-medium hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              Book a Demo
            </button>
            <button
              type="button"
              onClick={() => onOpenDemo('sales')}
              className="px-5 py-2.5 rounded border border-light-on-primary text-light-on-primary text-[14px] font-medium hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap cursor-pointer"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 font-body text-[13px]">
          <div className="col-span-2 sm:col-span-3 lg:col-span-1 flex flex-col gap-2">
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              MEDVEX
            </span>
            <p className="text-light-on-surface-variant leading-[20px]">
              contact@medvex-example.org
              <br />
              +1 (555) 010-2000
              <br />
              420 Medical Center Pkwy, Suite 300
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-[12px] font-semibold text-light-on-surface">
              Company
            </h3>
            <a
              href="#how-it-works"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              About MEDVEX
            </a>
            <button
              type="button"
              onClick={onOpenSignup}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => onOpenDemo('sales')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('careers')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Careers
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-[12px] font-semibold text-light-on-surface">
              Platform
            </h3>
            <a
              href="#features"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Features
            </a>
            <a
              href="#showcase"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Modules
            </a>
            <a
              href="#solutions"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Integrations
            </a>
            <a
              href="#pricing"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Pricing
            </a>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-[12px] font-semibold text-light-on-surface">
              Resources
            </h3>
            <a
              href="#showcase"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              Documentation
            </a>
            <a
              href="#faq-accordion"
              className="text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              FAQs
            </a>
            <button
              type="button"
              onClick={() => onOpenInfo('support')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Support
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-[12px] font-semibold text-light-on-surface">
              Legal
            </h3>
            <button
              type="button"
              onClick={() => onOpenInfo('privacy')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('terms')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onOpenInfo('security')}
              className="text-left text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
            >
              Security
            </button>
          </div>
        </div>

        <div className="border-t border-light-outline-variant py-4 text-center font-body text-[12px] text-light-on-surface-variant">
          © 2026 MEDVEX Healthcare Information Management System. All rights reserved.
        </div>
      </footer>
    </>
  );
}
