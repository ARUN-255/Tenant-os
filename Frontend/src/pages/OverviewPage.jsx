import { useEffect, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Database,
  KeyRound,
  MapPin,
  Palette,
  PlusSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { KpiCard } from '../components/dashboard/KpiCard';
import { RecentActivityFeed } from '../components/dashboard/RecentActivityFeed';
import { TenantHealthList } from '../components/dashboard/TenantHealthList';
import { UsageAnalyticsChart } from '../components/dashboard/UsageAnalyticsChart';
import { useControlPlane } from '../context/ControlPlaneContext';
import { securityService } from '../services/securityService';
import { usageService } from '../services/usageService';
import { formatNumber } from '../utils/formatters';
import { getRegionLabel } from '../utils/localization';

export function OverviewPage() {
  const navigate = useNavigate();
  const { tenants, cityDistribution, baselineMetrics } = useControlPlane();
  const [monthlyUsage, setMonthlyUsage] = useState([]);
  const [auditEvents, setAuditEvents] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      usageService.getUsageDashboard({ dateWindowDays: 90 }),
      securityService.getSecurityState({ dateWindowDays: 90 }),
    ]).then(([usageRes, secRes]) => {
      if (!active) return;
      setMonthlyUsage(usageRes.monthlyHistory);
      setAuditEvents(secRes.events);
    });
    return () => {
      active = false;
    };
  }, [tenants]);

  const sampleTotal = tenants.length;
  const sampleActive = tenants.filter((t) => t.status === 'ACTIVE').length;
  const sampleSeats = tenants.reduce((sum, t) => sum + t.currentSeats, 0);
  const sampleIsolatedDbs = tenants.filter((t) => t.isolationMode !== 'RLS-SHARED').length;
  const sampleApiUsage = tenants.reduce((sum, t) => sum + (t.apiUsageCurrent || 0), 0);

  const totalTenants = (baselineMetrics?.totalTenantsBase || 0) + sampleTotal;
  const activeTenants = (baselineMetrics?.activeTenantsBase || 0) + sampleActive;
  const allocatedSeats = (baselineMetrics?.allocatedSeatsBase || 0) + sampleSeats;
  const isolatedDatabases = (baselineMetrics?.isolatedDbBase || 0) + sampleIsolatedDbs;
  const totalApiUsage = (baselineMetrics?.monthlyApiBase || 0) + sampleApiUsage;

  const maxCityTenants = Math.max(1, ...cityDistribution.map((c) => c.tenants));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525] text-balance">
            Platform Control Plane Overview
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Govern multi-tenant Indian and global organizations, isolation tiers, and monthly API telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" onClick={() => navigate('/admin/tenants')}>
            Browse Tenants
          </Button>
          <Button onClick={() => navigate('/admin/provisioning')}>
            <PlusSquare className="h-4 w-4" />
            Provision Tenant
          </Button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <KpiCard
          label="Total Tenants"
          value={totalTenants}
          subtitle={`${sampleTotal} managed workspace records`}
          icon={Building2}
          accent="kiwi"
        />
        <KpiCard
          label="Active Tenants"
          value={activeTenants}
          subtitle={`${sampleTotal - sampleActive} throttled or suspended`}
          icon={CheckCircle2}
          accent="kiwi"
        />
        <KpiCard
          label="Allocated Seats"
          value={allocatedSeats}
          subtitle="Active licensed operators"
          icon={Users}
          accent="blueberry"
        />
        <KpiCard
          label="Isolated Databases"
          value={isolatedDatabases}
          subtitle="Schema-per-tenant & Dedicated cells"
          icon={Database}
          accent="grape"
        />
        <KpiCard
          label="Monthly API Usage"
          value={totalApiUsage}
          compact
          subtitle="Aggregate requests this cycle"
          icon={Activity}
          accent="mango"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <UsageAnalyticsChart data={monthlyUsage} />
        </div>
        <div className="xl:col-span-5">
          <TenantHealthList tenants={tenants} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentActivityFeed events={auditEvents} />
        </div>

        <div className="xl:col-span-5">
          <Card>
            <div className="border-b border-[#EAEAEA] pb-4">
              <h2 className="font-display text-base font-semibold text-[#252525]">Quick Actions</h2>
              <p className="mt-0.5 text-xs text-[#737373]">
                Common administrative workflows across the control plane
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  title: 'Provision Workspace',
                  desc: 'Launch multi-step tenant onboarding',
                  icon: PlusSquare,
                  bg: 'bg-[#F2FAED]',
                  color: 'text-[#4A7D2A]',
                  to: '/admin/provisioning',
                },
                {
                  title: 'Manage RBAC Roles',
                  desc: 'Configure permissions & users',
                  icon: KeyRound,
                  bg: 'bg-[#F5EFFB]',
                  color: 'text-[#9564C8]',
                  to: '/admin/access-control',
                },
                {
                  title: 'White-Label Studio',
                  desc: 'Customize tenant login branding',
                  icon: Palette,
                  bg: 'bg-[#EFF2FC]',
                  color: 'text-[#526BD6]',
                  to: '/admin/branding',
                },
                {
                  title: 'Security & Audit',
                  desc: 'Test cross-tenant boundary guards',
                  icon: ShieldCheck,
                  bg: 'bg-[#FDF1F2]',
                  color: 'text-[#E94B5B]',
                  to: '/admin/security',
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.title}
                    type="button"
                    onClick={() => navigate(action.to)}
                    className="flex flex-col items-start rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4 text-left transition-all hover:border-[#8BCB62] hover:bg-white"
                  >
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.bg} ${action.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="mt-3 text-sm font-semibold text-[#252525]">{action.title}</div>
                    <div className="mt-0.5 text-xs text-[#737373]">{action.desc}</div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </section>

      {cityDistribution.length > 0 ? (
        <Card>
          <div className="flex flex-col justify-between gap-2 border-b border-[#EAEAEA] pb-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2FAED] text-[#4A7D2A]">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  Indian Business Hub Footprint
                </h2>
                <p className="text-xs text-[#737373]">
                  Illustrative tenant &amp; licensed seat distribution across 15 Indian commercial hubs
                </p>
              </div>
            </div>
            <span className="font-mono text-xs text-[#737373] tabular-nums">
              15 Indian cities · IST (UTC+05:30)
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2 lg:grid-cols-3">
            {cityDistribution.map((hub) => {
              const barPct = Math.round((hub.tenants / maxCityTenants) * 100);
              return (
                <div
                  key={hub.city}
                  className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#252525]">{hub.city}</span>
                    <span className="font-mono text-[11px] text-[#737373] tabular-nums">
                      {hub.tenants} orgs · {formatNumber(hub.seats)} seats
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECECEC]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${barPct}%`, backgroundColor: hub.accent }}
                      />
                    </div>
                    <span className="w-20 text-right text-[11px] text-[#737373] truncate">
                      {getRegionLabel(hub.region)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
