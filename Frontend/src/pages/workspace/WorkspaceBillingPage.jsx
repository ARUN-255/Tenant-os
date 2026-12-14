import { useCallback, useEffect, useState } from 'react';
import { CreditCard, FileText, Lock, Receipt } from 'lucide-react';
import { PaymentMethodModal } from '../../components/billing/PaymentMethodModal';
import { PlanUpgradeModal } from '../../components/billing/PlanUpgradeModal';
import { UsageBillingCalculator } from '../../components/billing/UsageBillingCalculator';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { StatusIndicator } from '../../components/common/StatusIndicator';
import { useWorkspaceRefresh } from '../../components/layout/TenantLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { workspaceService } from '../../services/workspaceService';
import { formatCurrency, formatDateShort, formatNumber } from '../../utils/formatters';
import { CURRENCIES } from '../../utils/localization';

export function WorkspaceBillingPage() {
  const { user, hasPermission } = useAuth();
  const { addToast } = useToast();
  const refreshWorkspace = useWorkspaceRefresh();

  const canManageBilling = hasPermission('billing:manage') || user?.roleSlug === 'ADMIN';

  const [overview, setOverview] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [displayCurrency, setDisplayCurrency] = useState('INR');
  const [loading, setLoading] = useState(true);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);

  const loadBilling = useCallback(async () => {
    if (!user?.tenantId) return;
    setLoading(true);
    try {
      const res = await workspaceService.getBilling(user.tenantId);
      setOverview(res);
      if (res?.tenant?.currency) {
        setDisplayCurrency(res.tenant.currency);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.tenantId]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const handleConfirmPlan = async () => {
    if (!pendingPlan || !canManageBilling) return;
    const next = pendingPlan;
    setPendingPlan(null);
    await workspaceService.switchPlan(user.tenantId, next.id, billingCycle);
    await loadBilling();
    await refreshWorkspace();
    addToast({
      title: 'Subscription updated',
      description: `${user.organization} switched to ${next.name}.`,
      tone: 'success',
    });
  };

  const handleSavePayment = async (patch) => {
    if (!canManageBilling) return;
    await workspaceService.updatePaymentMethod(patch);
    await loadBilling();
    addToast({
      title: 'Payment & GST profile updated',
      description: 'Updated workspace billing details.',
      tone: 'success',
    });
  };

  const pm = overview?.paymentMethod;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Subscription &amp; GST Invoices
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Manage {user.organization} billing plans, UPI/card/NEFT details, and statement previews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div className="flex rounded-lg bg-[#F6F6F6] p-1">
            {[
              ['monthly', 'Monthly'],
              ['annual', 'Annual (-20%)'],
            ].map(([cycle, label]) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setBillingCycle(cycle)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  billingCycle === cycle
                    ? 'bg-white text-[#252525] shadow-xs'
                    : 'text-[#737373] hover:text-[#252525]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            aria-label="Select billing currency"
            value={displayCurrency}
            onChange={(e) => setDisplayCurrency(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs font-medium text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol.trim()})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!canManageBilling ? (
        <div className="flex items-start gap-3 rounded-xl border border-[#F8DB9B] bg-[#FEF8EC] px-4 py-3 text-xs text-[#7A4F07]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#B7770D]" />
          <span>
            Signed in as <strong>{user.roleName}</strong>. You can view invoices and plan allowances,
            while plan changes require a Workspace Admin.
          </span>
        </div>
      ) : null}

      {loading || !overview ? (
        <SkeletonLoader rows={3} type="cards" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-medium text-[#4A7D2A]">Active Workspace Plan</span>
                  <h2 className="font-display mt-1 text-xl font-bold text-[#252525]">
                    {overview.tenant.organization} — {overview.currentPlan.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#737373]">
                    {overview.tenant.currentSeats} of {overview.tenant.seatLimit} seats ·{' '}
                    {formatNumber(overview.tenant.apiUsageCurrent || 0)} monthly API calls
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-[#737373]">
                    State: {overview.tenant.billingState || 'Karnataka'} · GSTIN:{' '}
                    {overview.tenant.gstin || 'Not provided'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-bold text-[#252525] tabular-nums">
                    {formatCurrency(
                      billingCycle === 'annual'
                        ? overview.currentPlan.annualPriceInr
                        : overview.currentPlan.monthlyPriceInr,
                      displayCurrency
                    )}
                  </div>
                  <div className="text-xs text-[#737373]">per month + GST</div>
                </div>
              </div>
            </Card>

            <Card className="flex flex-col justify-between lg:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF2FC] text-[#526BD6]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs text-[#737373]">Payment &amp; GST Profile</div>
                    <div className="font-mono text-sm font-semibold text-[#252525]">
                      {pm?.mode === 'UPI'
                        ? `UPI · ${pm.upiId}`
                        : pm?.mode === 'NETBANKING'
                          ? `NEFT (${pm.bankIfsc}) •••• ${pm.last4}`
                          : `${pm?.brand || 'RuPay Corporate'} ···· ${pm?.last4 || '4821'}`}
                    </div>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!canManageBilling}
                  onClick={() => setPaymentModalOpen(true)}
                >
                  Update
                </Button>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3 text-xs text-[#737373]">
                <span>{pm?.billingEmail}</span>
                <span className="font-mono">
                  {pm?.mode === 'UPI'
                    ? pm?.billingState || 'Karnataka'
                    : pm?.mode === 'NETBANKING'
                      ? pm?.bankIfsc
                      : `Exp ${pm?.expiry || '09/2029'}`}
                </span>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {overview.plans.map((plan) => {
              const isCurrent = overview.tenant.subscriptionPlan === plan.id;
              const priceInr = billingCycle === 'annual' ? plan.annualPriceInr : plan.monthlyPriceInr;
              return (
                <Card
                  key={plan.id}
                  className={`flex flex-col justify-between ${
                    isCurrent ? 'ring-2 ring-[#8BCB62]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-[#252525]">{plan.name}</h3>
                      {isCurrent ? (
                        <span className="text-xs font-semibold text-[#4A7D2A]">Current</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[#737373]">{plan.targetAudience}</p>
                    <div className="font-display mt-4 text-3xl font-bold text-[#252525] tabular-nums">
                      {formatCurrency(priceInr, displayCurrency)}
                      <span className="text-xs font-normal text-[#737373]"> / mo + GST</span>
                    </div>
                    <ul className="mt-4 space-y-2 border-t border-[#EAEAEA] pt-4 text-xs text-[#252525]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#8BCB62]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <Button
                      variant={isCurrent ? 'secondary' : 'primary'}
                      disabled={isCurrent || !canManageBilling}
                      onClick={() => setPendingPlan(plan)}
                      className="w-full"
                    >
                      {isCurrent ? 'Active Plan' : `Switch to ${plan.name}`}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          <UsageBillingCalculator
            currentPlan={overview.currentPlan}
            billingCycle={billingCycle}
            currency={displayCurrency}
            billingState={overview.tenant.billingState || 'Karnataka'}
          />

          <Card padding="p-0" className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-[#526BD6]" />
                <h2 className="font-display text-base font-semibold text-[#252525]">
                  Workspace Invoices ({overview.invoices.length})
                </h2>
              </div>
              <span className="text-xs text-[#737373]">Frontend demonstration only</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                    <th className="px-5 py-3">Invoice #</th>
                    <th className="px-5 py-3">Plan</th>
                    <th className="px-5 py-3">Period</th>
                    <th className="px-5 py-3">GST</th>
                    <th className="px-5 py-3">Gross Total</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Issued</th>
                    <th className="px-5 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] text-xs tabular-nums">
                  {overview.invoices.map((inv) => {
                    const gstText =
                      inv.cgstInr > 0
                        ? `CGST+SGST (${formatCurrency(inv.cgstInr + inv.sgstInr, displayCurrency)})`
                        : inv.igstInr > 0
                          ? `IGST 18% (${formatCurrency(inv.igstInr, displayCurrency)})`
                          : 'Export 0%';
                    return (
                      <tr key={inv.id} className="hover:bg-[#FFFAFA]">
                        <td className="px-5 py-3.5 font-mono font-semibold text-[#252525]">
                          {inv.invoiceNumber}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#252525]">{inv.plan}</td>
                        <td className="px-5 py-3.5 text-[#737373]">{inv.periodLabel}</td>
                        <td className="px-5 py-3.5 text-[#737373]">{gstText}</td>
                        <td className="px-5 py-3.5 font-mono font-semibold text-[#252525]">
                          {formatCurrency(inv.amountInr, displayCurrency)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusIndicator status={inv.status} compact />
                        </td>
                        <td className="px-5 py-3.5 font-mono text-[#737373]">
                          {formatDateShort(inv.issuedAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setActiveInvoice(inv)}>
                            <FileText className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <PlanUpgradeModal
        open={Boolean(pendingPlan)}
        onCancel={() => setPendingPlan(null)}
        targetPlan={pendingPlan}
        currentPlanName={overview?.currentPlan?.name || ''}
        tenantName={overview?.tenant?.organization || ''}
        billingCycle={billingCycle}
        currency={displayCurrency}
        billingState={overview?.tenant?.billingState || 'Karnataka'}
        onConfirm={handleConfirmPlan}
      />

      <PaymentMethodModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        paymentMethod={overview?.paymentMethod}
        onSave={handleSavePayment}
      />

      <Modal
        open={Boolean(activeInvoice)}
        onClose={() => setActiveInvoice(null)}
        title={`Invoice ${activeInvoice?.invoiceNumber || ''}`}
        subtitle={activeInvoice?.periodLabel}
      >
        {activeInvoice ? (
          <div className="space-y-4 text-xs">
            <dl className="divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-[#FFFAFA]">
              <div className="flex justify-between px-4 py-2.5">
                <dt className="text-[#737373]">Organization</dt>
                <dd className="font-semibold text-[#252525]">{user.organization}</dd>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <dt className="text-[#737373]">Plan</dt>
                <dd className="font-semibold text-[#252525]">{activeInvoice.plan}</dd>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <dt className="text-[#737373]">GSTIN / State</dt>
                <dd className="font-mono text-[#252525]">
                  {activeInvoice.gstin || 'Unregistered'} · {activeInvoice.billingState || 'Karnataka'}
                </dd>
              </div>
              <div className="flex justify-between px-4 py-2.5">
                <dt className="text-[#737373]">Taxable Subtotal</dt>
                <dd className="font-mono text-[#252525] tabular-nums">
                  {formatCurrency(activeInvoice.subtotalInr, displayCurrency)}
                </dd>
              </div>
              {activeInvoice.cgstInr > 0 ? (
                <>
                  <div className="flex justify-between px-4 py-2.5">
                    <dt className="text-[#737373]">CGST (9%)</dt>
                    <dd className="font-mono text-[#252525] tabular-nums">
                      {formatCurrency(activeInvoice.cgstInr, displayCurrency)}
                    </dd>
                  </div>
                  <div className="flex justify-between px-4 py-2.5">
                    <dt className="text-[#737373]">SGST (9%)</dt>
                    <dd className="font-mono text-[#252525] tabular-nums">
                      {formatCurrency(activeInvoice.sgstInr, displayCurrency)}
                    </dd>
                  </div>
                </>
              ) : (
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-[#737373]">
                    IGST ({activeInvoice.igstInr > 0 ? '18%' : '0% Export'})
                  </dt>
                  <dd className="font-mono text-[#252525] tabular-nums">
                    {formatCurrency(activeInvoice.igstInr || 0, displayCurrency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between px-4 py-2.5">
                <dt className="font-semibold text-[#252525]">Gross Total</dt>
                <dd className="font-mono font-bold text-[#4A7D2A] tabular-nums">
                  {formatCurrency(activeInvoice.amountInr, displayCurrency)}
                </dd>
              </div>
            </dl>
            <p className="text-[11px] text-[#737373]">
              Frontend demonstration only — no live tax filing or payment capture occurs.
            </p>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setActiveInvoice(null)}>
                Close Receipt
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
