import { useEffect, useState } from 'react';
import {
  Activity,
  CreditCard,
  HardDrive,
  LifeBuoy,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { UsageAreaChart } from '../../components/usage/UsageAreaChart';
import { useAuth } from '../../context/AuthContext';
import { workspaceService } from '../../services/workspaceService';
import { formatCurrency, formatNumber, formatTimestamp } from '../../utils/formatters';
import { getRegionLabel } from '../../utils/localization';

export function WorkspaceDashboardPage() {
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.tenantId) return;
    let active = true;
    setLoading(true);
    workspaceService
      .getDashboard(user.tenantId)
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.tenantId]);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <SkeletonLoader rows={4} type="cards" />
        <SkeletonLoader rows={5} type="table" />
      </div>
    );
  }

  const { tenant, plan, membersCount, openTicketsCount, recentEvents, recentActivity, latestInvoice, monthlyTrend } =
    data;
  const apiPct = Math.min(
    100,
    Math.round(((tenant.apiUsageCurrent || 0) / Math.max(1, tenant.usageLimits.maxMonthlyApiRequests)) * 100)
  );
  const storagePct = Math.min(
    100,
    Math.round(((tenant.storageUsedMb || 0) / Math.max(1, tenant.usageLimits.maxStorageMb)) * 100)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
            <span className="font-mono">{tenant.subdomain}</span>
            <span aria-hidden="true">·</span>
            <span>
              {tenant.city ? `${tenant.city} · ` : ''}
              {getRegionLabel(tenant.region)}
            </span>
            <span aria-hidden="true">·</span>
            <StatusIndicator status={tenant.status} compact />
          </div>
          <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#252525] text-balance">
            {tenant.organization} Workspace
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Signed in as <span className="font-medium text-[#252525]">{user.fullName}</span> ({user.roleName}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" onClick={() => navigate('/workspace/usage')}>
            View Usage
          </Button>
          {hasPermission('rbac:write') ? (
            <Button onClick={() => navigate('/workspace/team')}>
              <Users className="h-4 w-4" />
              Manage Team
            </Button>
          ) : (
            <Button onClick={() => navigate('/workspace/support')}>
              <LifeBuoy className="h-4 w-4" />
              Support &amp; Docs
            </Button>
          )}
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Team Seats Used"
          value={tenant.currentSeats}
          subtitle={`${membersCount} active profiles · ${tenant.seatLimit} seat limit`}
          icon={Users}
          accent="kiwi"
        />
        <KpiCard
          label="Monthly API Calls"
          value={tenant.apiUsageCurrent || 0}
          compact
          subtitle={`${apiPct}% of ${formatNumber(tenant.usageLimits.maxMonthlyApiRequests)} quota`}
          icon={Activity}
          accent="blueberry"
        />
        <KpiCard
          label="Storage Footprint"
          value={tenant.storageUsedMb || 0}
          suffix=" MB"
          subtitle={`${storagePct}% of ${formatNumber(tenant.usageLimits.maxStorageMb)} MB`}
          icon={HardDrive}
          accent="mango"
        />
        <KpiCard
          label="Workspace Health"
          value={tenant.healthScore}
          suffix="%"
          subtitle={`${plan.name} plan · ${openTicketsCount} open tickets`}
          icon={ShieldCheck}
          accent="grape"
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <UsageAreaChart history={monthlyTrend} />
        </div>

        <div className="xl:col-span-5 space-y-6">
          <Card>
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  Subscription &amp; Billing Summary
                </h2>
                <p className="mt-0.5 text-xs text-[#737373]">Current plan allowances for your team</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/workspace/billing')}>
                Billing
              </Button>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#526BD6]">
                  {plan.name} Tier{tenant.sector ? ` · ${tenant.sector}` : ''}
                </div>
                <div className="font-display mt-1 text-2xl font-bold text-[#252525] tabular-nums">
                  {formatCurrency(plan.monthlyPriceInr, tenant.currency || 'INR')}
                  <span className="text-xs font-normal text-[#737373]"> / month + GST</span>
                </div>
                {tenant.gstin ? (
                  <div className="mt-1 font-mono text-[11px] text-[#737373]">
                    GSTIN: {tenant.gstin}
                  </div>
                ) : null}
              </div>
              {latestInvoice ? (
                <div className="text-right text-xs">
                  <div className="font-mono text-[#252525]">{latestInvoice.invoiceNumber}</div>
                  <div className="text-[#737373]">
                    {formatCurrency(latestInvoice.amountInr, tenant.currency || 'INR')} · {latestInvoice.status}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => navigate('/workspace/branding')}
                className="flex items-center gap-3 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-3 text-left hover:border-[#8BCB62] hover:bg-white"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF2FC] text-[#526BD6]">
                  <Palette className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#252525]">Portal Branding</div>
                  <div className="text-[11px] text-[#737373]">Colors &amp; login theme</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigate('/workspace/billing')}
                className="flex items-center gap-3 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-3 text-left hover:border-[#8BCB62] hover:bg-white"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F2FAED] text-[#4A7D2A]">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-[#252525]">Invoices &amp; Plan</div>
                  <div className="text-[11px] text-[#737373]">Receipts &amp; upgrades</div>
                </div>
              </button>
            </div>
          </Card>

          <Card>
            <div className="border-b border-[#EAEAEA] pb-3">
              <h2 className="font-display text-base font-semibold text-[#252525]">
                Recent Workspace Activity
              </h2>
            </div>

            {recentActivity.length === 0 && recentEvents.length === 0 ? (
              <p className="mt-4 text-xs text-[#737373]">
                No recent workspace activity recorded yet.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#EAEAEA]">
                {(recentActivity.length > 0 ? recentActivity : recentEvents).slice(0, 4).map((item) => (
                  <div key={item.id} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#252525]">
                        {item.eventType}
                      </span>
                      <span className="font-mono text-[11px] text-[#737373]">
                        {formatTimestamp(item.timestamp)}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[#737373]">
                      {item.detail || `${formatNumber(item.quantity)} units · ${item.source}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
