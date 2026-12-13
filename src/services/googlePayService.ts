import { calculateCommissionSplit } from './paymentService';

interface GooglePaymentsClient {
  isReadyToPay(request: Record<string, unknown>): Promise<{ result: boolean }>;
  loadPaymentData(request: Record<string, unknown>): Promise<{
    paymentMethodData?: {
      description?: string;
      tokenizationData?: {
        type: string;
        token: string;
      };
    };
  }>;
}

declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (config: { environment: 'TEST' | 'PRODUCTION' }) => GooglePaymentsClient;
        };
      };
    };
  }
}

let googlePayScriptPromise: Promise<boolean> | null = null;

export function loadGooglePayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.google?.payments?.api?.PaymentsClient) return Promise.resolve(true);

  if (!googlePayScriptPromise) {
    googlePayScriptPromise = new Promise<boolean>((resolve) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://pay.google.com/gp/p/js/pay.js"]'
      );
      if (existing) {
        existing.addEventListener('load', () => resolve(true));
        existing.addEventListener('error', () => resolve(false));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://pay.google.com/gp/p/js/pay.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }
  return googlePayScriptPromise;
}

export interface GooglePayLaunchInput {
  itemTitle: string;
  priceCents: number;
  isSubscription: boolean;
  creatorUsername?: string;
  platformOwnerName: string;
}

export interface GooglePayLaunchResult {
  status: 'TOKEN_RECEIVED_NEEDS_SERVER' | 'CANCELLED' | 'UNAVAILABLE';
  message: string;
  cardDescription?: string;
}

/**
 * Launches the Google Pay Web payment sheet in TEST environment.
 * Note: Google Pay provides an encrypted payment token; charging the card and
 * settling the 50% Creator / 50% Jeelani2002 split requires a verified backend
 * payment gateway (/api/payments/google-pay).
 */
export async function launchGooglePaySheet(
  input: GooglePayLaunchInput
): Promise<GooglePayLaunchResult> {
  const loaded = await loadGooglePayScript();
  const PaymentsClient = window.google?.payments?.api?.PaymentsClient;

  if (!loaded || !PaymentsClient) {
    return {
      status: 'UNAVAILABLE',
      message:
        'Google Pay Web SDK could not be loaded in this environment. Check network access or use a non-sandboxed browser tab.',
    };
  }

  const client = new PaymentsClient({ environment: 'TEST' });

  const baseCardPaymentMethod = {
    type: 'CARD',
    parameters: {
      allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
      allowedCardNetworks: ['AMEX', 'DISCOVER', 'MASTERCARD', 'VISA'],
    },
  };

  try {
    const ready = await client.isReadyToPay({
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [baseCardPaymentMethod],
    });

    if (!ready.result) {
      return {
        status: 'UNAVAILABLE',
        message: 'Google Pay is not available in this browser or embedded preview frame.',
      };
    }

    const split = calculateCommissionSplit(input.priceCents, input.isSubscription);
    const totalPrice = (split.grossCents / 100).toFixed(2);

    const displayItems = input.isSubscription
      ? [
          {
            label: `Platform Membership (${input.platformOwnerName})`,
            type: 'LINE_ITEM',
            price: totalPrice,
          },
        ]
      : [
          {
            label: `Creator Share 50% (${input.creatorUsername || 'Creator'})`,
            type: 'LINE_ITEM',
            price: (split.creatorShareCents / 100).toFixed(2),
          },
          {
            label: `COMICVERSE 50% (${input.platformOwnerName})`,
            type: 'LINE_ITEM',
            price: (split.platformShareCents / 100).toFixed(2),
          },
        ];

    const paymentDataRequest = {
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [
        {
          ...baseCardPaymentMethod,
          tokenizationSpecification: {
            type: 'PAYMENT_GATEWAY',
            parameters: {
              gateway: 'example',
              gatewayMerchantId: 'exampleGatewayMerchantId',
            },
          },
        },
      ],
      merchantInfo: {
        merchantName: `COMICVERSE (${input.platformOwnerName})`,
      },
      transactionInfo: {
        totalPriceStatus: 'FINAL',
        totalPriceLabel: input.itemTitle,
        totalPrice,
        currencyCode: 'USD',
        countryCode: 'US',
        displayItems,
      },
    };

    const paymentData = await client.loadPaymentData(paymentDataRequest);
    const hasToken = Boolean(paymentData?.paymentMethodData?.tokenizationData?.token);

    if (!hasToken) {
      return {
        status: 'UNAVAILABLE',
        message: 'Google Pay did not return a payment token.',
      };
    }

    return {
      status: 'TOKEN_RECEIVED_NEEDS_SERVER',
      cardDescription: paymentData.paymentMethodData?.description,
      message: `Google Pay sheet completed in TEST mode (${
        paymentData.paymentMethodData?.description || 'Test Card'
      }). Live settlement of the 50/50 split (${
        input.isSubscription ? '100%' : '50%'
      } to ${input.platformOwnerName}) requires connecting your backend payment endpoint (/api/payments/google-pay). No real money was charged.`,
    };
  } catch (err: unknown) {
    const e = err as { statusCode?: string; message?: string };
    if (e?.statusCode === 'CANCELED') {
      return {
        status: 'CANCELLED',
        message: 'Google Pay sheet was closed before completing selection.',
      };
    }
    return {
      status: 'UNAVAILABLE',
      message:
        e?.message ||
        'Google Pay could not open inside this embedded preview iframe (browser payment permissions may block PaymentRequest in third-party iframes).',
    };
  }
}
