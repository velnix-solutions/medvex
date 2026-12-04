import { useEffect } from 'react';
import { X } from 'lucide-react';
import { INFO_MODAL_CONTENT } from '../../data/medvexData';

interface InfoModalProps {
  infoKey: string | null;
  onClose: () => void;
}

export function InfoModal({ infoKey, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!infoKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoKey, onClose]);

  if (!infoKey || !INFO_MODAL_CONTENT[infoKey]) return null;

  const content = INFO_MODAL_CONTENT[infoKey];

  return (
    <div
      className="fixed inset-0 z-50 bg-light-scrim/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-lg flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
          <h2
            id="info-modal-title"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close information dialog"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant text-pretty">
          {content.summary}
        </p>

        <ul className="flex flex-col gap-2 text-[13px] leading-[19px] text-light-on-surface">
          {content.points.map((point) => (
            <li key={point} className="rounded bg-light-surface-container-low p-2.5">
              {point}
            </li>
          ))}
        </ul>

        <div className="flex justify-end pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
