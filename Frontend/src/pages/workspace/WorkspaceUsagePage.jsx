import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, Download, Plus } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { UsageAreaChart } from '../../components/usage/UsageAreaChart';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { workspaceService } from '../../services/workspaceService';
import { formatNumber, formatTimestamp } from '../../utils/formatters';

export function WorkspaceUsagePage() {
  const { user, hasPermission } = useAuth();
  const { addToast } = useToast();

  const canWriteUsage = hasPermission('usage:write');

  const [eventType, setEventType] = useState('ALL');
  const [dateWindowDays, setDateWindowDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [simType, setSimType] = useState('API_REQUEST');
  const [simQty, setSimQty] = useState(15000);
  const [simSource, setSimSource] = useState('edge-gateway-blr');
  const [recording, setRecording] = useState(false);

  const loadUsage = useCallback(async () => {
    if (!user?.tenantId) return;
    setLoading(true);
    try {
      const res = await workspaceService.getUsage(user.tenantId, {
        eventType,
        dateWindowDays,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [user?.tenantId, eventType, dateWindowDays]);

  useEffect(() => {
    loadUsage();
  }, [loadUsage]);

  const handleRecordEvent = async (e) => {
    e.preventDefault();
    if (!canWriteUsage) return;
    setRecording(true);
    try {
      await workspaceService.recordUsageEvent(user.tenantId, {
        eventType: simType,
        quantity: simQty,
        source: simSource,
      });
      await loadUsage();
      addToast({
        title: 'Usage event logged',
        description: `Recorded ${formatNumber(simQty)} units under ${simType}.`,
        tone: 'success',
      });
    } finally {
      setRecording(false);
    }
  };

  const handleExportCsv = () => {
    if (!data?.events?.length) return;
    const rows = [
      ['Event ID', 'Event Type', 'Quantity', 'Source', 'Timestamp'].join(','),
      ...data.events.map((ev) =>
        [ev.id, ev.eventType, ev.quantity, `"${ev.source}"`, ev.timestamp].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${user.organization.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-usage.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast({ title: 'Usage CSV exported', tone: 'info' });
  };

  const renderQuotaBar = (label, used, max, unit) => {
    const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
    const color = pct >= 100 ? '#E94B5B' : pct >= 80 ? '#F5AD38' : '#8BCB62';
    return (
      <Card>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#737373]">{label}</span>
          {pct >= 100 ? (
            <StatusIndicator status="THROTTLED" compact />
          ) : pct >= 80 ? (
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
            style={{ width: `${pct}%`, backgroundColor: color }}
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
            Workspace Usage &amp; API Metering
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Track API consumption, seat limits, and storage allowances for {user.organization}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter usage by event type"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Event Types</option>
            <option value="API_REQUEST">API_REQUEST</option>
            <option value="STORAGE_DELTA">STORAGE_DELTA</option>
            <option value="SEAT_ALLOCATION">SEAT_ALLOCATION</option>
          </select>

          <select
            aria-label="Select usage date range"
            value={dateWindowDays}
            onChange={(e) => setDateWindowDays(Number(e.target.value))}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <Button variant="secondary" size="sm" onClick={handleExportCsv} disabled={!data?.events?.length}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {data?.tenant?.status === 'THROTTLED' ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Your workspace has exceeded 100% of its monthly API quota and is currently rate-limited.
            Upgrade your subscription plan under Billing to raise limits.
          </span>
        </div>
      ) : null}

      {loading || !data ? (
        <SkeletonLoader rows={3} type="cards" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {renderQuotaBar(
              'Monthly API Requests',
              data.tenant.apiUsageCurrent || 0,
              data.tenant.usageLimits.maxMonthlyApiRequests,
              'req'
            )}
            {renderQuotaBar('Allocated Seats', data.tenant.currentSeats, data.tenant.seatLimit, 'seats')}
            {renderQuotaBar(
              'Storage Consumption',
              data.tenant.storageUsedMb || 0,
              data.tenant.usageLimits.maxStorageMb,
              'MB'
            )}
          </div>

          <UsageAreaChart history={data.monthlyTrend} />

          {canWriteUsage ? (
            <Card>
              <h2 className="font-display text-base font-semibold text-[#252525]">
                Simulate Workspace Metering Event
              </h2>
              <form onSubmit={handleRecordEvent} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                <div>
                  <label className="block text-xs font-medium text-[#252525]">Event Type</label>
                  <select
                    value={simType}
                    onChange={(e) => setSimType(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                  >
                    <option value="API_REQUEST">API_REQUEST</option>
                    <option value="STORAGE_DELTA">STORAGE_DELTA</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={simQty}
                    onChange={(e) => setSimQty(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#252525]">Integration Source</label>
                  <input
                    type="text"
                    value={simSource}
                    onChange={(e) => setSimSource(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525]"
                  />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={recording} className="w-full">
                    <Plus className="h-4 w-4" />
                    {recording ? 'Logging...' : 'Log Event'}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          {data.events.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No usage events in this window"
              description="Adjust your event filter or date window to inspect historical usage logs."
            />
          ) : (
            <Card padding="p-0" className="overflow-hidden">
              <div className="border-b border-[#EAEAEA] px-6 py-4">
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  Workspace Usage Stream ({data.events.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                      <th className="px-5 py-3">Event ID</th>
                      <th className="px-5 py-3">Type</th>
                      <th className="px-5 py-3">Quantity</th>
                      <th className="px-5 py-3">Source</th>
                      <th className="px-5 py-3 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEAEA] text-xs tabular-nums">
                    {data.events.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#FFFAFA]">
                        <td className="px-5 py-3 font-mono text-[#737373]">{ev.id}</td>
                        <td className="px-5 py-3 font-mono font-medium text-[#526BD6]">
                          {ev.eventType}
                        </td>
                        <td className="px-5 py-3 font-mono font-semibold text-[#252525]">
                          {formatNumber(ev.quantity)}
                        </td>
                        <td className="px-5 py-3 font-mono text-[#737373]">{ev.source}</td>
                        <td className="px-5 py-3 text-right font-mono text-[#737373]">
                          {formatTimestamp(ev.timestamp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
