import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, Plus } from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { UsageAreaChart } from '../components/usage/UsageAreaChart';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { usageService } from '../services/usageService';
import { formatNumber, formatTimestamp } from '../utils/formatters';

export function UsageMeteringPage() {
  const { tenants, refreshTenants, preferences } = useControlPlane();
  const { addToast } = useToast();

  const [tenantFilter, setTenantFilter] = useState('ALL');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [dateWindowDays, setDateWindowDays] = useState(30);
  const [events, setEvents] = useState([]);
  const [history, setHistory] = useState([]);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);

  const [newEventTenantId, setNewEventTenantId] = useState('');
  const [newEventType, setNewEventType] = useState('API_REQUEST');
  const [newEventQty, setNewEventQty] = useState(25000);
  const [newEventSource, setNewEventSource] = useState('edge-gateway-blr');
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    if (!newEventTenantId && tenants[0]?.id) {
      setNewEventTenantId(tenants[0].id);
    }
  }, [tenants, newEventTenantId]);

  const loadUsage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usageService.getUsageDashboard({
        tenantId: tenantFilter,
        eventType: eventFilter,
        dateWindowDays,
      });
      setEvents(res.events);
      setHistory(res.monthlyHistory);
      setTotals(res.totals);
    } finally {
      setLoading(false);
    }
  }, [tenantFilter, eventFilter, dateWindowDays]);

  useEffect(() => {
    loadUsage();
  }, [loadUsage]);

  const handleLogEvent = async (e) => {
    e.preventDefault();
    if (!newEventTenantId) return;
    setLogging(true);
    try {
      await usageService.logEvent({
        tenantId: newEventTenantId,
        eventType: newEventType,
        quantity: newEventQty,
        source: newEventSource,
      });
      await refreshTenants();
      await loadUsage();
      addToast({
        title: 'Usage event recorded',
        description: `Logged ${formatNumber(newEventQty)} units under ${newEventType}.`,
        tone: 'success',
      });
    } finally {
      setLogging(false);
    }
  };

  const renderQuotaCard = (title, used, max, unit) => {
    const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
    const isOver = pct >= 100;
    const isWarn = pct >= 80 && pct < 100;
    const barColor = isOver ? '#E94B5B' : isWarn ? '#F5AD38' : '#8BCB62';

    return (
      <Card padding="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#737373]">{title}</span>
          {isOver ? (
            <StatusIndicator status="THROTTLED" compact />
          ) : isWarn ? (
            <StatusIndicator status="WARNING" compact />
          ) : (
            <span className="font-mono text-xs font-semibold text-[#4A7D2A] tabular-nums">
              {pct}% used
            </span>
          )}
        </div>
        <div className="font-display mt-3 text-2xl font-bold text-[#252525] tabular-nums">
          {formatNumber(used)}{' '}
          <span className="text-xs font-normal text-[#737373]">
            / {formatNumber(max)} {unit}
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F2F2F2]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: barColor }}
          />
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Usage &amp; Metering
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Monitor API consumption, resource limits, quota thresholds, and metered event streams.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter usage by tenant"
            value={tenantFilter}
            onChange={(e) => setTenantFilter(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Workspaces</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.organization}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter usage by event type"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Event Types</option>
            <option value="API_REQUEST">API_REQUEST</option>
            <option value="SEAT_ALLOCATION">SEAT_ALLOCATION</option>
            <option value="STORAGE_DELTA">STORAGE_DELTA</option>
            <option value="WORKSPACE_PROVISIONED">WORKSPACE_PROVISIONED</option>
          </select>

          <select
            aria-label="Select date window"
            value={dateWindowDays}
            onChange={(e) => setDateWindowDays(Number(e.target.value))}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
        </div>
      </div>

      {totals && totals.throttledTenants.length > 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Quota Alert: {totals.throttledTenants.map((t) => t.organization).join(', ')} exceeded
            monthly API allowance and is currently throttled.
          </span>
        </div>
      ) : null}

      {loading || !totals ? (
        <SkeletonLoader rows={3} type="cards" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {renderQuotaCard(
              'Monthly API Consumption',
              totals.apiRequestsUsed,
              totals.maxApiLimit,
              'req'
            )}
            {renderQuotaCard(
              'Allocated Seats',
              totals.activeSeatsUsed,
              totals.maxSeatLimit,
              'seats'
            )}
            {renderQuotaCard('Storage Footprint', totals.storageUsedMb, totals.maxStorageLimit, 'MB')}
          </div>

          <UsageAreaChart history={history} />

          <Card>
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Record Usage Event
            </h2>
            <form onSubmit={handleLogEvent} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-5">
              <div>
                <label className="block text-xs font-medium text-[#252525]">Workspace</label>
                <select
                  value={newEventTenantId}
                  onChange={(e) => setNewEventTenantId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.organization}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Event Type</label>
                <select
                  value={newEventType}
                  onChange={(e) => setNewEventType(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                >
                  <option value="API_REQUEST">API_REQUEST</option>
                  <option value="SEAT_ALLOCATION">SEAT_ALLOCATION</option>
                  <option value="STORAGE_DELTA">STORAGE_DELTA</option>
                  <option value="WORKSPACE_PROVISIONED">WORKSPACE_PROVISIONED</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={newEventQty}
                  onChange={(e) => setNewEventQty(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#252525]">Source</label>
                <input
                  type="text"
                  value={newEventSource}
                  onChange={(e) => setNewEventSource(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525]"
                />
              </div>
              <div className="flex items-end">
                <Button type="submit" disabled={logging} className="w-full">
                  <Plus className="h-4 w-4" />
                  {logging ? 'Recording...' : 'Record Event'}
                </Button>
              </div>
            </form>
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#526BD6]" />
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  Usage Events Stream ({events.length})
                </h2>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                    <th className="px-4 py-3">Event ID</th>
                    <th className="px-4 py-3">Tenant</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Quantity</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] text-xs tabular-nums">
                  {events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#FFFAFA]">
                      <td className="px-4 py-3 font-mono text-[#737373]">{ev.id}</td>
                      <td className="px-4 py-3 font-medium text-[#252525]">{ev.tenantName}</td>
                      <td className="px-4 py-3 font-mono text-[#526BD6]">{ev.eventType}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#252525]">
                        {formatNumber(ev.quantity)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#737373]">{ev.source}</td>
                      <td className="px-4 py-3 text-right font-mono text-[#737373]">
                        {formatTimestamp(ev.timestamp, preferences?.timezone)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
