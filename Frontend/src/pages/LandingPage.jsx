import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Code2,
  CreditCard,
  Database,
  Globe2,
  KeyRound,
  Layers,
  Lock,
  Palette,
  Server,
  Shield,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import heroArchitectureImg from '../assets/images/tenantos_architecture_hero_1797006077142.jpg';
import bengaluruHubImg from '../assets/images/bengaluru_engineering_hub_1797006079467.jpg';
import { LandingFooter } from '../components/landing/LandingFooter';
import { LandingHeader } from '../components/landing/LandingHeader';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import {
  calculateGstBreakdown,
  CURRENCIES,
  DEPLOYMENT_REGIONS,
  PAYMENT_METHODS,
} from '../utils/localization';

const ARCHITECTURE_LAYERS = [
  {
    id: 'ingress',
    title: '01 · Subdomain & Edge Ingress',
    summary: 'Resolves tenant slugs at the edge and tags every inbound request with strict workspace context.',
    detail:
      'Every registered organization receives an isolated subdomain route (for example, bharatcloud.tenantos.app). Edge middleware resolves the tenant slug before any application handler executes, rejecting unregistered or suspended workspace hosts cleanly.',
    specs: [
      'Deterministic slug validation and reserved-host protection',
      'TLS termination and workspace-scoped CORS headers',
      'Supports custom domain mapping for white-label organizations',
    ],
    accent: '#8BCB62',
    softBg: '#F2FAED',
    textTone: '#4A7D2A',
  },
  {
    id: 'context',
    title: '02 · Identity & Portal Separation',
    summary: 'Keeps Platform Operators and Customer Workspaces strictly separated.',
    detail:
      'Verified session claims bind user roles, organization membership, and portal scope. Platform operators govern fleet infrastructure in the Control Plane, while client admins, operations managers, and viewers interact exclusively with their own isolated Workspace Portal.',
    specs: [
      'Four distinct RBAC personas with explicit permission sets',
      'Zero cross-tenant data leakage across organization views',
      'Signed, short-lived session boundaries with strict tenant enforcement',
    ],
    accent: '#526BD6',
    softBg: '#EFF2FC',
    textTone: '#394EA8',
  },
  {
    id: 'isolation',
    title: '03 · Storage Isolation Engine',
    summary: 'Supports RLS-Shared, Schema-per-Tenant, and Dedicated Cell topologies from one control plane.',
    detail:
      'Startups onboard instantly onto row-level isolated shared clusters, growing SMEs upgrade smoothly to dedicated logical namespaces, and regulated enterprises run on single-tenant regional cells with strict key boundaries.',
    specs: [
      'RLS-SHARED: Cost-efficient row-level tenant policy enforcement',
      'SCHEMA-PER-TENANT: Isolated logical namespace per organization',
      'DEDICATED-CELL: Physically isolated cluster and storage pool',
    ],
    accent: '#F5AD38',
    softBg: '#FEF8EC',
    textTone: '#A36606',
  },
  {
    id: 'metering',
    title: '04 · Metering & Financial Ledger',
    summary: 'Tracks API calls, active seats, and storage quotas with transparent INR & GST billing output.',
    detail:
      'Every workspace records monthly API call consumption, storage utilization, and seat headroom against plan thresholds. Billing calculations natively model INR (₹), multi-currency display, GSTIN metadata, CGST/SGST vs IGST tax splits, and UPI/RuPay/NEFT rails.',
    specs: [
      'Real-time quota progress bars and overage alert thresholds',
      'Automatic CGST 9% + SGST 9% vs IGST 18% GST preview engine',
      'Exportable invoice summaries ready for backend PDF generation',
    ],
    accent: '#9564C8',
    softBg: '#F5EFFB',
    textTone: '#6E429E',
  },
];

const ISOLATION_MODELS = [
  {
    id: 'RLS-SHARED',
    name: 'RLS-Shared',
    planFit: 'Starter Tier · Rapid Onboarding',
    description:
      'Multi-tenant shared tables safeguarded by mandatory tenant context and row-level security policies.',
    provisionTime: '~15 seconds',
    blastRadius: 'Policy-scoped row boundaries',
    recommendedFor: 'Early-stage SaaS teams and high-density workspace onboarding.',
    accent: '#8BCB62',
    softBg: '#F2FAED',
    textTone: '#4A7D2A',
  },
  {
    id: 'SCHEMA-PER-TENANT',
    name: 'Schema-per-Tenant',
    planFit: 'Growth Tier · Balanced Isolation',
    description:
      'Dedicated logical schema namespace per organization inside regional compute pools for clean migration boundaries.',
    provisionTime: '~45 seconds',
    blastRadius: 'Isolated database schema namespace',
    recommendedFor: 'Scaling B2B companies requiring independent backups and custom extensions.',
    accent: '#526BD6',
    softBg: '#EFF2FC',
    textTone: '#394EA8',
  },
  {
    id: 'DEDICATED-CELL',
    name: 'Dedicated Cell',
    planFit: 'Enterprise Tier · Maximum Residency',
    description:
      'Single-tenant database handle, dedicated compute pool, and strict regional placement with zero noisy neighbors.',
    provisionTime: '~3 minutes',
    blastRadius: 'Dedicated single-tenant cluster cell',
    recommendedFor: 'Fintech, healthcare, and regulated enterprises with strict residency requirements.',
    accent: '#9564C8',
    softBg: '#F5EFFB',
    textTone: '#6E429E',
  },
];

