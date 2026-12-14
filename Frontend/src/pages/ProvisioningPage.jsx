import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Rocket } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ProvisioningProgress } from '../components/provisioning/ProvisioningProgress';
import { StepIndicator } from '../components/provisioning/StepIndicator';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { tenantService } from '../services/tenantService';
import { slugifyOrganizationName } from '../utils/formatters';
import {
  BUSINESS_SECTORS,
  CURRENCIES,
  DEPLOYMENT_REGIONS,
  INDIAN_CITIES,
  INDIAN_STATES,
  getRegionLabel,
} from '../utils/localization';
import { isValidOptionalGstin, validateProvisioningStep } from '../utils/validators';

const WIZARD_STEPS = [
  { id: 'org', title: 'Organization', subtitle: 'Name, city & sector' },
  { id: 'isolation', title: 'Database Isolation', subtitle: 'Tenancy topology' },
  { id: 'region', title: 'Region & Billing', subtitle: 'Placement & GST/INR' },
  { id: 'review', title: 'Review & Launch', subtitle: 'Confirm manifest' },
];

const ISOLATION_OPTIONS = [
  {
    id: 'RLS-SHARED',
    title: 'RLS-SHARED',
    subtitle: 'Shared database with repository-enforced tenant scoping',
    detail: 'Ideal for high-density Starter workspaces. Queries inject verified tenantId predicates.',
  },
  {
    id: 'SCHEMA-PER-TENANT',
    title: 'SCHEMA-PER-TENANT',
    subtitle: 'Separate logical database handle per tenant',
    detail: 'Provides zero collection mixing and clean per-tenant backup/restore isolation.',
  },
  {
    id: 'DEDICATED-CELL',
    title: 'DEDICATED-CELL',
    subtitle: 'Dedicated cluster & regional placement option',
    detail: 'Maximum noisy-neighbor containment for regulated fintech and enterprise accounts.',
  },
];

