import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface DemoModalProps {
  open: boolean;
  mode: 'demo' | 'sales';
  initialPlan?: string;
  onClose: () => void;
}

export function DemoModal({
  open,
  mode,
  initialPlan = 'Professional',
  onClose,
}: DemoModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [org, setOrg] = useState('');
  const [plan, setPlan] = useState(initialPlan);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  useEffect(() => {
    setPlan(initialPlan);
  }, [initialPlan]);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setSubmittedRef('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedOrg = org.trim();

    if (!trimmedName || !trimmedEmail || !trimmedOrg) {
      setErrorMsg('Please complete all required organization fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }

    setErrorMsg('');
    const refId = `MVX-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(refId);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
          <h2
            id="demo-modal-title"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            {mode === 'sales'
              ? 'Contact MEDVEX Sales'
              : 'Request a MEDVEX Demo'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {submittedRef ? (
          <div className="flex flex-col gap-3 py-2">
            <div className="rounded bg-light-success-container text-light-on-success-container p-3 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-[13px] leading-[19px]">
                <p className="font-semibold">Request Confirmed ({submittedRef})</p>
                <p className="mt-0.5">
                  Thank you, {name}. Our healthcare solutions team will follow up
                  at {email} regarding the {plan} tier for {org}.
                </p>
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 text-[13px]">
            <div>
              <label
                htmlFor="demo-name"
                className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
              >
                Full Name *
              </label>
              <input
                id="demo-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Jordan Taylor"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div>
              <label
                htmlFor="demo-email"
                className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
              >
                Work Email *
              </label>
              <input
                id="demo-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.org"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div>
              <label
                htmlFor="demo-org"
                className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
              >
                Organization Name *
              </label>
              <input
                id="demo-org"
                type="text"
                required
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                placeholder="Regional Medical Center"
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div>
              <label
                htmlFor="demo-plan"
                className="block text-[12px] font-medium text-light-on-surface-variant mb-1"
              >
                Deployment Tier
              </label>
              <select
                id="demo-plan"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <option value="Starter">Starter (Up to 25 staff)</option>
                <option value="Professional">Professional (Up to 200 staff)</option>
                <option value="Enterprise">Enterprise (Multi-facility network)</option>
              </select>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 text-[12px] font-medium"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
              >
                Submit Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
