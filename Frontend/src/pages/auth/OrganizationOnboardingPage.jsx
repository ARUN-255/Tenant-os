import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Globe2,
  Layers,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useControlPlane } from '../../context/ControlPlaneContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { formatCurrency, slugifyOrganizationName } from '../../utils/formatters';
import { BUSINESS_SECTORS, CURRENCIES, DEPLOYMENT_REGIONS, getRegionLabel } from '../../utils/localization';
import { isValidEmail, validateOrganizationStep } from '../../utils/validators';

const WIZARD_STEPS = [
  { id: 0, label: 'Organization Details' },
  { id: 1, label: 'Workspace Config' },
  { id: 2, label: 'Review & Launch' },
];

const COUNTRIES = [
  'India',
  'Singapore',
  'United Arab Emirates',
  'United Kingdom',
  'Germany',
  'United States',
  'Australia',
];

const PLAN_OPTIONS = [
  { id: 'STARTER', label: 'Starter', monthlyInr: 4999, defaultIsolation: 'RLS-SHARED', seats: 25 },
  { id: 'GROWTH', label: 'Growth', monthlyInr: 24999, defaultIsolation: 'SCHEMA-PER-TENANT', seats: 150 },
  { id: 'ENTERPRISE', label: 'Enterprise', monthlyInr: 125000, defaultIsolation: 'DEDICATED-CELL', seats: 1000 },
];

const ISOLATION_OPTIONS = [
  { id: 'RLS-SHARED', label: 'RLS-Shared (Row-Level Security)' },
  { id: 'SCHEMA-PER-TENANT', label: 'Schema-per-Tenant (Isolated Namespace)' },
  { id: 'DEDICATED-CELL', label: 'Dedicated Cell (Single-Tenant Compute)' },
];

