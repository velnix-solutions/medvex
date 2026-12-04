import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenDemo: () => void;
  onOpenLogin: () => void;
}

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#solutions', label: 'Solutions' },
  { href: '#showcase', label: 'Modules' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#contact', label: 'Contact' },
];

export function Navbar({ onOpenDemo, onOpenLogin }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-xs border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <span
            className="w-8 h-8 rounded-md bg-light-primary flex items-center justify-center shadow-xs"
            aria-hidden="true"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9.5 4.5C9.5 3.94772 9.94772 3.5 10.5 3.5H13.5C14.0523 3.5 14.5 3.94772 14.5 4.5V9.5H19.5C20.0523 9.5 20.5 9.94772 20.5 10.5V13.5C20.5 14.0523 20.0523 14.5 19.5 14.5H14.5V19.5C14.5 20.0523 14.0523 20.5 13.5 20.5H10.5C9.94772 20.5 9.5 20.0523 9.5 19.5V14.5H4.5C3.94772 14.5 3.5 14.0523 3.5 13.5V10.5C3.5 9.94772 3.94772 9.5 4.5 9.5H9.5V4.5Z"
                fill="#FFFFFF"
              />
              <circle cx="18" cy="6" r="2" fill="#CAD3FF" />
            </svg>
          </span>
          <span className="font-title text-[16px] font-semibold text-light-on-surface tracking-tight">
            MEDVEX
          </span>
        </a>

        <nav
          aria-label="Primary landing navigation"
          className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-light-on-surface-variant"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 py-1"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenLogin}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded border border-light-outline-variant text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            Login
          </button>
          <button
            type="button"
            onClick={onOpenDemo}
            className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary text-[13px] font-medium hover:bg-light-primary-container shadow-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
          >
            Book a Demo
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-3 flex flex-col gap-1 text-[14px] font-medium">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleLinkClick}
              className="py-2 text-light-on-surface-variant hover:text-light-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenLogin();
            }}
            className="py-2 text-left text-light-primary font-medium cursor-pointer"
          >
            Login to MEDVEX
          </button>
        </div>
      )}
    </header>
  );
}
