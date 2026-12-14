import { useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { SETTINGS_TABS } from '../components/layout/navigationConfig';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/formatters';
import { CURRENCIES, DEPLOYMENT_REGIONS, INDIAN_STATES, TIMEZONES } from '../utils/localization';

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { preferences, updatePreferences, resetAllData } = useControlPlane();
  const { addToast } = useToast();

  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(
    SETTINGS_TABS.some((t) => t.id === tabParam) ? tabParam : 'general'
  );

  const [form, setForm] = useState(preferences);

  useEffect(() => {
    setForm(preferences);
  }, [preferences]);

  useEffect(() => {
    if (tabParam && SETTINGS_TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const selectTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id }, { replace: true });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await updatePreferences(form);
    addToast({
      title: 'Settings saved',
      description: 'Updated control-plane preferences.',
      tone: 'success',
    });
  };

  const handleResetSampleData = async () => {
    await resetAllData();
    addToast({
      title: 'Sample data reset',
      description: 'Restored default tenants, roles, invoices, and audit events.',
      tone: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Control Plane Settings
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Manage workspace defaults, operator preferences, notification alerts, and security options.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <Card padding="p-3" className="space-y-1">
            {SETTINGS_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`w-full rounded-lg px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#F2FAED] text-[#252525] ring-1 ring-[#CDE7BC]'
                      : 'text-[#737373] hover:bg-[#FFFAFA] hover:text-[#252525]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </Card>
        </aside>

        <form onSubmit={handleSave} className="lg:col-span-8">
          <Card className="space-y-5">
            {activeTab === 'general' ? (
              <>
                <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
                  General Settings
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Workspace Domain Suffix
                    </label>
                    <input
                      type="text"
                      value={form.workspaceDomain}
                      onChange={(e) => setForm({ ...form, workspaceDomain: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] focus:border-[#8BCB62] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Control Plane Timezone
                    </label>
                    <select
                      value={form.timezone}
                      onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                    >
                      {TIMEZONES.map((tz) => (
                        <option key={tz.id} value={tz.id}>
                          {tz.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] px-4 py-3 text-xs font-medium text-[#252525]">
                  <span>Enable compact table row density</span>
                  <input
                    type="checkbox"
                    checked={form.compactTables}
                    onChange={(e) => setForm({ ...form, compactTables: e.target.checked })}
                    className="accent-[#8BCB62]"
                  />
                </label>
              </>
            ) : null}

            {activeTab === 'workspace' ? (
              <>
                <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
                  Workspace Configuration
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Default Deployment Region
                    </label>
                    <select
                      value={form.defaultRegion}
                      onChange={(e) => setForm({ ...form, defaultRegion: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                    >
                      {DEPLOYMENT_REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Default Isolation Tier
                    </label>
                    <select
                      value={form.defaultIsolation}
                      onChange={(e) => setForm({ ...form, defaultIsolation: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                    >
                      <option value="RLS-SHARED">RLS-SHARED</option>
                      <option value="SCHEMA-PER-TENANT">SCHEMA-PER-TENANT</option>
                      <option value="DEDICATED-CELL">DEDICATED-CELL</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Default Billing Currency
                    </label>
                    <select
                      value={form.defaultCurrency || 'INR'}
                      onChange={(e) => setForm({ ...form, defaultCurrency: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Default Billing State / Territory
                    </label>
                    <select
                      value={form.defaultBillingState || 'Karnataka'}
                      onChange={(e) => setForm({ ...form, defaultBillingState: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === 'account' ? (
              <>
                <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
                  Account Preferences
                </h2>
                <div className="flex items-center gap-4 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4">
                  <div
                    aria-hidden="true"
                    className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#CDE7BC] bg-[#F2FAED] text-lg font-bold tracking-tight text-[#4A7D2A]"
                  >
                    {getInitials(form.operatorName)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#252525]">{form.operatorName}</div>
                    <div className="text-xs text-[#737373]">{form.operatorTitle}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Operator Name
                    </label>
                    <input
                      type="text"
                      value={form.operatorName}
                      onChange={(e) => setForm({ ...form, operatorName: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#252525]">
                      Operator Email
                    </label>
                    <input
                      type="email"
                      value={form.operatorEmail}
                      onChange={(e) => setForm({ ...form, operatorEmail: e.target.value })}
                      className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525]"
                    />
                  </div>
                </div>
              </>
            ) : null}

            {activeTab === 'notifications' ? (
              <>
                <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
                  Notification Settings
                </h2>
                <div className="space-y-3">
                  {[
                    ['thresholdEmailAlerts', 'Send alerts when workspaces reach 80% or 100% quota'],
                    ['securityDigestAlerts', 'Notify admins on cross-tenant boundary blocks'],
                    ['webhookAlertsEnabled', 'Dispatch outbound webhook notifications on provisioning'],
                    ['slackIntegrationEnabled', 'Post tenant lifecycle summaries to operations channel'],
                  ].map(([key, label]) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] px-4 py-3 text-xs font-medium text-[#252525]"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(form[key])}
                        onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                        className="accent-[#8BCB62]"
                      />
                    </label>
                  ))}
                </div>
              </>
            ) : null}

            {activeTab === 'security' ? (
              <>
                <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
                  Security &amp; Workspace Data
                </h2>
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4 text-xs leading-relaxed text-[#737373]">
                  Workspace records, role matrices, branding configurations, and audit trails are
                  stored locally in your browser session. No credentials or secrets are stored.
                </div>

                <Button variant="danger" onClick={handleResetSampleData}>
                  <RefreshCw className="h-4 w-4" />
                  Reset Workspace Data
                </Button>
              </>
            ) : null}

            <div className="flex justify-end border-t border-[#EAEAEA] pt-4">
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </div>
  );
}
