import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';
import medvexVisual from '../../assets/medvex_visual.png';

interface LoginPageProps {
  onBackHome: () => void;
  onGoToSignup: () => void;
  onLoginSuccess: () => void;
  onOpenSupport: () => void;
}

export function LoginPage({
  onBackHome,
  onGoToSignup,
  onLoginSuccess,
  onOpenSupport,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const validateEmailValue = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return 'Email address is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return 'Please enter a valid institutional email address.';
    }
    return '';
  };

  const validatePasswordValue = (value: string): string => {
    if (!value) return 'Password is required.';
    if (value.length < 8) return 'Password must be at least 8 characters.';
    return '';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    const eErr = validateEmailValue(email);
    const pErr = validatePasswordValue(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      if (email.trim().toLowerCase() === 'fail@medvex.org') {
        setAuthError(
          'Invalid email or password. Please verify your credentials and try again.',
        );
      } else {
        setAuthSuccess(
          'Authentication verified. Redirecting to your clinical workspace...',
        );
        window.setTimeout(() => onLoginSuccess(), 550);
      }
    }, 650);
  };

  const handleForgotPassword = () => {
    setAuthError('');
    const eErr = validateEmailValue(email);
    if (eErr) {
      setEmailError('Enter your institutional email above to receive reset instructions.');
      return;
    }
    setEmailError('');
    setAuthSuccess(
      `Password reset instructions dispatched to ${email.trim()} via hospital directory.`,
    );
  };

  const handleSsoSignIn = () => {
    setAuthError('');
    setEmailError('');
    setPasswordError('');
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setAuthSuccess(
        'Hospital SSO identity provider verified. Clinical session initialized.',
      );
      window.setTimeout(() => onLoginSuccess(), 550);
    }, 550);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 bg-light-surface-container-lowest text-light-on-surface">
      {/* Left Section: Branding & Medical Technology Visual */}
      <aside className="hidden md:flex md:col-span-5 lg:col-span-6 flex-col justify-between bg-light-surface-container-low border-r border-light-outline-variant p-8 lg:p-12 relative overflow-hidden">
        <div
          className="medvex-grid-pattern absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />

        <header className="relative z-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-3 text-left cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <div
              className="w-10 h-10 rounded-md bg-light-primary flex items-center justify-center shadow-sm shrink-0"
              aria-hidden="true"
            >
              <svg
                width="22"
                height="22"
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
            </div>
            <div className="flex flex-col">
              <span className="font-title text-[18px] leading-[24px] font-semibold text-light-on-surface tracking-tight">
                MEDVEX
              </span>
              <span className="text-[11px] font-medium text-light-on-surface-variant">
                Healthcare Information System
              </span>
            </div>
          </button>
        </header>

        <div className="relative z-10 flex flex-col gap-6 my-auto py-8 max-w-lg">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[28px] leading-[34px] lg:text-[40px] lg:leading-[48px] font-bold tracking-[-0.75px] text-light-on-surface text-balance">
              Intelligent clinical operations, unified.
            </h1>
            <p className="font-body text-[16px] leading-[24px] text-light-on-surface-variant text-pretty max-w-prose">
              Access AI-assisted diagnostics, longitudinal patient records, and
              real-time care coordination within a single verified workspace.
            </p>
          </div>

          <figure className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-2 shadow-sm">
            {imageFailed ? (
              <div className="w-full h-56 lg:h-64 rounded-md bg-light-surface-container flex flex-col items-center justify-center gap-2 text-light-on-surface-variant">
                <ShieldCheck className="w-8 h-8 text-light-primary" aria-hidden="true" />
                <span className="text-[12px] font-medium">
                  Connected Clinical Data Workspace
                </span>
              </div>
            ) : (
              <img
                src={medvexVisual}
                alt="Abstract medical intelligence visualization representing connected clinical data"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-56 lg:h-64 object-cover rounded-md"
              />
            )}
          </figure>
        </div>

        <footer className="relative z-10 flex flex-wrap items-center gap-4 text-light-on-surface-variant">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span className="text-[12px]">HIPAA-aligned encryption</span>
          </div>
          <span className="text-light-outline-variant" aria-hidden="true">
            •
          </span>
          <div className="inline-flex items-center gap-1.5">
            <ClipboardCheck
              className="w-4 h-4 text-light-primary"
              aria-hidden="true"
            />
            <span className="text-[12px]">Audited clinical access</span>
          </div>
        </footer>
      </aside>

      {/* Right Section: Login Form */}
      <main className="md:col-span-7 lg:col-span-6 flex flex-col justify-between bg-light-surface-container-lowest px-6 py-8 sm:px-12">
        <header className="flex items-center justify-between gap-4">
          <div className="flex md:hidden items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-md bg-light-primary flex items-center justify-center shadow-sm"
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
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
            </div>
            <div className="flex flex-col">
              <span className="font-title text-[16px] font-semibold text-light-on-surface tracking-tight">
                MEDVEX
              </span>
              <span className="text-[11px] font-medium text-light-on-surface-variant">
                Clinical Portal
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-[12px] font-medium text-light-on-surface-variant hover:text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </header>

        <div className="w-full max-w-md mx-auto my-auto py-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Welcome back
            </h2>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              Sign in with your institutional credentials to access your MEDVEX
              workspace.
            </p>
          </div>

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-3 p-3.5 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container"
            >
              <AlertCircle
                className="w-5 h-5 text-light-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span className="text-[13px] leading-[19px] flex-1">{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError('')}
                aria-label="Dismiss error"
                className="inline-flex items-center justify-center w-6 h-6 rounded hover:bg-light-error/10 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {authSuccess && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 p-3.5 rounded border border-light-success/30 bg-light-success-container text-light-on-success-container"
            >
              <div className="flex items-start gap-2.5 flex-1">
                <CheckCircle2
                  className="w-5 h-5 text-light-success shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span className="text-[13px] leading-[19px]">{authSuccess}</span>
              </div>
              <button
                type="button"
                onClick={onLoginSuccess}
                className="text-[12px] font-semibold underline whitespace-nowrap cursor-pointer"
              >
                Open Dashboard
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="email-input"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail
                  aria-hidden="true"
                  className="w-4 h-4 text-light-outline absolute left-3.5 pointer-events-none"
                />
                <input
                  id="email-input"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEmail(val);
                    if (emailError) setEmailError(validateEmailValue(val));
                  }}
                  onBlur={() => setEmailError(validateEmailValue(email))}
                  aria-invalid={emailError ? 'true' : undefined}
                  aria-describedby={emailError ? 'email-error' : undefined}
                  placeholder="dr.elena.vance@medvex.org"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline disabled:cursor-not-allowed ${
                    emailError
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
              </div>
              {emailError && (
                <span
                  id="email-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{emailError}</span>
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5 w-full">
              <label
                htmlFor="password-input"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  aria-hidden="true"
                  className="w-4 h-4 text-light-outline absolute left-3.5 pointer-events-none"
                />
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    if (passwordError) setPasswordError(validatePasswordValue(val));
                  }}
                  onBlur={() => setPasswordError(validatePasswordValue(password))}
                  aria-invalid={passwordError ? 'true' : undefined}
                  aria-describedby={passwordError ? 'password-error' : undefined}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-10 py-2.5 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline disabled:cursor-not-allowed ${
                    passwordError
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordError && (
                <span
                  id="password-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{passwordError}</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="remember_me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-2 focus:ring-light-primary/30"
                />
                <span className="text-[13px] text-light-on-surface">
                  Remember me
                </span>
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="px-2 py-1 rounded text-light-primary text-[13px] font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-[14px] font-medium shadow-xs transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="flex items-center gap-3" aria-hidden="true">
            <div className="h-px flex-1 bg-light-outline-variant" />
            <span className="text-[11px] font-medium text-light-on-surface-variant">
              Or continue with
            </span>
            <div className="h-px flex-1 bg-light-outline-variant" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleSsoSignIn}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[14px] font-medium shadow-xs transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 cursor-pointer disabled:opacity-60"
          >
            <ShieldCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>Sign in with Hospital SSO</span>
          </button>

          <div
            role="note"
            className="flex items-start gap-2.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant"
          >
            <Lock
              className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-[12px] leading-[17px] text-pretty">
              Authorized healthcare personnel only. All authentication attempts are
              encrypted and logged for clinical security compliance.
            </p>
          </div>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[14px]">
            <span className="text-light-on-surface-variant">
              Don&apos;t have an account?
            </span>
            <button
              type="button"
              onClick={onGoToSignup}
              className="px-1.5 py-0.5 rounded text-light-primary font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Create Account
            </button>
          </div>
        </div>

        <footer className="w-full max-w-md mx-auto flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-light-outline-variant">
          <span className="text-[12px] text-light-on-surface-variant">
            Need help signing in?
          </span>
          <button
            type="button"
            onClick={onOpenSupport}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-primary hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Contact IT Support</span>
          </button>
        </footer>
      </main>
    </div>
  );
}