export function OrganizationOnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { pendingAccount, completeOrganizationOnboarding } = useAuth();
  const { refreshTenants } = useControlPlane();
  const { addToast } = useToast();

  const paramPlan = searchParams.get('plan');
  const initialPlan = ['STARTER', 'GROWTH', 'ENTERPRISE'].includes(paramPlan) ? paramPlan : 'GROWTH';
  const initialIsolation =
    PLAN_OPTIONS.find((p) => p.id === initialPlan)?.defaultIsolation || 'SCHEMA-PER-TENANT';

  const [step, setStep] = useState(0);
  const [accountName, setAccountName] = useState(() => pendingAccount?.fullName || '');
  const [accountEmail, setAccountEmail] = useState(() => pendingAccount?.email || '');

  const [organizationName, setOrganizationName] = useState('');
  const [industry, setIndustry] = useState(BUSINESS_SECTORS[0]);
  const [country, setCountry] = useState('India');
  const [organizationEmail, setOrganizationEmail] = useState(() => pendingAccount?.email || '');

  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceNameEdited, setWorkspaceNameEdited] = useState(false);
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [region, setRegion] = useState('in-south');
  const [subscriptionPlan, setSubscriptionPlan] = useState(initialPlan);
  const [isolationMode, setIsolationMode] = useState(initialIsolation);
  const [currency, setCurrency] = useState('INR');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [welcomeResult, setWelcomeResult] = useState(null);

  const indiaRegions = DEPLOYMENT_REGIONS.filter((r) => r.group === 'India (Primary)');
  const intlRegions = DEPLOYMENT_REGIONS.filter((r) => r.group !== 'India (Primary)');
  const slugStatus = slug ? authService.isSlugAvailable(slug) : null;

  useEffect(() => {
    if (!welcomeResult) return undefined;
    const timer = setTimeout(() => {
      navigate('/workspace', { replace: true });
    }, 2400);
    return () => clearTimeout(timer);
  }, [welcomeResult, navigate]);

  const handleOrgNameChange = (value) => {
    setOrganizationName(value);
    if (!workspaceNameEdited) {
      setWorkspaceName(value);
    }
    if (!slugEdited) {
      setSlug(slugifyOrganizationName(value));
    }
  };

  const handleCountryChange = (nextCountry) => {
    setCountry(nextCountry);
    if (nextCountry === 'India') {
      setCurrency('INR');
      if (!region.startsWith('in-')) setRegion('in-south');
    } else if (nextCountry === 'Singapore') {
      setCurrency('SGD');
      setRegion('ap-southeast');
    } else if (nextCountry === 'United Arab Emirates') {
      setCurrency('AED');
      setRegion('me-uae');
    } else if (nextCountry === 'United Kingdom') {
      setCurrency('GBP');
      setRegion('eu-london');
    } else if (nextCountry === 'Germany') {
      setCurrency('EUR');
      setRegion('eu-central');
    } else {
      setCurrency('USD');
      setRegion('us-east');
    }
  };

  const handlePlanChange = (nextPlan) => {
    setSubscriptionPlan(nextPlan);
    const match = PLAN_OPTIONS.find((p) => p.id === nextPlan);
    if (match) {
      setIsolationMode(match.defaultIsolation);
    }
  };

  const handleNextStep = () => {
    setFormError('');
    const errors = validateOrganizationStep(step, {
      organizationName,
      industry,
      country,
      organizationEmail,
      workspaceName,
      slug,
      region,
      subscriptionPlan,
    });

    if (step === 0 && !pendingAccount) {
      if (accountName.trim().length < 2) {
        errors.accountName = 'Enter the workspace administrator full name.';
      }
      if (!isValidEmail(accountEmail)) {
        errors.accountEmail = 'Enter a valid administrator email address.';
      }
    }

    if (step === 1 && slugStatus && !slugStatus.available) {
      errors.slug = slugStatus.reason;
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setStep((prev) => Math.min(prev + 1, 2));
  };

  const handleCompleteOnboarding = async () => {
    setFormError('');
    setSubmitting(true);
    try {
      const result = await completeOrganizationOnboarding({
        fullName: pendingAccount?.fullName || accountName,
        accountEmail: pendingAccount?.email || accountEmail || organizationEmail,
        organizationName,
        industry,
        country,
        organizationEmail,
        workspaceName,
        slug,
        region,
        subscriptionPlan,
        isolationMode,
        currency,
      });
      await refreshTenants();
      addToast({
        title: 'Organization workspace created',
        description: `${result.tenant.organization} is now active.`,
        tone: 'success',
      });
      setWelcomeResult(result);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to complete onboarding.');
    } finally {
      setSubmitting(false);
    }
  };

  if (welcomeResult) {
    const { tenant, user } = welcomeResult;
    return (
      <AuthShell
        title="Welcome to your TenantOS Workspace"
        subtitle="Your isolated organization workspace has been initialized."
      >
        <div className="space-y-5 rounded-2xl border border-[#CDE7BC] bg-[#F2FAED] p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#4A7D2A]" />
            <div>
              <h3 className="font-display text-lg font-bold text-[#252525]">
                {tenant.organization} is ready
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                Signed in as <span className="font-semibold text-[#252525]">{user.fullName}</span>{' '}
                (Workspace Admin). Redirecting you to your Workspace Portal...
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#CDE7BC] bg-white p-4 text-xs sm:grid-cols-2">
            <div>
              <div className="text-[#737373]">Workspace Subdomain</div>
              <div className="mt-0.5 font-mono font-semibold text-[#252525]">
                {tenant.subdomain}
              </div>
            </div>
            <div>
              <div className="text-[#737373]">Deployment Region</div>
              <div className="mt-0.5 font-semibold text-[#252525]">
                {getRegionLabel(tenant.region)}
              </div>
            </div>
            <div>
              <div className="text-[#737373]">Isolation Strategy</div>
              <div className="mt-0.5 font-mono font-semibold text-[#252525]">
                {tenant.isolationMode}
              </div>
            </div>
            <div>
              <div className="text-[#737373]">Active Plan</div>
              <div className="mt-0.5 font-semibold text-[#252525]">
                {tenant.subscriptionPlan} ({tenant.currency})
              </div>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => navigate('/workspace', { replace: true })}
            className="w-full"
          >
            Enter Workspace Portal
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </AuthShell>
    );
  }

  const selectedPlanSpec = PLAN_OPTIONS.find((p) => p.id === subscriptionPlan) || PLAN_OPTIONS[1];

  return (
    <AuthShell
      title="Set up your organization"
      subtitle="Step 2: Configure your organization profile, workspace slug, and deployment region."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>
            Need to switch account?{' '}
            <Link to="/register" className="font-semibold text-[#4A7D2A] hover:underline">
              Create another user account
            </Link>
          </span>
          <Link to="/login" className="font-medium text-[#526BD6] hover:underline">
            Sign in instead
          </Link>
        </div>
      }
    >
      {/* Stepper */}
      <div className="mb-6 grid grid-cols-3 gap-2">
        {WIZARD_STEPS.map((s, idx) => {
          const isCompleted = idx < step;
          const isActive = idx === step;
          return (
            <div
              key={s.id}
              className={`rounded-xl border px-3 py-2.5 text-xs ${
                isActive
                  ? 'border-[#252525] bg-[#FFFAFA]'
                  : isCompleted
                    ? 'border-[#CDE7BC] bg-[#F2FAED]'
                    : 'border-[#EAEAEA] bg-white'
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold text-[#252525]">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                    isCompleted
                      ? 'bg-[#8BCB62] text-[#1A2B10]'
                      : isActive
                        ? 'bg-[#252525] text-white'
                        : 'bg-[#EAEAEA] text-[#525252]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span className="truncate">{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {pendingAccount ? (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-[#CDE7BC] bg-[#F2FAED] px-3.5 py-2.5 text-xs text-[#252525]">
          <span>
            Account owner: <span className="font-semibold">{pendingAccount.fullName}</span> (
            <span className="font-mono">{pendingAccount.email}</span>)
          </span>
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#4A7D2A]" />
        </div>
      ) : null}

      {formError ? (
        <div className="mb-4 rounded-xl border border-[#F7C2C8] bg-[#FDF1F2] px-3.5 py-2.5 text-xs font-medium text-[#B82838]">
          {formError}
        </div>
      ) : null}

      {/* STEP 1: Organization Details */}
      {step === 0 ? (
        <div className="space-y-4">
          {!pendingAccount ? (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="org-owner-name" className="block text-xs font-medium text-[#252525]">
                  Your Full Name
                </label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
                  <input
                    id="org-owner-name"
                    type="text"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="Meera Joshi"
                    className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>
                {fieldErrors.accountName ? (
                  <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.accountName}</p>
                ) : null}
              </div>
              <div>
                <label htmlFor="org-owner-email" className="block text-xs font-medium text-[#252525]">
                  Account Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
                  <input
                    id="org-owner-email"
                    type="email"
                    value={accountEmail}
                    onChange={(e) => {
                      setAccountEmail(e.target.value);
                      if (!organizationEmail) setOrganizationEmail(e.target.value);
                    }}
                    placeholder="meera@company.in"
                    className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>
                {fieldErrors.accountEmail ? (
                  <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.accountEmail}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div>
            <label htmlFor="ob-org-name" className="block text-xs font-medium text-[#252525]">
              Organization Name
            </label>
            <div className="relative mt-1.5">
              <Building2 className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
              <input
                id="ob-org-name"
                type="text"
                value={organizationName}
                onChange={(e) => handleOrgNameChange(e.target.value)}
                placeholder="Kaveri FinTech Pvt. Ltd."
                className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
            </div>
            {fieldErrors.organizationName ? (
              <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.organizationName}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-industry" className="block text-xs font-medium text-[#252525]">
                Industry
              </label>
              <select
                id="ob-industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
              >
                {BUSINESS_SECTORS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
              {fieldErrors.industry ? (
                <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.industry}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="ob-country" className="block text-xs font-medium text-[#252525]">
                Country
              </label>
              <select
                id="ob-country"
                value={country}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {fieldErrors.country ? (
                <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.country}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="ob-org-email" className="block text-xs font-medium text-[#252525]">
              Organization Contact Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
              <input
                id="ob-org-email"
                type="email"
                value={organizationEmail}
                onChange={(e) => setOrganizationEmail(e.target.value)}
                placeholder="ops@kaverifintech.in"
                className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
            </div>
            {fieldErrors.organizationEmail ? (
              <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.organizationEmail}</p>
            ) : null}
          </div>

          <Button type="button" onClick={handleNextStep} className="w-full">
            Continue to Workspace Configuration
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      {/* STEP 2: Workspace Configuration */}
      {step === 1 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-ws-name" className="block text-xs font-medium text-[#252525]">
                Workspace Name
              </label>
              <input
                id="ob-ws-name"
                type="text"
                value={workspaceName}
                onChange={(e) => {
                  setWorkspaceNameEdited(true);
                  setWorkspaceName(e.target.value);
                }}
                placeholder="Kaveri Production"
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
              {fieldErrors.workspaceName ? (
                <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.workspaceName}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="ob-slug" className="block text-xs font-medium text-[#252525]">
                Unique Workspace Slug
              </label>
              <input
                id="ob-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                }}
                placeholder="kaveri-fintech"
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
              />
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="truncate font-mono text-[#737373]">
                  {slug || 'workspace'}.tenantos.app
                </span>
                {slugStatus ? (
                  <span className={slugStatus.available ? 'font-medium text-[#4A7D2A]' : 'text-[#B82838]'}>
                    {slugStatus.reason}
                  </span>
                ) : null}
              </div>
              {fieldErrors.slug ? (
                <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.slug}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-region" className="block text-xs font-medium text-[#252525]">
                Preferred Deployment Region
              </label>
              <div className="relative mt-1.5">
                <Globe2 className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
                <select
                  id="ob-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-xs text-[#252525]"
                >
                  <optgroup label="India (Primary)">
                    {indiaRegions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label} ({r.cities.slice(0, 2).join(', ')})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="International">
                    {intlRegions.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
              {fieldErrors.region ? (
                <p className="mt-1 text-xs text-[#B82838]">{fieldErrors.region}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="ob-currency" className="block text-xs font-medium text-[#252525]">
                Default Billing Currency
              </label>
              <select
                id="ob-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-plan" className="block text-xs font-medium text-[#252525]">
                Initial Workspace Plan
              </label>
              <select
                id="ob-plan"
                value={subscriptionPlan}
                onChange={(e) => handlePlanChange(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
              >
                {PLAN_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} ({formatCurrency(p.monthlyInr, currency)}/mo · {p.seats} seats)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ob-isolation" className="block text-xs font-medium text-[#252525]">
                Isolation Configuration
              </label>
              <div className="relative mt-1.5">
                <Layers className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#737373]" />
                <select
                  id="ob-isolation"
                  value={isolationMode}
                  onChange={(e) => setIsolationMode(e.target.value)}
                  className="w-full rounded-lg border border-[#EAEAEA] bg-white py-2 pr-3 pl-9 text-xs text-[#252525]"
                >
                  {ISOLATION_OPTIONS.map((iso) => (
                    <option key={iso.id} value={iso.id}>
                      {iso.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setStep(0)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button type="button" onClick={handleNextStep} className="flex-1">
              Review Configuration
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}

      {/* STEP 3: Review */}
      {step === 2 ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2.5">
              <span className="text-xs font-semibold text-[#252525]">Organization Details</span>
              <button
                type="button"
                onClick={() => setStep(0)}
                className="text-xs font-semibold text-[#526BD6] hover:underline"
              >
                Edit
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#737373]">Organization Name</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">{organizationName}</dd>
              </div>
              <div>
                <dt className="text-[#737373]">Industry</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">{industry}</dd>
              </div>
              <div>
                <dt className="text-[#737373]">Country</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">{country}</dd>
              </div>
              <div>
                <dt className="text-[#737373]">Organization Email</dt>
                <dd className="mt-0.5 font-mono text-[#252525]">{organizationEmail}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-2.5">
              <span className="text-xs font-semibold text-[#252525]">Workspace Configuration</span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-[#526BD6] hover:underline"
              >
                Edit
              </button>
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[#737373]">Workspace Name</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">{workspaceName}</dd>
              </div>
              <div>
                <dt className="text-[#737373]">Subdomain</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#252525]">
                  {slug}.tenantos.app
                </dd>
              </div>
              <div>
                <dt className="text-[#737373]">Deployment Region</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">{getRegionLabel(region)}</dd>
              </div>
              <div>
                <dt className="text-[#737373]">Plan &amp; Isolation</dt>
                <dd className="mt-0.5 font-semibold text-[#252525]">
                  {selectedPlanSpec.label} ({formatCurrency(selectedPlanSpec.monthlyInr, currency)}
                  /mo) · {isolationMode}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setStep(1)}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={handleCompleteOnboarding}
              className="flex-1"
            >
              {submitting ? 'Provisioning Workspace...' : 'Create Workspace'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}
