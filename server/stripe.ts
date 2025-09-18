import Stripe from 'stripe';

// Initialize Stripe with secret key
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
  console.warn('[Stripe] Secret key not configured. Stripe functionality will be disabled.');
}

export const stripe = STRIPE_SECRET_KEY 
  ? new Stripe(STRIPE_SECRET_KEY, {
      apiVersion: '2024-12-18.acacia',
      typescript: true,
    })
  : null;

// Plan configuration with Stripe price IDs
export const STRIPE_PLANS = {
  starter: {
    name: 'Starter',
    priceId: process.env.STRIPE_PRICE_ID_STARTER || null,
    price: 19,
    trial_days: 7,
  },
  pro: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRICE_ID_PRO || null,
    price: 99,
    trial_days: 7,
  },
  scale: {
    name: 'Scale',
    priceId: process.env.STRIPE_PRICE_ID_SCALE || null,
    price: 499,
    trial_days: 7,
  },
  custom: {
    name: 'Custom',
    priceId: null, // Custom plans handled manually
    price: null,
    trial_days: 0,
  },
} as const;

export type PlanType = keyof typeof STRIPE_PLANS;

// Validate if a plan is valid
export function isValidPlan(plan: string): plan is PlanType {
  return plan in STRIPE_PLANS;
}

// Get Stripe price ID for a plan
export function getPriceIdForPlan(plan: PlanType): string | null {
  return STRIPE_PLANS[plan].priceId;
}

// Create Stripe checkout session with enhanced 7-day free trial
export async function createCheckoutSession(
  plan: PlanType,
  customerEmail: string,
  successUrl: string,
  cancelUrl: string,
  userId?: number
): Promise<Stripe.Checkout.Session | null> {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  const priceId = getPriceIdForPlan(plan);
  if (!priceId) {
    throw new Error(`Stripe price ID not configured for ${plan} plan. Please set the STRIPE_PRICE_ID_${plan.toUpperCase()} environment variable.`);
  }

  console.log(`[Stripe] Creating checkout session for plan: ${plan}, price ID: ${priceId}`);

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    customer_email: customerEmail, // Pre-fill customer email
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    subscription_data: {
      trial_period_days: 7, // 👈 7-day free trial for all plans
      metadata: {
        userId: userId?.toString() || '', // Track user ID on subscription
        plan: plan,
      },
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      plan,
      userId: userId?.toString() || '',
    },
  });

  console.log(`[Stripe] Checkout session created with 7-day free trial for plan: ${plan}`);
  return session;
}

// Verify webhook signature
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string,
  webhookSecret: string
): Stripe.Event {
  if (!stripe) {
    throw new Error('Stripe is not configured');
  }

  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}