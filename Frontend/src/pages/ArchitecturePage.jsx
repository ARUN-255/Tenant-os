import { useState } from 'react';
import { EdgeRoutingFlow } from '../components/architecture/EdgeRoutingFlow';
import { IsolationArchitectureDiagram } from '../components/architecture/IsolationArchitectureDiagram';
import { Card } from '../components/common/Card';
import { useControlPlane } from '../context/ControlPlaneContext';
import { formatNumber } from '../utils/formatters';
import { DEPLOYMENT_REGIONS } from '../utils/localization';

const ISOLATION_DETAILS = {
  'RLS-SHARED': {
    title: 'Shared Storage with Tenant Boundary Scoping',
    accent: '#8BCB62',
    summary: 'High-density shared storage enforced by mandatory server-side workspace policies.',
    note: 'Every query executes within verified workspace policy boundaries enforced across every read and write.',
    bullets: [
      'Lowest operational footprint per starter workspace',
      'Shared connection pool across high-density tenants',
      'Unauthorized cross-tenant scope overrides rejected automatically',
    ],
  },
  'SCHEMA-PER-TENANT': {
    title: 'Separate Logical Namespace per Tenant',
    accent: '#F5AD38',
    summary: 'Logical separation allocating an independent storage namespace per customer.',
    note: 'Allocates an isolated logical storage namespace per organization for clean backup and index isolation.',
    bullets: [
      'Dedicated collection indexes and isolated backups per customer',
      'Zero shared collection queries across organizations',
      'Clean offboarding and data export workflows',
    ],
  },
  'DEDICATED-CELL': {
    title: 'Dedicated Regional Cluster Cell',
    accent: '#9564C8',
    summary: 'Isolated cluster and compute placement reserved for compliance-sensitive accounts.',
    note: 'Dedicated cluster endpoints resolve strictly from protected server configurations across configurable Indian and international regions.',
    bullets: [
      'Configurable Indian (Central, West, South) & global region placement',
      'Zero noisy-neighbor contention across compute tiers',
      'Supports custom maintenance windows and IP allowlisting',
    ],
  },
};

export function ArchitecturePage() {
  const { tenants, cityDistribution } = useControlPlane();
  const [selectedTier, setSelectedTier] = useState('SCHEMA-PER-TENANT');
  const tier = ISOLATION_DETAILS[selectedTier];

  const regions = DEPLOYMENT_REGIONS.map((r) => ({
    id: r.id,
    label: r.label,
    group: r.group,
    count: tenants.filter((t) => t.region === r.id).length,
  }));

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Multi-Tenant Architecture
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Inspect request isolation layers, edge subdomain resolution, database placement, and configurable regional options.
        </p>
      </div>

      <IsolationArchitectureDiagram />

      <Card>
        <div className="flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Database Isolation Layers
            </h2>
            <p className="mt-0.5 text-xs text-[#737373]">{tier.summary}</p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-[#F6F6F6] p-1">
            {Object.keys(ISOLATION_DETAILS).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSelectedTier(mode)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedTier === mode
                    ? 'bg-white text-[#252525] shadow-xs'
                    : 'text-[#737373] hover:text-[#252525]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h3 className="font-display text-base font-semibold text-[#252525]">{tier.title}</h3>
            <div className="rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] p-4 text-xs leading-relaxed text-[#7A4F07]">
              {tier.note}
            </div>
          </div>

          <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-5 lg:col-span-5">
            <div className="text-xs font-semibold text-[#252525]">Operational Characteristics</div>
            <ul className="mt-3 space-y-2 text-xs text-[#737373]">
              {tier.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tier.accent }}
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      <EdgeRoutingFlow tenants={tenants} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <div className="border-b border-[#EAEAEA] pb-3">
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Configurable Deployment Region Distribution
            </h2>
            <p className="mt-0.5 text-xs text-[#737373]">
              Regional placement distribution across Indian hubs and international zones
            </p>
          </div>
          <div className="mt-4 space-y-3">
            {regions.map((item) => {
              const pct = tenants.length ? Math.round((item.count / tenants.length) * 100) : 0;
              return (
                <div key={item.id}>
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#252525]">
                      {item.label}{' '}
                      <span className="font-normal text-[#737373]">({item.group})</span>
                    </span>
                    <span className="font-mono text-[#737373] tabular-nums">
                      {item.count} workspaces
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F2F2F2]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.group === 'India (Primary)' ? '#8BCB62' : '#526BD6',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="border-b border-[#EAEAEA] pb-3">
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Storage &amp; Network Pool Status
            </h2>
            <p className="mt-0.5 text-xs text-[#737373]">
              Isolated storage tiers assigned across managed Indian and global tenants
            </p>
          </div>
          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
            {tenants.map((t) => {
              const poolLabel =
                t.isolationMode === 'DEDICATED-CELL'
                  ? 'Dedicated Cell Pool'
                  : t.isolationMode === 'SCHEMA-PER-TENANT'
                    ? 'Isolated Logical Namespace'
                    : 'Scoped Shared Pool';
              return (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#252525]">{t.organization}</div>
                    <div className="font-mono text-[11px] text-[#737373]">
                      {t.isolationMode} · {t.city || 'Bengaluru'}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[#526BD6]">
                    {poolLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {cityDistribution.length > 0 ? (
        <Card>
          <div className="border-b border-[#EAEAEA] pb-3">
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Indian City Telemetry Distribution (15 Cities)
            </h2>
            <p className="mt-0.5 text-xs text-[#737373]">
              Illustrative seat and workspace breakdown across primary Indian enterprise markets
            </p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cityDistribution.map((c) => (
              <div
                key={c.city}
                className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] p-3 text-xs"
              >
                <div className="font-semibold text-[#252525]">{c.city}</div>
                <div className="mt-1 font-mono text-sm font-bold text-[#4A7D2A] tabular-nums">
                  {c.tenants} orgs
                </div>
                <div className="font-mono text-[11px] text-[#737373] tabular-nums">
                  {formatNumber(c.seats)} seats ({c.sharePct}%)
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