export function ProvisioningPage() {
  const { addToast } = useToast();
  const {
    preferences,
    preselectedIsolationMode,
    setPreselectedIsolationMode,
    refreshTenants,
  } = useControlPlane();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const [form, setForm] = useState({
    organizationName: '',
    slug: '',
    adminEmail: '',
    sector: BUSINESS_SECTORS[0],
    city: 'Bengaluru',
    billingState: preferences.defaultBillingState || 'Karnataka',
    currency: preferences.defaultCurrency || 'INR',
    gstin: '',
    isolationMode: preselectedIsolationMode || preferences.defaultIsolation,
    region: preferences.defaultRegion || 'in-south',
    subscriptionPlan: 'GROWTH',
    initialSeats: 15,
  });

  useEffect(() => {
    if (preselectedIsolationMode) {
      setForm((prev) => ({ ...prev, isolationMode: preselectedIsolationMode }));
      setPreselectedIsolationMode(null);
    }
  }, [preselectedIsolationMode, setPreselectedIsolationMode]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleNext = () => {
    const stepErrors = validateProvisioningStep(step, form);
    if (step === 2 && !isValidOptionalGstin(form.gstin)) {
      stepErrors.gstin = 'Enter a valid 15-character GSTIN or leave blank.';
    }
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((s) => Math.min(3, s + 1));
  };

  const handleProvision = async () => {
    const allErrors = validateProvisioningStep('all', form);
    if (!isValidOptionalGstin(form.gstin)) {
      allErrors.gstin = 'Enter a valid 15-character GSTIN or leave blank.';
    }
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      setStep(0);
      return;
    }

    setRunning(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 420));

    try {
      const res = await tenantService.provisionTenant({ ...form, simulateFailure });
      setResult(res);
      if (res.status === 'COMPLETED') {
        await refreshTenants();
        addToast({
          title: 'Workspace provisioned',
          description: `${res.tenant?.organization} is now active in the Tenant Directory.`,
          tone: 'success',
        });
      } else {
        addToast({
          title: 'Provisioning failed',
          description: res.errorMessage || 'Check the provisioning status log.',
          tone: 'error',
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setStep(0);
    setSimulateFailure(false);
    setForm({
      organizationName: '',
      slug: '',
      adminEmail: '',
      sector: BUSINESS_SECTORS[0],
      city: 'Bengaluru',
      billingState: preferences.defaultBillingState || 'Karnataka',
      currency: preferences.defaultCurrency || 'INR',
      gstin: '',
      isolationMode: preferences.defaultIsolation,
      region: preferences.defaultRegion || 'in-south',
      subscriptionPlan: 'GROWTH',
      initialSeats: 15,
    });
  };

  const projectedPoolLabel =
    form.isolationMode === 'RLS-SHARED'
      ? 'Shared Scoped Pool'
      : form.isolationMode === 'SCHEMA-PER-TENANT'
        ? 'Isolated Logical Namespace'
        : 'Dedicated Regional Cell';

  const indiaRegions = DEPLOYMENT_REGIONS.filter((r) => r.group === 'India (Primary)');
  const intlRegions = DEPLOYMENT_REGIONS.filter((r) => r.group !== 'India (Primary)');

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Tenant Provisioning Wizard
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Configure organization metadata, isolation topology, configurable regional options, and INR/GST billing defaults.
        </p>
      </div>

      <StepIndicator steps={WIZARD_STEPS} currentStep={step} onSelectStep={setStep} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <Card>
            {step === 0 ? (
              <div className="space-y-4">
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  1. Organization Details
                </h2>

                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={form.organizationName}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateField('organizationName', val);
                      updateField('slug', slugifyOrganizationName(val));
                    }}
                    placeholder="Narmada Cloud Systems Pvt. Ltd."
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                  {errors.organizationName ? (
                    <p className="mt-1 text-xs text-[#E94B5B]">{errors.organizationName}</p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Workspace Slug
                    </label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => updateField('slug', e.target.value.toLowerCase())}
                      placeholder="narmada-cloud"
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                    />
                    {errors.slug ? (
                      <p className="mt-1 text-xs text-[#E94B5B]">{errors.slug}</p>
                    ) : (
                      <p className="mt-1 font-mono text-xs text-[#737373]">
                        Endpoint: {form.slug || 'workspace'}.{preferences.workspaceDomain}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Primary Administrator Email
                    </label>
                    <input
                      type="email"
                      value={form.adminEmail}
                      onChange={(e) => updateField('adminEmail', e.target.value)}
                      placeholder="admin@narmadacloud.in"
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                    />
                    {errors.adminEmail ? (
                      <p className="mt-1 text-xs text-[#E94B5B]">{errors.adminEmail}</p>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Industry Sector
                    </label>
                    <select
                      value={form.sector}
                      onChange={(e) => updateField('sector', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525]"
                    >
                      {BUSINESS_SECTORS.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Primary City Hub
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525]"
                    >
                      <optgroup label="Indian Cities">
                        {INDIAN_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="International">
                        <option value="Singapore">Singapore</option>
                        <option value="Dubai">Dubai</option>
                        <option value="Frankfurt">Frankfurt</option>
                        <option value="London">London</option>
                        <option value="Ashburn, Virginia">Ashburn, Virginia</option>
                      </optgroup>
                    </select>
                  </div>
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-4">
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  2. Database Isolation Configuration
                </h2>

                <div className="space-y-3">
                  {ISOLATION_OPTIONS.map((opt) => {
                    const selected = form.isolationMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateField('isolationMode', opt.id)}
                        className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-[#8BCB62] bg-[#F2FAED]'
                            : 'border-[#EAEAEA] bg-white hover:bg-[#FFFAFA]'
                        }`}
                      >
                        <div>
                          <div className="font-mono text-xs font-semibold text-[#252525]">
                            {opt.title}
                          </div>
                          <div className="mt-0.5 text-sm font-medium text-[#252525]">
                            {opt.subtitle}
                          </div>
                          <p className="mt-1 text-xs text-[#737373]">{opt.detail}</p>
                        </div>
                        {selected ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4A7D2A]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  3. Deployment Region, Plan &amp; GST Profile
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Configurable Deployment Region
                    </label>
                    <select
                      value={form.region}
                      onChange={(e) => updateField('region', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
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

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Subscription Plan (INR)
                    </label>
                    <select
                      value={form.subscriptionPlan}
                      onChange={(e) => updateField('subscriptionPlan', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                    >
                      <option value="STARTER">Starter (₹4,999/mo · 25 seats)</option>
                      <option value="GROWTH">Growth (₹24,999/mo · 150 seats)</option>
                      <option value="ENTERPRISE">Enterprise (₹1,25,000/mo · 1,000 seats)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Initial Seats
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={form.initialSeats}
                      onChange={(e) => updateField('initialSeats', Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-sm text-[#252525] tabular-nums focus:border-[#8BCB62] focus:outline-none"
                    />
                    {errors.initialSeats ? (
                      <p className="mt-1 text-xs text-[#E94B5B]">{errors.initialSeats}</p>
                    ) : null}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Billing Currency
                    </label>
                    <select
                      value={form.currency}
                      onChange={(e) => updateField('currency', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525]"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} ({c.symbol.trim()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Billing State
                    </label>
                    <select
                      value={form.billingState}
                      onChange={(e) => updateField('billingState', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#252525]">
                    GSTIN <span className="font-normal text-[#737373]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={form.gstin}
                    onChange={(e) => updateField('gstin', e.target.value.toUpperCase())}
                    placeholder="29AAACN1234F1Z5"
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-sm text-[#252525] uppercase focus:border-[#8BCB62] focus:outline-none"
                  />
                  {errors.gstin ? <p className="mt-1 text-xs text-[#E94B5B]">{errors.gstin}</p> : null}
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-4">
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  4. Configuration Review
                </h2>

                <dl className="divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-[#FFFAFA]">
                  {[
                    ['Organization', form.organizationName],
                    ['Sector & City', `${form.sector} · ${form.city}`],
                    ['Subdomain', `${form.slug}.${preferences.workspaceDomain}`],
                    ['Admin Email', form.adminEmail],
                    ['Isolation Mode', form.isolationMode],
                    ['Storage Allocation', projectedPoolLabel],
                    ['Deployment Region', getRegionLabel(form.region)],
                    ['Billing Profile', `${form.currency} · ${form.billingState}${form.gstin ? ` · ${form.gstin}` : ''}`],
                    ['Subscription Tier', form.subscriptionPlan],
                    ['Initial Seats', String(form.initialSeats)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-xs">
                      <dt className="text-[#737373]">{k}</dt>
                      <dd className="text-right font-mono font-semibold text-[#252525]">{v}</dd>
                    </div>
                  ))}
                </dl>

                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#EAEAEA] bg-white px-3.5 py-2.5 text-xs text-[#737373]">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="accent-[#E94B5B]"
                  />
                  Test regional provisioning rollback handling
                </label>
              </div>
            ) : null}

            <div className="mt-6 flex items-center justify-between border-t border-[#EAEAEA] pt-4">
              <Button
                variant="secondary"
                disabled={step === 0 || running}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>

              {step < 3 ? (
                <Button onClick={handleNext}>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={handleProvision} disabled={running}>
                  <Rocket className="h-4 w-4" />
                  {running ? 'Provisioning...' : 'Provision Workspace'}
                </Button>
              )}
            </div>
          </Card>
        </div>

        <div className="xl:col-span-5">
          <ProvisioningProgress running={running} result={result} onReset={handleReset} />
        </div>
      </div>
    </div>
  );
}
