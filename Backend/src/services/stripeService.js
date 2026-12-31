// stripeService.js: Wraps Stripe Checkout, Portal, Billing Meters, and webhooks with local mock mode. Written by Arun.
const Stripe = require('stripe');

const isMockMode = !process.env.STRIPE_SECRET_KEY;
const stripe = isMockMode ? null : new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Create a Stripe Checkout session for a monthly subscription plan.
 */
async function createCheckout({ tenantId, tenantSlug, plan, priceId, customerEmail, successUrl, cancelUrl }) {
  if (isMockMode) {
    console.log('[STRIPE MOCK] createCheckout:', { tenantId, tenantSlug, plan, customerEmail });
    return {
      id: `cs_mock_${Date.now()}`,
      url: `${successUrl || '/billing?mock=success'}&session_id=cs_mock_${Date.now()}`,
      mock: true,
    };
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: customerEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    subscription_data: {
      trial_period_days: 14,
      metadata: { tenantId: String(tenantId), tenantSlug, plan },
    },
    metadata: { tenantId: String(tenantId), tenantSlug, plan },
    success_url: successUrl,
    cancel_url: cancelUrl,
  });

  return { id: session.id, url: session.url, mock: false };
}

/**
 * Create a Stripe Customer Portal session for managing billing and invoices.
 */
async function createPortal({ customerId, returnUrl }) {
  if (isMockMode) {
    console.log('[STRIPE MOCK] createPortal:', { customerId, returnUrl });
    return {
      url: returnUrl || '/billing?mock=portal',
      mock: true,
    };
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return { url: session.url, mock: false };
}

/**
 * Send a metered API usage event via Stripe Billing Meters (/v1/billing/meter_events).
 */
async function sendUsageEvent({ eventName = 'tenant_api_requests', customerId, value, identifier }) {
  if (isMockMode) {
    console.log('[STRIPE MOCK] sendUsageEvent:', { eventName, customerId, value, identifier });
    return { id: `mtr_mock_${Date.now()}`, identifier, value, mock: true };
  }

  const event = await stripe.billing.meterEvents.create({
    event_name: eventName,
    identifier,
    payload: {
      value: String(value),
      stripe_customer_id: customerId,
    },
  });

  return { id: event.identifier || identifier, value, mock: false };
}

/**
 * Verify and construct a Stripe webhook event from the raw request body.
 */
function constructEvent(rawBody, signature) {
  if (isMockMode) {
    console.log('[STRIPE MOCK] constructEvent (signature skipped in mock mode)');
    return typeof rawBody === 'string' || Buffer.isBuffer(rawBody)
      ? JSON.parse(rawBody.toString('utf8'))
      : rawBody;
  }

  return stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  );
}

module.exports = {
  isMockMode,
  createCheckout,
  createPortal,
  sendUsageEvent,
  constructEvent,
};