const RBAC_MATRIX = [
  {
    capability: 'Global Tenant Provisioning & Cluster Config',
    superAdmin: true,
    workspaceAdmin: false,
    opsManager: false,
    viewer: false,
  },
  {
    capability: 'Platform Security Policies & Cross-Tenant Audits',
    superAdmin: true,
    workspaceAdmin: false,
    opsManager: false,
    viewer: false,
  },
  {
    capability: 'Invite & Manage Organization Team Members',
    superAdmin: true,
    workspaceAdmin: true,
    opsManager: false,
    viewer: false,
  },
  {
    capability: 'Upgrade Workspace Plan & Manage GST Billing',
    superAdmin: true,
    workspaceAdmin: true,
    opsManager: false,
    viewer: false,
  },
  {
    capability: 'Configure White-Label Portal Branding',
    superAdmin: true,
    workspaceAdmin: true,
    opsManager: true,
    viewer: false,
  },
  {
    capability: 'Inspect Workspace KPIs, Usage & Invoices',
    superAdmin: true,
    workspaceAdmin: true,
    opsManager: true,
    viewer: true,
  },
];

const FEATURE_HIGHLIGHTS = [
  {
    title: 'Automated Workspace Provisioning',
    description:
      'Provision slugs, isolation handles, default roles, and regional edge routes through deterministic step-by-step manifests.',
    icon: Server,
    softBg: '#F2FAED',
    textTone: '#4A7D2A',
  },
  {
    title: 'Dual Control Plane & Portal',
    description:
      'Clean separation between internal operator governance (/admin) and simplified customer self-service (/workspace).',
    icon: Layers,
    softBg: '#EFF2FC',
    textTone: '#394EA8',
  },
  {
    title: 'White-Label Organization Branding',
    description:
      'Let each customer upload their mark, pick primary accents, and customize login messaging for their own teams.',
    icon: Palette,
    softBg: '#F5EFFB',
    textTone: '#6E429E',
  },
  {
    title: 'Granular API & Seat Metering',
    description:
      'Monitor monthly request allowances, storage footprint, and seat ceilings with clear threshold notifications.',
    icon: Activity,
    softBg: '#FEF8EC',
    textTone: '#A36606',
  },
  {
    title: 'India-First Financial Readiness',
    description:
      'Built around INR (₹) numbering, GSTIN validation, CGST/SGST vs IGST tax breakdowns, UPI AutoPay, and multi-currency options.',
    icon: CreditCard,
    softBg: '#FDF1F2',
    textTone: '#B82838',
  },
  {
    title: 'Role-Based Access Governance',
    description:
      'Enforce clear capability boundaries across Super Admin, Workspace Admin, Operations Manager, and Read-Only Viewer roles.',
    icon: ShieldCheck,
    softBg: '#F2FAED',
    textTone: '#4A7D2A',
  },
];

const PRICING_PLANS = [
  {
    id: 'STARTER',
    name: 'Starter',
    monthlyInr: 4999,
    isolation: 'RLS-Shared',
    seats: 'Up to 25 team seats',
    apiAllowance: '500K monthly API requests',
    storage: '10 GB managed workspace storage',
    description: 'Ideal for early-stage SaaS products onboarding their first B2B customers.',
    features: [
      'Subdomain workspace provisioning',
      'Row-Level Security tenant isolation',
      'Standard RBAC (Admin, Manager, Viewer)',
      'INR & multi-currency invoice previews',
    ],
    featured: false,
    accent: '#8BCB62',
    buttonBg: '#FFFFFF',
    buttonText: '#252525',
  },
  {
    id: 'GROWTH',
    name: 'Growth',
    monthlyInr: 24999,
    isolation: 'Schema-per-Tenant',
    seats: 'Up to 150 team seats',
    apiAllowance: '5M monthly API requests',
    storage: '100 GB isolated workspace storage',
    description: 'Built for scaling Indian and global SaaS companies needing white-label control.',
    features: [
      'Dedicated Schema-per-Tenant isolation',
      'White-label logo, colors & login theme',
      'Configurable Indian & APAC deployment regions',
      'GSTIN tax breakdown & UPI / NetBanking support',
    ],
    featured: true,
    accent: '#526BD6',
    buttonBg: '#8BCB62',
    buttonText: '#1A2B10',
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    monthlyInr: 125000,
    isolation: 'Dedicated Cell',
    seats: 'Up to 1,000 team seats',
    apiAllowance: '50M monthly API requests',
    storage: '1 TB single-tenant storage',
    description: 'Designed for regulated enterprises requiring dedicated infrastructure cells.',
    features: [
      'Dedicated single-tenant regional cluster cell',
      'Custom RBAC policies & security audit stream',
      'Multi-region failover options & priority SLA',
      'Custom domain & enterprise procurement invoicing',
    ],
    featured: false,
    accent: '#9564C8',
    buttonBg: '#FFFFFF',
    buttonText: '#252525',
  },
];

