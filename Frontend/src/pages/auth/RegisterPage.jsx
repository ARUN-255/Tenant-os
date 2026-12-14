import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateAccountRegistration } from '../../utils/validators';

export function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { registerAccount } = useAuth();
  const { addToast } = useToast();

  const initialPlan = searchParams.get('plan');

  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [legalDialog, setLegalDialog] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const errors = validateAccountRegistration({
      fullName,
      workEmail,
      password,
      confirmPassword,
      acceptedTerms,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const account = await registerAccount({
        fullName,
        workEmail,
        password,
        confirmPassword,
        acceptedTerms,
      });
      addToast({
        title: 'Account created',
        description: `Welcome, ${account.fullName}. Next, configure your organization workspace.`,
        tone: 'success',
      });
      const targetUrl = initialPlan
        ? `/register/organization?plan=${encodeURIComponent(initialPlan)}`
        : '/register/organization';
      navigate(targetUrl, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your TenantOS account"
      subtitle="Step 1: Set up your personal credentials before onboarding your organization."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#4A7D2A] hover:underline">
              Sign in
            </Link>
          </span>
          <Link to="/" className="font-medium text-[#737373] hover:text-[#252525]">
            Return to Home
          </Link>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div className="rounded-xl border border-[#F7C2C8] bg-[#FDF1F2] px-3.5 py-2.5 text-xs font-medium text-[#B82838]">
            {formError}
          </div>
        ) : null}

        <div>
          <label htmlFor="reg-fullname" className="block text-xs font-medium text-[#252525]">
            Full Name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
            <input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Meera Joshi"
              className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>
          {fieldErrors.fullName ? (
            <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.fullName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="reg-work-email" className="block text-xs font-medium text-[#252525]">
            Work Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
            <input
              id="reg-work-email"
              type="email"
              autoComplete="email"
              required
              value={workEmail}
              onChange={(e) => setWorkEmail(e.target.value)}
              placeholder="meera@kaverifintech.in"
              className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
            />
          </div>
          {fieldErrors.workEmail ? (
            <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.workEmail}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-[#252525]">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-9 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-2 right-2 rounded p-1 text-[#737373] hover:text-[#252525]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password ? (
              <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.password}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="reg-confirm-password"
              className="block text-xs font-medium text-[#252525]"
            >
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
              <input
                id="reg-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-9 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute top-2 right-2 rounded p-1 text-[#737373] hover:text-[#252525]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword ? (
              <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.confirmPassword}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#525252]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#D4D4D4] accent-[#8BCB62]"
            />
            <span>
              I accept the{' '}
              <button
                type="button"
                onClick={() => setLegalDialog('terms')}
                className="font-semibold text-[#526BD6] hover:underline"
              >
                Terms of Service
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={() => setLegalDialog('privacy')}
                className="font-semibold text-[#526BD6] hover:underline"
              >
                Privacy Policy
              </button>
              .
            </span>
          </label>
          {fieldErrors.acceptedTerms ? (
            <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.acceptedTerms}</p>
          ) : null}
        </div>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Creating Account...' : 'Create Account'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {legalDialog ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="font-display text-base font-bold text-[#252525]">
                {legalDialog === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                aria-label="Close"
                className="rounded p-1 text-[#737373] hover:text-[#252525]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#525252]">
              {legalDialog === 'terms'
                ? 'TenantOS workspaces operate with strict tenant-level isolation. Organization administrators are responsible for workspace role assignments, billing configuration, and acceptable API usage.'
                : 'Account credentials are protected using salted cryptographic hashing and strict workspace isolation boundaries. Plaintext passwords are never stored.'}
            </p>
            <div className="mt-5 flex justify-end">
              <Button size="sm" onClick={() => setLegalDialog(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}
