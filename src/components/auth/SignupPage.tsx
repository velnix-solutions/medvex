import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import medvexVisual from '../../assets/medvex_visual.png';

interface SignupPageProps {
  onBackHome: () => void;
  onGoToLogin: () => void;
  onOpenInfo: (key: string) => void;
}

type RoleOption =
  | 'Patient'
  | 'Doctor'
  | 'Nurse'
  | 'Receptionist'
  | 'Administrator';

export function SignupPage({
  onBackHome,
  onGoToLogin,
  onOpenInfo,
}: SignupPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<RoleOption>('Patient');
  const [inviteCode, setInviteCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  const validateField = (
    field: 'fullName' | 'email' | 'phone' | 'password' | 'confirmPassword' | 'terms',
    overrides?: Partial<{
      fullName: string;
      email: string;
      phone: string;
      password: string;
      confirmPassword: string;
      termsAccepted: boolean;
    }>,
  ): string | undefined => {
    const fn = overrides?.fullName ?? fullName;
    const em = overrides?.email ?? email;
    const ph = overrides?.phone ?? phone;
    const pw = overrides?.password ?? password;
    const cpw = overrides?.confirmPassword ?? confirmPassword;
    const tr = overrides?.termsAccepted ?? termsAccepted;

    switch (field) {
      case 'fullName':
        return fn.trim().length >= 2 ? undefined : 'Full name is required.';
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())
          ? undefined
          : 'Please enter a valid institutional email address.';
      case 'phone':
        return ph.replace(/\D/g, '').length >= 7
          ? undefined
          : 'Please enter a valid phone number.';
      case 'password':
        return pw.length >= 8 &&
          /[A-Z]/.test(pw) &&
          /[a-z]/.test(pw) &&
          /[0-9]/.test(pw)
          ? undefined
          : 'Password does not meet security requirements.';
      case 'confirmPassword':
        return cpw.length > 0 && cpw === pw
          ? undefined
          : 'Passwords do not match.';
      case 'terms':
        return tr
          ? undefined
          : 'You must accept the Terms and Conditions to continue.';
    }
  };

  const handleBlur = (
    field: 'fullName' | 'email' | 'phone' | 'password' | 'confirmPassword',
  ) => {
    const msg = validateField(field);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSuccessMessage('');

    const nextErrors = {
      fullName: validateField('fullName'),
      email: validateField('email'),
      phone: validateField('phone'),
      password: validateField('password'),
      confirmPassword: validateField('confirmPassword'),
      terms: validateField('terms'),
    };
    setErrors(nextErrors);

    const hasAnyError = Object.values(nextErrors).some(Boolean);
    if (hasAnyError) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      const hasInvite = inviteCode.trim().length > 0;
      if (role === 'Patient' || hasInvite) {
        setSuccessMessage(
          'Account created. Please check your email to complete secure verification.',
        );
      } else {
        setSuccessMessage(
          `Registration submitted for ${role} access. Check your email for verification while an administrator reviews your request.`,
        );
      }
    }, 650);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-12 bg-light-surface-container-lowest text-light-on-surface">
      {/* Left Section: Branding & Medical Technology Visual */}
      <aside className="hidden md:flex md:col-span-5 lg:col-span-6 flex-col justify-between bg-light-surface-container-low border-r border-light-outline-variant p-8 lg:p-12 relative overflow-hidden">
        <div
          className="medvex-grid-pattern absolute inset-0 pointer-events-none"
          aria-hidden="true"
        />

        <header className="relative z-10 flex items-center gap-3">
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
              Verified access to connected care.
            </h1>
            <p className="font-body text-[16px] leading-[24px] text-light-on-surface-variant text-pretty max-w-prose">
              Register for a MEDVEX account to coordinate clinical workflows, review
              patient records, or manage your care securely.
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
            <UserCheck className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span className="text-[12px]">Role-verified onboarding</span>
          </div>
        </footer>
      </aside>

      {/* Right Section: Registration Form */}
      <main className="md:col-span-7 lg:col-span-6 flex flex-col justify-between bg-light-surface-container-lowest px-6 py-6 sm:px-12">
        <header className="flex items-center justify-between gap-4 mb-4">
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
                Registration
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

        <div className="w-full max-w-md mx-auto my-auto py-2 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-[24px] leading-[32px] sm:text-[32px] sm:leading-[40px] font-semibold tracking-[-0.5px] text-light-on-surface">
              Create your account
            </h2>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              Enter your details to register. Clinical and administrative roles
              require verification.
            </p>
          </div>

          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-3 p-3.5 rounded border border-light-success/30 bg-light-success-container text-light-on-success-container"
            >
              <CheckCircle2
                className="w-5 h-5 text-light-success shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span className="text-[13px] leading-[19px] flex-1">
                {successMessage}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            {/* Full Name */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-fullname"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Full name
              </label>
              <div className="relative flex items-center">
                <User
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  id="signup-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  disabled={isLoading}
                  value={fullName}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFullName(v);
                    if (errors.fullName) {
                      setErrors((p) => ({
                        ...p,
                        fullName: validateField('fullName', { fullName: v }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('fullName')}
                  aria-invalid={errors.fullName ? 'true' : undefined}
                  aria-describedby={errors.fullName ? 'fullname-error' : undefined}
                  placeholder="Dr. Elena Vance"
                  className={`w-full pl-10 pr-3.5 py-2 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline ${
                    errors.fullName
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
              </div>
              {errors.fullName && (
                <span
                  id="fullname-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.fullName}</span>
                </span>
              )}
            </div>

            {/* Email Address */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-email"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Email address
              </label>
              <div className="relative flex items-center">
                <Mail
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  disabled={isLoading}
                  value={email}
                  onChange={(e) => {
                    const v = e.target.value;
                    setEmail(v);
                    if (errors.email) {
                      setErrors((p) => ({
                        ...p,
                        email: validateField('email', { email: v }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('email')}
                  aria-invalid={errors.email ? 'true' : undefined}
                  aria-describedby={errors.email ? 'signup-email-error' : undefined}
                  placeholder="elena@medvex.org"
                  className={`w-full pl-10 pr-3.5 py-2 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline ${
                    errors.email
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
              </div>
              {errors.email && (
                <span
                  id="signup-email-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.email}</span>
                </span>
              )}
            </div>

            {/* Phone Number */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-phone"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Phone number
              </label>
              <div className="relative flex items-center">
                <Phone
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  disabled={isLoading}
                  value={phone}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPhone(v);
                    if (errors.phone) {
                      setErrors((p) => ({
                        ...p,
                        phone: validateField('phone', { phone: v }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('phone')}
                  aria-invalid={errors.phone ? 'true' : undefined}
                  aria-describedby={errors.phone ? 'signup-phone-error' : undefined}
                  placeholder="+1 (555) 234-5678"
                  className={`w-full pl-10 pr-3.5 py-2 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline ${
                    errors.phone
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
              </div>
              {errors.phone && (
                <span
                  id="signup-phone-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.phone}</span>
                </span>
              )}
            </div>

            {/* Role Selection */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-role"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Role
              </label>
              <div className="relative flex items-center">
                <BadgeCheck
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <select
                  id="signup-role"
                  name="role"
                  required
                  disabled={isLoading}
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleOption)}
                  aria-describedby="role-governance-note"
                  className="w-full pl-10 pr-8 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[14px] shadow-xs transition-colors focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container disabled:text-light-outline"
                >
                  <option value="Patient">Patient</option>
                  <option value="Doctor">Doctor (Requires Verification)</option>
                  <option value="Nurse">Nurse (Requires Verification)</option>
                  <option value="Receptionist">
                    Receptionist (Requires Verification)
                  </option>
                  <option value="Administrator">
                    Administrator (Requires Verification)
                  </option>
                </select>
              </div>
            </div>

            {/* Privileged Role Governance Notice & Invitation Code */}
            {role !== 'Patient' && (
              <div className="flex flex-col gap-2.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
                <div
                  id="role-governance-note"
                  className="flex items-start gap-2.5 text-light-on-surface"
                >
                  <ShieldCheck
                    className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-[12px] leading-[17px] text-light-on-surface-variant text-pretty">
                    Staff roles are not granted automatically. Registration requires
                    an authorized invitation code or administrator approval.
                  </p>
                </div>
                <div className="flex flex-col gap-1 w-full">
                  <label
                    htmlFor="invite-code-input"
                    className="text-[12px] font-medium text-light-on-surface"
                  >
                    Authorized invitation code (optional for pending review)
                  </label>
                  <div className="relative flex items-center">
                    <KeyRound
                      aria-hidden="true"
                      className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                    />
                    <input
                      id="invite-code-input"
                      name="inviteCode"
                      type="text"
                      disabled={isLoading}
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      placeholder="MEDVEX-INV-XXXX"
                      className="w-full pl-10 pr-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Password */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-password"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <Lock
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  value={password}
                  onChange={(e) => {
                    const v = e.target.value;
                    setPassword(v);
                    if (errors.password) {
                      setErrors((p) => ({
                        ...p,
                        password: validateField('password', { password: v }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('password')}
                  aria-invalid={errors.password ? 'true' : undefined}
                  aria-describedby="password-hint signup-password-error"
                  placeholder="Create a strong password"
                  className={`w-full pl-10 pr-10 py-2 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline ${
                    errors.password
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
              {errors.password && (
                <span
                  id="signup-password-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.password}</span>
                </span>
              )}
              <span
                id="password-hint"
                className="text-[12px] text-light-on-surface-variant"
              >
                Minimum 8 characters with uppercase, lowercase, and a number.
              </span>
            </div>

            {/* Confirm Password */}
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="signup-confirm-password"
                className="text-[12px] font-medium text-light-on-surface"
              >
                Confirm password
              </label>
              <div className="relative flex items-center">
                <Lock
                  aria-hidden="true"
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                />
                <input
                  id="signup-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  value={confirmPassword}
                  onChange={(e) => {
                    const v = e.target.value;
                    setConfirmPassword(v);
                    if (errors.confirmPassword) {
                      setErrors((p) => ({
                        ...p,
                        confirmPassword: validateField('confirmPassword', {
                          confirmPassword: v,
                        }),
                      }));
                    }
                  }}
                  onBlur={() => handleBlur('confirmPassword')}
                  aria-invalid={errors.confirmPassword ? 'true' : undefined}
                  aria-describedby={
                    errors.confirmPassword ? 'confirm-password-error' : undefined
                  }
                  placeholder="Re-enter your password"
                  className={`w-full pl-10 pr-10 py-2 rounded border bg-light-surface-container-lowest text-light-on-surface text-[14px] placeholder:text-light-outline shadow-xs transition-colors focus:outline-none focus:ring-2 disabled:bg-light-surface-container disabled:text-light-outline ${
                    errors.confirmPassword
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <span
                  id="confirm-password-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.confirmPassword}</span>
                </span>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="flex flex-col gap-1 pt-1">
              <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  id="terms-checkbox"
                  type="checkbox"
                  name="terms"
                  checked={termsAccepted}
                  disabled={isLoading}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setTermsAccepted(checked);
                    setErrors((p) => ({
                      ...p,
                      terms: validateField('terms', { termsAccepted: checked }),
                    }));
                  }}
                  aria-invalid={errors.terms ? 'true' : undefined}
                  aria-describedby={errors.terms ? 'terms-error' : undefined}
                  className="mt-0.5 w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-2 focus:ring-light-primary/30"
                />
                <span className="text-[12px] leading-[18px] text-light-on-surface-variant">
                  I agree to the{' '}
                  <button
                    type="button"
                    onClick={() => onOpenInfo('terms')}
                    className="text-light-primary font-medium hover:underline cursor-pointer"
                  >
                    Terms and Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => onOpenInfo('privacy')}
                    className="text-light-primary font-medium hover:underline cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
              {errors.terms && (
                <span
                  id="terms-error"
                  role="alert"
                  className="inline-flex items-center gap-1 text-[12px] text-light-error"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.terms}</span>
                </span>
              )}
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
              <span>{isLoading ? 'Creating account...' : 'Create Account'}</span>
            </button>
          </form>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[14px]">
            <span className="text-light-on-surface-variant">
              Already have an account?
            </span>
            <button
              type="button"
              onClick={onGoToLogin}
              className="px-1.5 py-0.5 rounded text-light-primary font-medium hover:bg-light-surface-container-low transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              Sign In
            </button>
          </div>
        </div>

        <footer className="w-full max-w-md mx-auto flex flex-wrap items-center justify-between gap-2 pt-4 mt-4 border-t border-light-outline-variant">
          <span className="text-[12px] text-light-on-surface-variant">
            Need help registering?
          </span>
          <button
            type="button"
            onClick={() => onOpenInfo('support')}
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