const DOC_TABS = [
  {
    id: 'quickstart',
    label: 'Onboarding Flow',
    title: 'Account Creation to Isolated Workspace in Two Stages',
    summary:
      'TenantOS separates personal identity creation from organization workspace setup so teams can configure workspace names, regions, and isolation models deliberately.',
    specHeading: 'Guided Onboarding Architecture',
    highlights: [
      {
        label: 'Stage 1 · Identity Verification',
        detail: 'Create an account with work email, strong password validation, and terms consent.',
      },
      {
        label: 'Stage 2 · Organization Details',
        detail: 'Specify organization name, primary industry sector, country, and contact email.',
      },
      {
        label: 'Stage 3 · Workspace Configuration',
        detail: 'Reserve a unique workspace subdomain, regional placement, currency, and isolation tier.',
      },
      {
        label: 'Stage 4 · Portal Launch',
        detail: 'Automatic initialization transitions organization owners directly into their Workspace Portal.',
      },
    ],
  },
  {
    id: 'isolation',
    label: 'Isolation Topologies',
    title: 'Selecting Between RLS-Shared, Schema, and Dedicated Cells',
    summary:
      'Every workspace provisioning profile binds an isolation strategy and regional placement policy without locking organizations into a single tier forever.',
    specHeading: 'Supported Workspace Isolation Tiers',
    highlights: [
      {
        label: 'RLS-Shared',
        detail: 'High-density shared clusters protected by mandatory tenant-scoped query enforcement.',
      },
      {
        label: 'Schema-per-Tenant',
        detail: 'Isolated logical storage namespace per organization with independent backup boundaries.',
      },
      {
        label: 'Dedicated Cell',
        detail: 'Single-tenant cluster placement tailored for fintech, healthcare, and regulated teams.',
      },
      {
        label: 'Elastic Upgrades',
        detail: 'Upgrade between isolation models smoothly as compliance and throughput grow.',
      },
    ],
  },
  {
    id: 'contracts',
    label: 'Enterprise Security',
    title: 'Cryptographic Credential Protection & Boundary Enforcement',
    summary:
      'TenantOS applies defense-in-depth protections across authentication, session lifecycles, and tenant boundaries.',
    specHeading: 'Built-In Security Safeguards',
    highlights: [
      {
        label: 'Salted Credential Hashing',
        detail: 'Passwords are never stored in plaintext or exposed in browser persistence layers.',
      },
      {
        label: 'Brute-Force Rate Protection',
        detail: 'Repeated failed sign-in attempts trigger automatic cooldown protection.',
      },
      {
        label: 'Role-Scoped Access Control',
        detail: 'Strict capability enforcement across Super Admin, Workspace Admin, Manager, and Viewer roles.',
      },
      {
        label: 'Cross-Tenant Isolation Guard',
        detail: 'Requests are scoped strictly to the verified organization context with audit logging.',
      },
    ],
  },
  {
    id: 'billing',
    label: 'INR & GST Engine',
    title: 'Localized Financial Management Built for Indian Compliance',
    summary:
      'Pricing uses Indian numbering conventions (₹4,999, ₹24,999, ₹1,25,000) alongside automatic intra-state and inter-state GST tax calculation.',
    specHeading: 'Financial & Tax Readiness',
    highlights: [
      {
        label: 'Intra-State Billing',
        detail: 'Automatically splits 18% GST into 9% CGST and 9% SGST for Karnataka accounts.',
      },
      {
        label: 'Inter-State & Export',
        detail: 'Applies 18% IGST across other Indian states and zero-rated export mode globally.',
      },
      {
        label: 'Indian Payment Rails',
        detail: 'Supports UPI AutoPay mandates, RuPay/Corporate Cards, and NEFT/RTGS settlement.',
      },
      {
        label: 'Multi-Currency Support',
        detail: 'Switch cleanly between INR, USD, AED, SGD, EUR, and GBP per workspace.',
      },
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: 'How are the Platform Control Plane and Client Workspace Portal separated?',
    a: 'Platform operators with Super Admin authorization manage global organizations, regional provisioning, isolation topology, global RBAC, and compliance policies inside the Control Plane. Organization customers sign into a dedicated Workspace Portal strictly scoped to their own team, usage, branding, and invoices.',
  },
  {
    q: 'Are all Indian and international regions configurable during workspace setup?',
    a: 'Yes. TenantOS supports configurable region selection across India Central, India West, India South, Singapore, UAE, Frankfurt, London, and US East so organizations can align workspace placement with regional compliance needs.',
  },
  {
    q: 'How does INR (₹) pricing and GST breakdown work?',
    a: 'All plans default to Indian Rupee formatting (₹4,999, ₹24,999, ₹1,25,000) with currency switching for international teams. For Indian billing addresses, intra-state Karnataka billing computes 9% CGST + 9% SGST while inter-state Indian billing computes 18% IGST.',
  },
  {
    q: 'How does TenantOS protect organization accounts and credentials?',
    a: 'Authentication enforces salted cryptographic hashing, brute-force sign-in throttling, non-enumerating error responses, and strict tenant boundary checks so unauthorized visitors cannot inspect internal identifiers or access other organizations.',
  },
  {
    q: 'Can organizations migrate from RLS-Shared to Dedicated Cell later?',
    a: 'Yes. Tenants can start on RLS-Shared or Schema-per-Tenant and upgrade to Dedicated Cell isolation as security, throughput, or compliance requirements expand.',
  },
];

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: 'easeOut' },
};

