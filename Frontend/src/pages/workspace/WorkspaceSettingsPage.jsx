import { useEffect, useState } from 'react';
import { Lock, LogOut, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { useWorkspaceRefresh } from '../../components/layout/TenantLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { workspaceService } from '../../services/workspaceService';
import { getInitials } from '../../utils/formatters';
import {
  CURRENCIES,
  INDIAN_CITIES,
  INDIAN_STATES,
  getRegionLabel,
} from '../../utils/localization';
import { isValidOptionalGstin } from '../../utils/validators';

export function WorkspaceSettingsPage() {
  const navigate = useNavigate();
  const { user, hasPermission, logout, refreshSession } = useAuth();
  const { addToast } = useToast();
  const refreshWorkspace = useWorkspaceRefresh();

  const canEditWorkspace = hasPermission('tenants:write');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workspaceMeta, setWorkspaceMeta] = useState(null);
  const [organizationName, setOrganizationName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [billingState, setBillingState] = useState('Karnataka');
  const [billingAddress, setBillingAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [quotaAlerts, setQuotaAlerts] = useState(true);
  const [invoiceEmails, setInvoiceEmails] = useState(true);

  useEffect(() => {
    if (!user?.tenantId) return;
    let active = true;
    setLoading(true);
    workspaceService
      .getDashboard(user.tenantId)
      .then((res) => {
        if (!active) return;
        setWorkspaceMeta(res.tenant);
        setOrganizationName(res.tenant.organization);
        setAdminEmail(res.tenant.adminEmail || user.email);
        setCity(res.tenant.city || 'Bengaluru');
        setBillingState(res.tenant.billingState || 'Karnataka');
        setBillingAddress(res.tenant.billingAddress || '');
        setGstin(res.tenant.gstin || '');
        setCurrency(res.tenant.currency || 'INR');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.tenantId, user?.email]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEditWorkspace) return;

    const normalizedGstin = gstin.trim().toUpperCase();
    if (!isValidOptionalGstin(normalizedGstin)) {
      addToast({
        title: 'Invalid GSTIN format',
        description: 'Enter a valid 15-character GSTIN or leave blank.',
        tone: 'error',
      });
      return;
    }

    setSaving(true);
    try {
      await workspaceService.updateSettings(user.tenantId, {
        organizationName,
        adminEmail,
        city,
        billingState,
        billingAddress,
        gstin: normalizedGstin,
        currency,
        memberName: user.fullName,
      });
      refreshSession();
      await refreshWorkspace();
      addToast({
        title: 'Workspace settings saved',
        description: `Updated profile and localization settings for ${organizationName}.`,
        tone: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Unable to save settings',
        description: err instanceof Error ? err.message : 'Validation failed.',
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !workspaceMeta) {
    return <SkeletonLoader rows={4} type="cards" />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
          Workspace Settings
        </h1>
        <p className="mt-1 text-sm text-[#737373]">
          Manage your organization identity, Indian/global billing localization, GSTIN, and alerts.
        </p>
      </div>

      {!canEditWorkspace ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Signed in as <strong>{user.roleName}</strong>. Organization identity settings are
            read-only unless signed in as a Workspace Admin.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSave} className="space-y-6 lg:col-span-8">
          <Card className="space-y-4">
            <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
              Organization &amp; Localization Profile
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Organization Name
                </label>
                <input
                  type="text"
                  disabled={!canEditWorkspace}
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-sm text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Primary Contact Email
                </label>
                <input
                  type="email"
                  disabled={!canEditWorkspace}
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#252525]">Primary City</label>
                <select
                  disabled={!canEditWorkspace}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] disabled:bg-[#F9F9F9]"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  <option value="Dubai">Dubai</option>
                  <option value="Singapore">Singapore</option>
                  <option value="London">London</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Billing State / Territory
                </label>
                <select
                  disabled={!canEditWorkspace}
                  value={billingState}
                  onChange={(e) => setBillingState(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] disabled:bg-[#F9F9F9]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Display Currency
                </label>
                <select
                  disabled={!canEditWorkspace}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] disabled:bg-[#F9F9F9]"
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  GSTIN <span className="font-normal text-[#737373]">(Optional)</span>
                </label>
                <input
                  type="text"
                  maxLength={15}
                  disabled={!canEditWorkspace}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="29AABCB4120K1Z5"
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 font-mono text-xs text-[#252525] uppercase disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#252525]">
                  Registered Indian / Global Address
                </label>
                <input
                  type="text"
                  disabled={!canEditWorkspace}
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  placeholder="Indiranagar, Bengaluru - 560038"
                  className="mt-1.5 w-full rounded-lg border border-[#EAEAEA] bg-white px-3 py-2 text-xs text-[#252525] disabled:bg-[#F9F9F9] focus:border-[#8BCB62] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-4 text-xs sm:grid-cols-3">
              <div>
                <div className="text-[#737373]">Workspace Subdomain</div>
                <div className="mt-1 font-mono font-medium text-[#252525]">
                  {workspaceMeta.subdomain}
                </div>
              </div>
              <div>
                <div className="text-[#737373]">Deployment Region Option</div>
                <div className="mt-1 font-medium text-[#252525]">
                  {getRegionLabel(workspaceMeta.region)}
                </div>
              </div>
              <div>
                <div className="text-[#737373]">Subscription Plan</div>
                <div className="mt-1 font-semibold text-[#4A7D2A]">
                  {workspaceMeta.subscriptionPlan}
                </div>
              </div>
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
              Workspace Notifications
            </h2>
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] px-4 py-3 text-xs font-medium text-[#252525]">
              <span>Receive alerts when workspace API consumption reaches 80% of monthly quota</span>
              <input
                type="checkbox"
                checked={quotaAlerts}
                onChange={(e) => setQuotaAlerts(e.target.checked)}
                className="accent-[#8BCB62]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] px-4 py-3 text-xs font-medium text-[#252525]">
              <span>Send monthly subscription invoices and GST previews to primary contact</span>
              <input
                type="checkbox"
                checked={invoiceEmails}
                onChange={(e) => setInvoiceEmails(e.target.checked)}
                className="accent-[#8BCB62]"
              />
            </label>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={!canEditWorkspace || saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </Card>
        </form>

        <div className="lg:col-span-4">
          <Card className="space-y-4">
            <h2 className="font-display border-b border-[#EAEAEA] pb-3 text-base font-semibold text-[#252525]">
              Your Session Profile
            </h2>
            <div className="flex items-center gap-3.5">
              <div
                aria-hidden="true"
                className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#CDE7BC] bg-[#F2FAED] text-base font-bold text-[#4A7D2A]"
              >
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#252525]">{user.fullName}</div>
                <div className="truncate font-mono text-xs text-[#737373]">{user.email}</div>
                <div className="mt-0.5 text-xs font-medium text-[#526BD6]">{user.roleName}</div>
              </div>
            </div>

            <div className="border-t border-[#EAEAEA] pt-4">
              <Button
                variant="danger"
                className="w-full"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
              >
                <LogOut className="h-4 w-4" />
                Sign Out of Workspace
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
