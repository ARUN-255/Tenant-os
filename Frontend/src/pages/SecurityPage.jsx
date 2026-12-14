import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card } from '../components/common/Card';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { KpiCard } from '../components/dashboard/KpiCard';
import { IsolationSimulator } from '../components/security/IsolationSimulator';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { securityService } from '../services/securityService';
import { formatTimestamp } from '../utils/formatters';

export function SecurityPage() {
  const { tenants, preferences } = useControlPlane();
  const { addToast } = useToast();

  const [eventType, setEventType] = useState('ALL');
  const [severity, setSeverity] = useState('ALL');
  const [tenantId, setTenantId] = useState('ALL');
  const [dateWindowDays, setDateWindowDays] = useState(30);
  const [events, setEvents] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    denied: 0,
    critical: 0,
    failedLogins: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadSecurity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await securityService.getSecurityState({
        eventType,
        severity,
        tenantId,
        dateWindowDays,
      });
      setEvents(res.events);
      setPolicies(res.policies);
      setSummary(res.summary);
    } finally {
      setLoading(false);
    }
  }, [eventType, severity, tenantId, dateWindowDays]);

  useEffect(() => {
    loadSecurity();
  }, [loadSecurity]);

  const handleTogglePolicy = async (policyId) => {
    const updated = await securityService.togglePolicy(policyId);
    await loadSecurity();
    addToast({
      title: updated.enabled ? 'Policy enabled' : 'Policy disabled',
      description: updated.name,
      tone: updated.enabled ? 'success' : 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Security &amp; Audit Governance
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Inspect cross-tenant audit trails, configure policy states, and preview expected isolation rules (server-side backend enforcement connects via the security API contract).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Audit Events"
          value={summary.total}
          subtitle="Recorded governance actions"
          icon={ShieldCheck}
          accent="blueberry"
        />
        <KpiCard
          label="Blocked Cross-Tenant Attempts"
          value={summary.denied}
          subtitle="HTTP 403 boundary enforcement"
          icon={ShieldAlert}
          accent="strawberry"
        />
        <KpiCard
          label="Critical Alerts"
          value={summary.critical}
          subtitle="High-severity security events"
          icon={AlertTriangle}
          accent="mango"
        />
        <KpiCard
          label="Failed Logins"
          value={summary.failedLogins}
          subtitle="Blocked authentication attempts"
          icon={Lock}
          accent="grape"
        />
      </div>

      <IsolationSimulator
        tenants={tenants}
        onSimulated={(ev) => {
          loadSecurity();
          addToast({
            title: 'Boundary check recorded',
            description: ev.detail,
            tone: 'info',
          });
        }}
      />

      <Card>
        <div className="border-b border-[#EAEAEA] pb-4">
          <h2 className="font-display text-base font-semibold text-[#252525]">
            Active Security Policies
          </h2>
          <p className="mt-0.5 text-xs text-[#737373]">
            Toggle organization-wide authentication, isolation, and network policies
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {policies.map((pol) => (
            <div
              key={pol.id}
              className="flex items-start justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4"
            >
              <div>
                <div className="text-[11px] font-medium text-[#526BD6]">{pol.category}</div>
                <div className="mt-0.5 text-sm font-semibold text-[#252525]">{pol.name}</div>
                <p className="mt-1 text-xs text-[#737373]">{pol.description}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={pol.enabled}
                onClick={() => handleTogglePolicy(pol.id)}
                className={`relative mt-1 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  pol.enabled ? 'bg-[#8BCB62]' : 'bg-[#D4D4D4]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    pol.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card padding="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <select
            aria-label="Filter by event type"
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Event Types</option>
            <option value="CROSS_TENANT_ACCESS_DENIED">CROSS_TENANT_ACCESS_DENIED</option>
            <option value="TENANT_PROVISIONED">TENANT_PROVISIONED</option>
            <option value="TENANT_SUSPENDED">TENANT_SUSPENDED</option>
            <option value="ROLE_MODIFIED">ROLE_MODIFIED</option>
            <option value="PERMISSION_CHANGED">PERMISSION_CHANGED</option>
            <option value="LOGIN_FAILED">LOGIN_FAILED</option>
          </select>

          <select
            aria-label="Filter by severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="WARNING">Warning</option>
            <option value="INFO">Info</option>
          </select>

          <select
            aria-label="Filter by tenant"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value="ALL">All Workspaces</option>
            <option value="PLATFORM">Control Plane</option>
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.organization}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by date range"
            value={dateWindowDays}
            onChange={(e) => setDateWindowDays(Number(e.target.value))}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs text-[#252525]"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <SkeletonLoader rows={5} type="table" />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
            <h2 className="font-display text-base font-semibold text-[#252525]">
              Audit Trail ({events.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Workspace</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] text-xs">
                {events.map((ev) => {
                  const padY = preferences.compactTables ? 'py-2.5' : 'py-3.5';
                  return (
                    <tr key={ev.id} className="hover:bg-[#FFFAFA]">
                      <td className={`px-4 ${padY} whitespace-nowrap font-mono text-[#737373] tabular-nums`}>
                        {formatTimestamp(ev.timestamp, preferences?.timezone)}
                      </td>
                      <td className={`px-4 ${padY} font-mono font-medium text-[#252525]`}>
                        {ev.eventType}
                      </td>
                      <td className={`px-4 ${padY}`}>
                        <StatusIndicator status={ev.severity} compact />
                      </td>
                      <td className={`px-4 ${padY} font-mono text-[#737373]`}>{ev.actorEmail}</td>
                      <td className={`px-4 ${padY} font-medium text-[#526BD6]`}>{ev.tenantName}</td>
                      <td className={`px-4 ${padY}`}>
                        <StatusIndicator status={ev.outcome} compact />
                      </td>
                      <td className={`px-4 ${padY} max-w-xs text-[#737373]`}>{ev.detail}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