export function LandingPage() {
  const { addToast } = useToast();

  const [activeLayerId, setActiveLayerId] = useState('ingress');
  const [selectedIsolationId, setSelectedIsolationId] = useState('SCHEMA-PER-TENANT');
  const [selectedRegionGroup, setSelectedRegionGroup] = useState('India (Primary)');
  const [selectedBillingPlanId, setSelectedBillingPlanId] = useState('GROWTH');
  const [billingState, setBillingState] = useState('Karnataka');
  const [annualBilling, setAnnualBilling] = useState(false);
  const [pricingCurrency, setPricingCurrency] = useState('INR');
  const [activeDocId, setActiveDocId] = useState('quickstart');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [hubImgFailed, setHubImgFailed] = useState(false);

  const [dialogType, setDialogType] = useState(null);
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactNote, setContactNote] = useState('');

  const activeLayer =
    ARCHITECTURE_LAYERS.find((l) => l.id === activeLayerId) || ARCHITECTURE_LAYERS[0];
  const activeIsolation =
    ISOLATION_MODELS.find((m) => m.id === selectedIsolationId) || ISOLATION_MODELS[1];
  const filteredRegions = DEPLOYMENT_REGIONS.filter((r) => r.group === selectedRegionGroup);

  const selectedBillingPlan =
    PRICING_PLANS.find((p) => p.id === selectedBillingPlanId) || PRICING_PLANS[1];
  const gstPreview = calculateGstBreakdown(selectedBillingPlan.monthlyInr, billingState, 'INR');

  const activeDoc = DOC_TABS.find((d) => d.id === activeDocId) || DOC_TABS[0];

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactEmail.trim()) return;
    addToast({
      title: 'Inquiry logged (frontend preview)',
      description: `Architecture request noted for ${contactEmail.trim()}.`,
      tone: 'success',
    });
    setContactEmail('');
    setContactOrg('');
    setContactNote('');
    setDialogType(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFAFA] text-[#252525]">
      <LandingHeader />

      {/* 1. HERO SECTION */}
      <section id="home" className="border-b border-[#EAEAEA] bg-[#FFFAFA]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 py-16 md:px-8 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#4A7D2A] uppercase">
              Engineered in India · Multi-Tenant SaaS Control Plane
            </p>
            <h1
              className="font-display mt-4 font-bold tracking-tight text-[#252525] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
            >
              One control plane for isolated B2B workspaces.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525252] md:text-lg">
              Provision customer organizations, enforce database isolation, govern role-based
              access, and manage INR or global billing from one structured SaaS platform built for
              Indian and international engineering teams.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#8BCB62] px-6 py-3 text-sm font-semibold text-[#1A2B10] transition-colors hover:bg-[#7BBF50]"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-5 py-3 text-sm font-semibold text-[#252525] transition-colors hover:border-[#D4D4D4] hover:bg-[#FFFAFA]"
              >
                Sign In
              </Link>
              <a
                href="#platform"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-[#526BD6] hover:underline"
              >
                Explore Platform
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#EAEAEA] pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-[#252525] tabular-nums">
                  3 Tiers
                </div>
                <div className="mt-1 text-xs text-[#737373]">
                  RLS, Schema &amp; Dedicated Cell
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#252525] tabular-nums">
                  8 Regions
                </div>
                <div className="mt-1 text-xs text-[#737373]">
                  India-first &amp; global configs
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#252525] tabular-nums">
                  INR (&#8377;)
                </div>
                <div className="mt-1 text-xs text-[#737373]">
                  Native GST &amp; multi-currency
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-gradient-to-br from-[#F2FAED] via-white to-[#EFF2FC] shadow-sm">
              {heroImgFailed ? (
                <div className="flex aspect-video w-full flex-col items-center justify-center p-10 text-center">
                  <Layers className="h-10 w-10 text-[#4A7D2A]" />
                  <p className="font-display mt-4 text-lg font-semibold text-[#252525]">
                    TenantOS Multi-Tenant Isolation Topology
                  </p>
                  <p className="mt-1 text-xs text-[#737373]">
                    Isolated tenant workspaces coordinated by a unified control plane.
                  </p>
                </div>
              ) : (
                <img
                  src={heroArchitectureImg}
                  alt="TenantOS modular multi-tenant isolation vaults and architectural routing layers"
                  onError={() => setHeroImgFailed(true)}
                  className="aspect-video w-full object-cover"
                />
              )}
            </div>
            <p className="mt-3 text-right text-xs text-[#737373]">
              Architectural view: logically &amp; physically isolated customer workspace cells.
            </p>
          </div>
        </div>
      </section>

      {/* 2. PLATFORM OVERVIEW */}
      <section id="platform" className="border-b border-[#EAEAEA] bg-white py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#526BD6] uppercase">
              Platform Overview
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance md:text-4xl">
              Two purpose-built interfaces. Zero role confusion.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#525252]">
              Instead of exposing internal operator tooling to customers, TenantOS separates your
              SaaS operations team and your customer organizations into distinct authenticated
              portals.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFAFA] p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2FAED] text-[#4A7D2A]">
                    <Shield className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#252525]">
                      Platform Administrator Console
                    </h3>
                    <div className="text-xs font-medium text-[#737373]">Operator Control Plane</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#4A7D2A]">Super Admin</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                Designed for platform engineers and SaaS founders to onboard organizations, run
                provisioning manifests, monitor fleet telemetry, enforce RBAC, and track INR
                revenue across every customer account.
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-[#252525] sm:grid-cols-2">
                {[
                  'Tenant registry & health overview',
                  'Multi-step tenant provisioning',
                  'Isolation topology governance',
                  'Global RBAC & security policies',
                  'Cross-tenant API usage metering',
                  'GST & subscription analytics',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-[#525252]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#4A7D2A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFAFA] p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF2FC] text-[#394EA8]">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#252525]">
                      Customer Workspace Portal
                    </h3>
                    <div className="text-xs font-medium text-[#737373]">Isolated Customer Portal</div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#394EA8]">Tenant Scoped</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                A streamlined self-service portal exclusively scoped to one customer organization.
                Clients manage their own members, track monthly quotas, download GST invoices, and
                customize portal branding without seeing any other tenant.
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-[#252525] sm:grid-cols-2">
                {[
                  'Organization KPIs & activity feed',
                  'Team invitations & role updates',
                  'Workspace API & storage quotas',
                  'Plan upgrades & GST invoice history',
                  'White-label logo & color theming',
                  'Scoped support tickets & docs',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-[#525252]">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#394EA8]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. MULTI-TENANT ARCHITECTURE */}
      <section id="architecture" className="border-b border-[#EAEAEA] bg-[#FFFAFA] py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#A36606] uppercase">
              Multi-Tenant Architecture
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance md:text-4xl">
              Four layered boundaries from edge ingress to ledger.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#525252]">
              Inspect how TenantOS routes incoming requests, establishes tenant identity, selects
              storage isolation, and meters usage across every lifecycle stage.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {ARCHITECTURE_LAYERS.map((layer) => {
                const isSelected = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayerId(layer.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? 'border-[#252525] bg-white shadow-xs'
                        : 'border-[#EAEAEA] bg-white/70 hover:border-[#D4D4D4] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono text-xs font-semibold"
                        style={{ color: layer.textTone }}
                      >
                        {layer.title}
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 transition-transform ${
                          isSelected ? 'translate-x-0.5 text-[#252525]' : 'text-[#A3A3A3]'
                        }`}
                      />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                      {layer.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-7 lg:col-span-7">
              <div
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: activeLayer.softBg, color: activeLayer.textTone }}
              >
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-4 text-2xl font-bold text-[#252525]">
                {activeLayer.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">{activeLayer.detail}</p>

              <div className="mt-6 border-t border-[#EAEAEA] pt-5">
                <div className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
                  Architectural Guarantees
                </div>
                <ul className="mt-3 space-y-2.5">
                  {activeLayer.specs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2.5 text-sm text-[#252525]">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: activeLayer.textTone }}
                      />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 4. INFRASTRUCTURE AND ISOLATION CAPABILITIES */}
      <section id="isolation" className="border-b border-[#EAEAEA] bg-white py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#6E429E] uppercase">
                Infrastructure &amp; Isolation
              </p>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance md:text-4xl">
                Choose the right isolation boundary and deployment region.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#525252]">
                Match storage density to compliance needs, and configure Indian or international
                deployment regions directly in your workspace manifest.
              </p>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {ISOLATION_MODELS.map((model) => {
              const selected = model.id === activeIsolation.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => setSelectedIsolationId(model.id)}
                  className={`flex flex-col justify-between rounded-2xl border p-6 text-left transition-all ${
                    selected
                      ? 'border-[#252525] bg-[#FFFAFA] shadow-xs'
                      : 'border-[#EAEAEA] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold text-[#252525]">
                        {model.name}
                      </span>
                      <Database className="h-4 w-4" style={{ color: model.textTone }} />
                    </div>
                    <div className="mt-1 text-xs font-medium" style={{ color: model.textTone }}>
                      {model.planFit}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                      {model.description}
                    </p>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#EAEAEA] pt-4 text-xs">
                    <div>
                      <div className="text-[#737373]">Provisioning</div>
                      <div className="mt-0.5 font-semibold text-[#252525] tabular-nums">
                        {model.provisionTime}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#737373]">Scope</div>
                      <div className="mt-0.5 font-semibold text-[#252525]">
                        {model.blastRadius.split(' ')[0]} {model.blastRadius.split(' ')[1]}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 rounded-2xl border border-[#EAEAEA] bg-[#FFFAFA] p-6 md:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-5 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-[#252525]">
                  <Globe2 className="h-4 w-4 text-[#526BD6]" />
                  <span>Configurable Deployment Region Options</span>
                </div>
                <p className="mt-1 text-xs text-[#737373]">
                  Regions below represent configurable placement choices for your backend
                  infrastructure clusters.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-white p-1">
                {['India (Primary)', 'International'].map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedRegionGroup(group)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedRegionGroup === group
                        ? 'bg-[#252525] text-white'
                        : 'text-[#525252] hover:text-[#252525]'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredRegions.map((region) => (
                <div
                  key={region.id}
                  className="rounded-xl border border-[#EAEAEA] bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#252525]">
                      {region.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#737373]">{region.id}</span>
                  </div>
                  <div className="mt-2 text-xs text-[#525252]">
                    Hubs: {region.cities.join(', ')}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#737373]">
                    <span>TZ: {region.timezone}</span>
                    <span>Default: {region.defaultCurrency}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. SECURITY AND RBAC */}
      <section id="security" className="border-b border-[#EAEAEA] bg-[#FFFAFA] py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#B82838] uppercase">
                Security &amp; RBAC
              </p>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance">
                Explicit role boundaries built for B2B trust.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                Separate global operator powers from customer team administration. Every sensitive
                action across TenantOS is designed around least-privilege access and structured
                audit trails.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#B82838]" />
                  <div>
                    <div className="text-xs font-semibold text-[#252525]">
                      Cross-Tenant Boundary Guard
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-[#737373]">
                      Customer workspace sessions are isolated to one tenant ID and never retrieve
                      other organizations&apos; teams, metrics, or invoices.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#526BD6]" />
                  <div>
                    <div className="text-xs font-semibold text-[#252525]">
                      Simple Email &amp; Password Authentication
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-[#737373]">
                      Frictionless email/password onboarding with optional session persistence and
                      ready-to-wire backend API contracts.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white lg:col-span-7">
              <div className="border-b border-[#EAEAEA] px-5 py-4">
                <h3 className="font-display text-sm font-bold text-[#252525]">
                  Role Capability Matrix
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-[#737373]">
                      <th className="px-5 py-3 font-medium">Capability</th>
                      <th className="px-3 py-3 text-center font-medium">Super Admin</th>
                      <th className="px-3 py-3 text-center font-medium">Workspace Admin</th>
                      <th className="px-3 py-3 text-center font-medium">Ops Manager</th>
                      <th className="px-3 py-3 text-center font-medium">Viewer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA]">
                    {RBAC_MATRIX.map((row) => (
                      <tr key={row.capability}>
                        <td className="px-5 py-3.5 font-medium text-[#252525]">
                          {row.capability}
                        </td>
                        {[row.superAdmin, row.workspaceAdmin, row.opsManager, row.viewer].map(
                          (allowed, idx) => (
                            <td key={idx} className="px-3 py-3.5 text-center">
                              {allowed ? (
                                <Check className="mx-auto h-4 w-4 text-[#4A7D2A]" />
                              ) : (
                                <span className="text-[#CCCCCC]">&mdash;</span>
                              )}
                            </td>
                          )
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 6. USAGE AND BILLING */}
      <section id="billing" className="border-b border-[#EAEAEA] bg-white py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#4A7D2A] uppercase">
                Usage &amp; INR Billing
              </p>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance">
                Transparent usage metering paired with Indian GST readiness.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                Monitor API requests, storage consumption, and active seats per workspace. Preview
                Indian GST splits automatically based on billing state, optional GSTIN, and local
                settlement rails.
              </p>

              <div className="mt-6 space-y-3">
                <div className="text-xs font-semibold tracking-wider text-[#737373] uppercase">
                  Supported Settlement Modes
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((pm) => (
                    <div
                      key={pm.id}
                      className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-3 text-xs font-medium text-[#252525]"
                    >
                      {pm.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] bg-[#FFFAFA] p-6 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] pb-4">
                <span className="font-display text-sm font-bold text-[#252525]">
                  Interactive GST &amp; Quota Estimator
                </span>
                <span className="font-mono text-xs text-[#737373]">INR (&#8377;) Preview</span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="est-plan" className="block text-xs font-medium text-[#525252]">
                    Workspace Plan
                  </label>
                  <select
                    id="est-plan"
                    value={selectedBillingPlanId}
                    onChange={(e) => setSelectedBillingPlanId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-medium text-[#252525]"
                  >
                    {PRICING_PLANS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatCurrency(p.monthlyInr, 'INR')}/mo)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="est-state" className="block text-xs font-medium text-[#525252]">
                    Customer Billing Location
                  </label>
                  <select
                    id="est-state"
                    value={billingState}
                    onChange={(e) => setBillingState(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-medium text-[#252525]"
                  >
                    <option value="Karnataka">Karnataka (Intra-state CGST + SGST)</option>
                    <option value="Maharashtra">Maharashtra (Inter-state IGST)</option>
                    <option value="Delhi NCR">Delhi NCR (Inter-state IGST)</option>
                    <option value="Tamil Nadu">Tamil Nadu (Inter-state IGST)</option>
                    <option value="International / Export">International / Export (0%)</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 space-y-2 rounded-xl border border-[#EAEAEA] bg-white p-4 text-xs">
                <div className="flex justify-between text-[#525252]">
                  <span>Monthly Plan Base ({selectedBillingPlan.name})</span>
                  <span className="font-mono font-semibold text-[#252525] tabular-nums">
                    {formatCurrency(selectedBillingPlan.monthlyInr, 'INR')}
                  </span>
                </div>
                {gstPreview.taxType === 'CGST_SGST' ? (
                  <>
                    <div className="flex justify-between text-[#525252]">
                      <span>CGST (9%)</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(gstPreview.cgstInr, 'INR')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#525252]">
                      <span>SGST (9%)</span>
                      <span className="font-mono tabular-nums">
                        {formatCurrency(gstPreview.sgstInr, 'INR')}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-[#525252]">
                    <span>{gstPreview.label}</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(gstPreview.totalTaxInr, 'INR')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#EAEAEA] pt-2.5 text-sm font-bold text-[#252525]">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(gstPreview.grossTotalInr, 'INR')}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#737373]">
                <span>Includes {selectedBillingPlan.apiAllowance}</span>
                <span>{selectedBillingPlan.seats}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 7. PLATFORM FEATURE HIGHLIGHTS */}
      <section id="features" className="border-b border-[#EAEAEA] bg-[#FFFAFA] py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#526BD6] uppercase">
              Platform Capabilities
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance md:text-4xl">
              Everything B2B SaaS engineering teams ship before customer one.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAEAEA] bg-white p-6 transition-shadow hover:shadow-xs"
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{ backgroundColor: item.softBg, color: item.textTone }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display mt-4 text-base font-bold text-[#252525]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 8. PRICING PREVIEW IN INR */}
      <section id="pricing" className="border-b border-[#EAEAEA] bg-white py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-wider text-[#4A7D2A] uppercase">
                Pricing Preview
              </p>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance md:text-4xl">
                Predictable INR pricing that scales with isolation.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                Start in INR (&#8377;) or toggle display currencies for international teams. All
                plans include GST-ready invoicing previews.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] p-1">
                <button
                  type="button"
                  onClick={() => setAnnualBilling(false)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    !annualBilling ? 'bg-white text-[#252525] shadow-xs' : 'text-[#737373]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setAnnualBilling(true)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    annualBilling ? 'bg-white text-[#252525] shadow-xs' : 'text-[#737373]'
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>

              <select
                aria-label="Display currency"
                value={pricingCurrency}
                onChange={(e) => setPricingCurrency(e.target.value)}
                className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs font-semibold text-[#252525]"
              >
                {Object.values(CURRENCIES).map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => {
              const displayPriceInr = annualBilling
                ? Math.round(plan.monthlyInr * 0.8)
                : plan.monthlyInr;

              return (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-2xl border p-7 ${
                    plan.featured
                      ? 'border-[#252525] bg-[#FFFAFA] shadow-sm'
                      : 'border-[#EAEAEA] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[#252525]">{plan.name}</h3>
                      {plan.featured ? (
                        <span className="text-xs font-semibold text-[#394EA8]">Recommended</span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-[#525252]">{plan.description}</p>

                    <div className="mt-6 flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold text-[#252525] tabular-nums">
                        {formatCurrency(displayPriceInr, pricingCurrency)}
                      </span>
                      <span className="text-xs text-[#737373]">/ month</span>
                    </div>
                    <div className="mt-1 text-xs text-[#737373]">
                      {annualBilling ? 'Billed annually · ' : ''}Excludes applicable GST (18% India)
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl border border-[#EAEAEA] bg-white p-3.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#737373]">Isolation</span>
                        <span className="font-semibold text-[#252525]">{plan.isolation}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#737373]">Seats</span>
                        <span className="font-semibold text-[#252525]">{plan.seats}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#737373]">Requests</span>
                        <span className="font-semibold text-[#252525]">{plan.apiAllowance}</span>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-xs text-[#525252]">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4A7D2A]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/register?plan=${plan.id}`}
                    className={`mt-8 inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                      plan.featured
                        ? 'border-[#7BBF50] bg-[#8BCB62] text-[#1A2B10] hover:bg-[#7BBF50]'
                        : 'border-[#EAEAEA] bg-white text-[#252525] hover:bg-[#FFFAFA]'
                    }`}
                  >
                    Get Started with {plan.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* 9. DOCUMENTATION & FAQ */}
      <section id="documentation" className="border-b border-[#EAEAEA] bg-[#FFFAFA] py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#526BD6] uppercase">
              Documentation
            </p>
            <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance">
              Integration guide for engineering and backend teams.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#525252]">
              Explore TenantOS route isolation, onboarding sequences, provisioning contracts, and
              INR tax calculation specifications.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-[#EAEAEA] bg-white p-6 md:p-8">
            <div className="flex flex-wrap gap-2 border-b border-[#EAEAEA] pb-4">
              {DOC_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDocId(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeDoc.id === tab.id
                      ? 'bg-[#252525] text-white'
                      : 'bg-[#FFFAFA] text-[#525252] hover:text-[#252525]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#526BD6]">
                  <Code2 className="h-4 w-4" />
                  <span>{activeDoc.label}</span>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-[#252525]">
                  {activeDoc.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                  {activeDoc.summary}
                </p>
              </div>

              <div className="lg:col-span-7">
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-5">
                  <div className="border-b border-[#EAEAEA] pb-3 text-xs font-semibold tracking-wider text-[#526BD6] uppercase">
                    {activeDoc.specHeading}
                  </div>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeDoc.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl border border-[#EAEAEA] bg-white p-3.5"
                      >
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#252525]">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[#4A7D2A]" />
                          <span>{item.label}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div id="faq" className="mt-16">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
              Frequently Asked Questions
            </h3>
            <div className="mt-6 divide-y divide-[#EAEAEA] rounded-2xl border border-[#EAEAEA] bg-white">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                    >
                      <span className="font-display text-sm font-semibold text-[#252525]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#737373] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#525252]">
                        {item.a}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 10. ABOUT + INDIA-FIRST HERITAGE */}
      <section id="about" className="bg-white py-20">
        <motion.div {...REVEAL_PROPS} className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-gradient-to-br from-[#FEF8EC] via-white to-[#F2FAED]">
                {hubImgFailed ? (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center p-10 text-center">
                    <Users className="h-10 w-10 text-[#4A7D2A]" />
                    <p className="font-display mt-4 text-lg font-semibold text-[#252525]">
                      Built in Bengaluru for SaaS Teams
                    </p>
                    <p className="mt-1 text-xs text-[#737373]">
                      Serving technology teams across India and global corridors.
                    </p>
                  </div>
                ) : (
                  <img
                    src={bengaluruHubImg}
                    alt="Software engineers collaborating inside the TenantOS Bengaluru engineering workspace"
                    onError={() => setHubImgFailed(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#4A7D2A] uppercase">
                About TenantOS
              </p>
              <h2 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] text-balance">
                Thoughtfully engineered in India for global multi-tenant SaaS.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#525252]">
                Born in Bengaluru, TenantOS helps product engineering teams across Mumbai, Pune,
                Hyderabad, Chennai, Delhi NCR, and international corridors avoid rebuilding tenant
                isolation, RBAC permissions, INR/GST billing previews, and white-label portals from
                scratch.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#525252]">
                Whether you are launching an early-stage fintech workspace or governing hundreds of
                regulated enterprise tenants, TenantOS keeps your control plane calm, transparent,
                and ready for production APIs.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8BCB62] px-5 py-2.5 text-sm font-semibold text-[#1A2B10] transition-colors hover:bg-[#7BBF50]"
                >
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDialogType('contact')}
                  className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-5 py-2.5 text-sm font-semibold text-[#252525] hover:bg-white"
                >
                  Contact Engineering Team
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <LandingFooter onOpenDialog={setDialogType} />

      {/* Contact / Legal Modal */}
      {dialogType ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#EAEAEA] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#252525]">
                  {dialogType === 'contact'
                    ? 'Contact TenantOS Team'
                    : dialogType === 'privacy'
                      ? 'Privacy Policy'
                      : 'Terms of Service'}
                </h3>
                <p className="mt-1 text-xs text-[#737373]">
                  {dialogType === 'contact'
                    ? 'Bengaluru Engineering Hub · hello@tenantos.in'
                    : 'TenantOS Enterprise SaaS Platform'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDialogType(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#737373] hover:bg-[#FFFAFA] hover:text-[#252525]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {dialogType === 'contact' ? (
              <form onSubmit={handleContactSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="c-email" className="block text-xs font-medium text-[#252525]">
                    Work Email
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="engineering@company.in"
                    className="mt-1 w-full rounded-lg border border-[#EAEAEA] px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-org" className="block text-xs font-medium text-[#252525]">
                    Organization Name
                  </label>
                  <input
                    id="c-org"
                    type="text"
                    value={contactOrg}
                    onChange={(e) => setContactOrg(e.target.value)}
                    placeholder="Kaveri FinTech Pvt. Ltd."
                    className="mt-1 w-full rounded-lg border border-[#EAEAEA] px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="c-note" className="block text-xs font-medium text-[#252525]">
                    Architecture or Region Inquiry
                  </label>
                  <textarea
                    id="c-note"
                    rows={3}
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="Tell us about your isolation tier, seat scale, or deployment region..."
                    className="mt-1 w-full rounded-lg border border-[#EAEAEA] px-3 py-2 text-sm text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDialogType(null)}
                    className="rounded-lg border border-[#EAEAEA] px-4 py-2 text-xs font-semibold text-[#525252]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#8BCB62] px-4 py-2 text-xs font-semibold text-[#1A2B10] hover:bg-[#7BBF50]"
                  >
                    Send Inquiry
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-[#525252]">
                {dialogType === 'privacy' ? (
                  <>
                    <p>
                      TenantOS enforces strict multi-tenant data isolation. Passwords are protected
                      using salted cryptographic hashing, never written in plaintext, and session
                      access is scoped strictly to authorized workspace boundaries.
                    </p>
                    <p>
                      Regional data residency, encryption policies, and audit retention align with
                      your organization&apos;s selected deployment region.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      TenantOS separates Platform Operator administration from Customer Workspace
                      portals. Organizations are responsible for workspace member permissions,
                      optional GSTIN tax accuracy, and acceptable API usage quotas.
                    </p>
                    <p>
                      Pricing in INR (&#8377;) and configurable region selections shown on the
                      public site reflect standard enterprise SaaS onboarding tiers.
                    </p>
                  </>
                )}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setDialogType(null)}
                    className="rounded-lg bg-[#252525] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
