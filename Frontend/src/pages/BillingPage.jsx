import { useCallback, useEffect, useState } from 'react';
import { CreditCard, FileText, IndianRupee, Receipt } from 'lucide-react';
import { PaymentMethodModal } from '../components/billing/PaymentMethodModal';
import { PlanUpgradeModal } from '../components/billing/PlanUpgradeModal';
import { UsageBillingCalculator } from '../components/billing/UsageBillingCalculator';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Modal } from '../components/common/Modal';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { StatusIndicator } from '../components/common/StatusIndicator';
import { useControlPlane } from '../context/ControlPlaneContext';
import { useToast } from '../context/ToastContext';
import { billingService } from '../services/billingService';
import { formatCurrency, formatDateShort, formatNumber } from '../utils/formatters';
import { CURRENCIES } from '../utils/localization';

export function BillingPage() {
  const { tenants, activeTenant, setActiveTenantId, refreshTenants, preferences } =
    useControlPlane();
  const { addToast } = useToast();

  const [selectedTenant, setSelectedTenant] = useState(activeTenant);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [revenueSummary, setRevenueSummary] = useState(null);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [displayCurrency, setDisplayCurrency] = useState(preferences?.defaultCurrency || 'INR');
  const [loading, setLoading] = useState(true);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState(null);

  const loadBilling = useCallback(async () => {
    const targetId = activeTenant?.id || tenants[0]?.id || '';
    if (!targetId) return;
    setLoading(true);
    try {
      const res = await billingService.getBillingOverview(targetId);
      setSelectedTenant(res.tenant);
      setCurrentPlan(res.currentPlan);
      setPlans(res.plans);
      setInvoices(res.invoices);
      setPaymentMethod(res.paymentMethod);
      setRevenueSummary(res.revenueSummary || null);
    } finally {
      setLoading(false);
    }
  }, [activeTenant?.id, tenants]);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const handleConfirmPlan = async () => {
    if (!pendingPlan || !selectedTenant) return;
    const target = pendingPlan;
    setPendingPlan(null);
    await billingService.switchPlan(selectedTenant.id, target.id, billingCycle);
    await refreshTenants();
    await loadBilling();
    addToast({
      title: 'Subscription updated',
      description: `${selectedTenant.organization} switched to ${target.name}.`,
      tone: 'success',
    });
  };

  const handleSavePaymentMethod = async (patch) => {
    await billingService.updatePaymentMethod(patch);
    await loadBilling();
    addToast({
      title: 'Billing profile updated',
      description: 'Saved Indian/global corporate payment & GST preferences.',
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-6 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#252525]">
            Billing, INR Pricing &amp; GST Subscriptions
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Manage INR &amp; global plans, UPI/RuPay/NEFT billing profiles, GST breakdowns, and invoice previews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            aria-label="Select display currency"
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

          <select
            aria-label="Select tenant for billing"
            value={activeTenant?.id || ''}
            onChange={(e) => setActiveTenantId(e.target.value)}
            className="rounded-lg border border-[#EAEAEA] bg-[#FFFAFA] px-3 py-2 text-xs font-medium text-[#252525] focus:border-[#8BCB62] focus:outline-none"
          >
            {tenants.map((t) => (
              <option key={t.id} value={t.id}>
                {t.organization} ({t.subscriptionPlan})
              </option>
            ))}
          </select>
        </div>
      </div>

      {revenueSummary ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card padding="p-5">
            <div className="flex items-center justify-between text-xs text-[#737373]">
              <span>Monthly Recurring Revenue</span>
              <IndianRupee className="h-4 w-4 text-[#4A7D2A]" />
            </div>
            <div className="font-display mt-2 text-2xl font-bold text-[#252525] tabular-nums">
              {formatCurrency(revenueSummary.monthlyMrrInr, displayCurrency)}
            </div>
            <div className="mt-1 text-xs text-[#737373]">Across active paid tenants</div>
          </Card>

          <Card padding="p-5">
            <div className="text-xs text-[#737373]">Projected Annual Run Rate</div>
            <div className="font-display mt-2 text-2xl font-bold text-[#526BD6] tabular-nums">
              {formatCurrency(revenueSummary.annualArrInr, displayCurrency)}
            </div>
            <div className="mt-1 text-xs text-[#737373]">Illustrative INR annualization</div>
          </Card>

          <Card padding="p-5">
            <div className="text-xs text-[#737373]">Collected Invoice Volume</div>
            <div className="font-display mt-2 text-2xl font-bold text-[#252525] tabular-nums">
              {formatCurrency(revenueSummary.paidInvoicesTotalInr, displayCurrency)}
            </div>
            <div className="mt-1 text-xs text-[#737373]">Includes CGST / SGST / IGST previews</div>
          </Card>
        </section>
      ) : null}

      {loading || !currentPlan || !selectedTenant ? (
        <SkeletonLoader rows={3} type="cards" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = plan.id === currentPlan.id;
              const displayPriceInr =
                billingCycle === 'annual' ? plan.annualPriceInr : plan.monthlyPriceInr;
              return (
                <Card
                  key={plan.id}
                  className={`flex flex-col justify-between ${
                    isCurrent ? 'border-[#8BCB62] ring-1 ring-[#CDE7BC]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-medium text-[#526BD6]">
                        {plan.recommendedIsolation}
                      </span>
                      {isCurrent ? <StatusIndicator status="ACTIVE" compact /> : null}
                    </div>
                    <h2 className="font-display mt-3 text-xl font-bold text-[#252525]">
                      {plan.name}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-display text-3xl font-bold text-[#252525]">
                        {formatCurrency(displayPriceInr, displayCurrency)}
                      </span>
                      <span className="text-xs text-[#737373]">/ month + GST</span>
                    </div>
                    <p className="mt-2 text-xs text-[#737373]">{plan.targetAudience}</p>

                    <div className="mt-4 space-y-1.5 rounded-xl border border-[#EAEAEA] bg-[#FFFAFA] p-3.5 font-mono text-xs text-[#252525] tabular-nums">
                      <div>Seat Cap: {formatNumber(plan.seatLimit)} seats</div>
                      <div>API Allowance: {formatNumber(plan.monthlyApiAllowance)} / mo</div>
                      <div>Storage: {formatNumber(plan.storageAllowanceMb)} MB</div>
                      <div>
                        Overage: {formatCurrency(plan.overagePer100kApiInr, displayCurrency)} / 1L req
                      </div>
                    </div>

                    <ul className="mt-4 space-y-1.5 text-xs text-[#737373]">
                      {plan.features.map((f) => (
                        <li key={f} className="border-b border-[#EAEAEA]/70 pb-1.5 last:border-b-0">
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    variant={isCurrent ? 'secondary' : 'primary'}
                    disabled={isCurrent}
                    onClick={() => setPendingPlan(plan)}
                    className="mt-6 w-full"
                  >
                    {isCurrent ? 'Current Plan' : `Switch to ${plan.name}`}
                  </Button>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-6 xl:col-span-5">
              {paymentMethod ? (
                <Card>
                  <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF2FC] text-[#526BD6]">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="font-display text-base font-semibold text-[#252525]">
                          Payment &amp; GST Profile
                        </h2>
                        <p className="text-xs text-[#737373]">
                          UPI, RuPay / Corporate Card &amp; NEFT demo
                        </p>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setPaymentModalOpen(true)}>
                      Update
                    </Button>
                  </div>

                  <dl className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#737373]">Payment Instrument</dt>
                      <dd className="text-right font-mono font-medium text-[#252525]">
                        {paymentMethod.mode === 'UPI'
                          ? `UPI · ${paymentMethod.upiId}`
                          : paymentMethod.mode === 'NETBANKING'
                            ? `NEFT (${paymentMethod.bankIfsc}) •••• ${paymentMethod.last4}`
                            : `${paymentMethod.brand} •••• ${paymentMethod.last4} (${paymentMethod.expiry})`}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#737373]">Billing Entity</dt>
                      <dd className="text-right text-[#252525]">{paymentMethod.billingName}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#737373]">GSTIN</dt>
                      <dd className="font-mono text-[#252525]">
                        {paymentMethod.gstin || 'Not provided'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#737373]">Billing State</dt>
                      <dd className="text-[#252525]">
                        {paymentMethod.billingState || 'Karnataka'}
                        {paymentMethod.pinCode ? ` · ${paymentMethod.pinCode}` : ''}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-[#737373]">Billing Email</dt>
                      <dd className="font-mono text-[#252525]">{paymentMethod.billingEmail}</dd>
                    </div>
                  </dl>
                </Card>
              ) : null}

              <UsageBillingCalculator
                currentPlan={currentPlan}
                billingCycle={billingCycle}
                currency={displayCurrency}
                billingState={selectedTenant?.billingState || paymentMethod?.billingState || 'Karnataka'}
              />
            </div>

            <div className="xl:col-span-7">
              <Card padding="p-0" className="overflow-hidden">
                <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-[#4A7D2A]" />
                    <h2 className="font-display text-base font-semibold text-[#252525]">
                      GST Invoice History
                    </h2>
                  </div>
                  <span className="text-xs text-[#737373] tabular-nums">
                    {invoices.length} statements · Frontend preview
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#EAEAEA] bg-[#FFFAFA] text-xs font-semibold text-[#737373]">
                        <th className="px-4 py-3">Invoice</th>
                        <th className="px-4 py-3">Plan</th>
                        <th className="px-4 py-3">Period</th>
                        <th className="px-4 py-3">Tax Breakdown</th>
                        <th className="px-4 py-3">Gross Total</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Issued</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA] text-xs tabular-nums">
                      {invoices.map((inv) => {
                        const gstSummary =
                          inv.cgstInr > 0
                            ? `CGST + SGST (${formatCurrency(inv.cgstInr + inv.sgstInr, displayCurrency)})`
                            : inv.igstInr > 0
                              ? `IGST 18% (${formatCurrency(inv.igstInr, displayCurrency)})`
                              : 'Export 0%';
                        return (
                          <tr
                            key={inv.id}
                            onClick={() => setActiveInvoice(inv)}
                            className="cursor-pointer transition-colors hover:bg-[#FFFAFA]"
                          >
                            <td className="px-4 py-3.5 font-mono font-medium text-[#526BD6]">
                              {inv.invoiceNumber}
                            </td>
                            <td className="px-4 py-3.5 font-medium text-[#252525]">{inv.plan}</td>
                            <td className="px-4 py-3.5 text-[#737373]">{inv.periodLabel}</td>
                            <td className="px-4 py-3.5 text-[#737373]">{gstSummary}</td>
                            <td className="px-4 py-3.5 font-mono font-semibold text-[#252525]">
                              {formatCurrency(inv.amountInr, displayCurrency)}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusIndicator status={inv.status} compact />
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-[#737373]">
                              {formatDateShort(inv.issuedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      <PlanUpgradeModal
        open={Boolean(pendingPlan)}
        targetPlan={pendingPlan}
        currentPlanName={currentPlan?.name || ''}
        tenantName={selectedTenant?.organization || ''}
        billingCycle={billingCycle}
        currency={displayCurrency}
        billingState={selectedTenant?.billingState || 'Karnataka'}
        onCancel={() => setPendingPlan(null)}
        onConfirm={handleConfirmPlan}
      />

      <PaymentMethodModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        paymentMethod={paymentMethod}
        onSave={handleSavePaymentMethod}
      />

      <Modal
        open={Boolean(activeInvoice)}
        onClose={() => setActiveInvoice(null)}
        title={activeInvoice ? `Invoice ${activeInvoice.invoiceNumber}` : 'Invoice'}
        subtitle="Illustrative GST Statement Preview"
      >
        {activeInvoice ? (
          <div className="space-y-4">
            <dl className="divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-[#FFFAFA]">
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="text-[#737373]">Tenant ID</dt>
                <dd className="font-mono font-medium text-[#252525]">{activeInvoice.tenantId}</dd>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="text-[#737373]">Subscription Plan</dt>
                <dd className="font-medium text-[#252525]">{activeInvoice.plan}</dd>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="text-[#737373]">Billing Period</dt>
                <dd className="text-[#252525]">{activeInvoice.periodLabel}</dd>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="text-[#737373]">GSTIN / State</dt>
                <dd className="font-mono text-[#252525]">
                  {activeInvoice.gstin || 'Unregistered'} · {activeInvoice.billingState || 'Karnataka'}
                </dd>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="text-[#737373]">Taxable Subtotal</dt>
                <dd className="font-mono text-[#252525] tabular-nums">
                  {formatCurrency(activeInvoice.subtotalInr, displayCurrency)}
                </dd>
              </div>
              {activeInvoice.cgstInr > 0 ? (
                <>
                  <div className="flex justify-between px-4 py-2.5 text-xs">
                    <dt className="text-[#737373]">CGST (9%)</dt>
                    <dd className="font-mono text-[#252525] tabular-nums">
                      {formatCurrency(activeInvoice.cgstInr, displayCurrency)}
                    </dd>
                  </div>
                  <div className="flex justify-between px-4 py-2.5 text-xs">
                    <dt className="text-[#737373]">SGST (9%)</dt>
                    <dd className="font-mono text-[#252525] tabular-nums">
                      {formatCurrency(activeInvoice.sgstInr, displayCurrency)}
                    </dd>
                  </div>
                </>
              ) : (
                <div className="flex justify-between px-4 py-2.5 text-xs">
                  <dt className="text-[#737373]">IGST ({activeInvoice.igstInr > 0 ? '18%' : '0% Export'})</dt>
                  <dd className="font-mono text-[#252525] tabular-nums">
                    {formatCurrency(activeInvoice.igstInr || 0, displayCurrency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between px-4 py-2.5 text-xs">
                <dt className="font-semibold text-[#252525]">Gross Total</dt>
                <dd className="font-mono font-bold text-[#4A7D2A] tabular-nums">
                  {formatCurrency(activeInvoice.amountInr, displayCurrency)}
                </dd>
              </div>
            </dl>

            <p className="text-[11px] text-[#737373]">
              Frontend demonstration only — illustrative statement format; not a statutory tax invoice.
            </p>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setActiveInvoice(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(activeInvoice, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${activeInvoice.invoiceNumber}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <FileText className="h-4 w-4" />
                Download Receipt
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
