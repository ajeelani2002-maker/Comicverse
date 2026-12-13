import { Transaction } from '../types/database';

export interface CommissionSplit {
  grossCents: number;
  creatorShareCents: number;
  platformShareCents: number;
  creatorPercentage: number;
  platformPercentage: number;
}

/**
 * Automatic 50/50 Commission Accounting Rule:
 * Every completed comic purchase splits 50% to the comic creator and 50% to COMICVERSE.
 * Example: $10.00 (1000 cents) -> Creator $5.00 (500 cents), COMICVERSE $5.00 (500 cents).
 *
 * NOTE: These are accounting calculations only. Real funds movement and payouts must be
 * executed by a verified payment processor (e.g., Stripe Connect) via server-side webhooks.
 */
export function calculateCommissionSplit(
  grossCents: number,
  isSubscription = false
): CommissionSplit {
  if (grossCents <= 0) {
    return {
      grossCents: 0,
      creatorShareCents: 0,
      platformShareCents: 0,
      creatorPercentage: isSubscription ? 0 : 50,
      platformPercentage: isSubscription ? 100 : 50,
    };
  }

  if (isSubscription) {
    return {
      grossCents,
      creatorShareCents: 0,
      platformShareCents: grossCents,
      creatorPercentage: 0,
      platformPercentage: 100,
    };
  }

  const creatorShareCents = Math.floor(grossCents / 2);
  const platformShareCents = grossCents - creatorShareCents;

  return {
    grossCents,
    creatorShareCents,
    platformShareCents,
    creatorPercentage: 50,
    platformPercentage: 50,
  };
}

export function formatCurrency(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function generateIdempotencyKey(userId: string, itemType: string, itemId: string): string {
  const randomSuffix = Math.random().toString(36).substring(2, 10);
  return `idem_${userId}_${itemType}_${itemId}_${Date.now()}_${randomSuffix}`;
}

export function generateInvoiceNumber(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `CV-${new Date().getFullYear()}-${num}`;
}

export interface HostedCheckoutSessionRequest {
  userId: string;
  itemType: Transaction['itemType'];
  itemId: string;
  idempotencyKey: string;
  successUrl: string;
  cancelUrl: string;
}

export interface HostedCheckoutSessionResponse {
  providerConnected: boolean;
  checkoutUrl?: string;
  sessionId?: string;
  errorCode?: 'PAYMENT_PROVIDER_NOT_CONNECTED';
  message: string;
}

/**
 * Payment Gateway Integration Contract:
 * Never collect or store raw card numbers or CVVs in frontend JavaScript.
 * In production, POST to `/api/payments/create-checkout-session`, which validates
 * prices from PostgreSQL, calls the payment provider (Stripe / LemonSqueezy / Adyen),
 * and returns a hosted checkout URL. Fulfillment occurs strictly after webhook verification.
 */
export async function requestHostedCheckoutSession(
  _payload: HostedCheckoutSessionRequest
): Promise<HostedCheckoutSessionResponse> {
  return {
    providerConnected: false,
    errorCode: 'PAYMENT_PROVIDER_NOT_CONNECTED',
    message:
      'Live payment processing requires a connected server-side checkout endpoint (/api/payments/create-checkout-session) and verified merchant credentials.',
  };
}

export interface HostedSetupSessionResponse {
  providerConnected: boolean;
  setupUrl?: string;
  message: string;
}

/**
 * Hosted Card Tokenization Contract (Settings -> Payment Method):
 * Redirects the user to the payment provider's hosted setup portal (e.g. Stripe SetupIntent).
 * Your backend only receives and stores a safe paymentMethodId token + brand/last4.
 */
export async function requestHostedSetupSession(): Promise<HostedSetupSessionResponse> {
  return {
    providerConnected: false,
    message:
      'Connecting a live card requires a backend endpoint (/api/payments/create-setup-session) linked to your payment provider. Raw card numbers and CVVs are never entered in COMICVERSE.',
  };
}

/**
 * Merchant & Creator Payout Onboarding Contract:
 * Creators and platform owner (Jeelani2002) connect verified bank/payout accounts
 * through the payment provider's hosted merchant onboarding portal (e.g. Stripe Connect).
 */
export async function requestPayoutOnboardingLink(): Promise<HostedSetupSessionResponse> {
  return {
    providerConnected: false,
    message:
      'Payout destinations are configured through your payment provider’s verified merchant & Connect onboarding portal (/api/payouts/create-onboarding-link), not via raw card inputs.',
  };
}
