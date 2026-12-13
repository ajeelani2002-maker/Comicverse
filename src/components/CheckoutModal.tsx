import { useEffect, useState } from 'react';
import { AlertTriangle, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { launchGooglePaySheet, loadGooglePayScript } from '../services/googlePayService';
import {
  calculateCommissionSplit,
  formatCurrency,
  requestHostedCheckoutSession,
} from '../services/paymentService';

export function CheckoutModal() {
  const { checkoutTarget, closeCheckout, executeSandboxUnlock, state, navigate } = useApp();
  const [providerMsg, setProviderMsg] = useState<string | null>(null);
  const [googlePayMsg, setGooglePayMsg] = useState<string | null>(null);
  const [checkingProvider, setCheckingProvider] = useState(false);
  const [launchingGooglePay, setLaunchingGooglePay] = useState(false);

  useEffect(() => {
    if (checkoutTarget) {
      setProviderMsg(null);
      setGooglePayMsg(null);
      loadGooglePayScript().catch(() => {});
    }
  }, [checkoutTarget]);

  if (!checkoutTarget) return null;

  const isSubscription = checkoutTarget.itemType !== 'COMIC';
  const split = calculateCommissionSplit(checkoutTarget.priceCents, isSubscription);

  const handleGooglePay = async () => {
    setLaunchingGooglePay(true);
    setGooglePayMsg(null);
    const res = await launchGooglePaySheet({
      itemTitle: checkoutTarget.title,
      priceCents: checkoutTarget.priceCents,
      isSubscription,
      creatorUsername: checkoutTarget.creatorUsername,
      platformOwnerName: state.platformConfig.platformOwnerDisplayName,
    });
    setLaunchingGooglePay(false);
    setGooglePayMsg(res.message);
  };

  const handleRequestHostedCheckout = async () => {
    setCheckingProvider(true);
    const res = await requestHostedCheckoutSession({
      userId: state.activeSessionUserId || 'guest',
      itemType: checkoutTarget.itemType,
      itemId: checkoutTarget.itemId,
      idempotencyKey: `preview_${Date.now()}`,
      successUrl: `${window.location.origin}/#/purchases`,
      cancelUrl: window.location.href,
    });
    setCheckingProvider(false);
    setProviderMsg(res.message);
  };

  const handleSandboxUnlock = () => {
    const res = executeSandboxUnlock(checkoutTarget);
    if (res.ok && checkoutTarget.itemType === 'COMIC') {
      navigate(`/comic/${checkoutTarget.itemId}`);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-white/15 bg-[#151521] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 id="checkout-modal-title" className="font-display text-2xl font-bold text-white">
              Checkout & Revenue Split
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Google Pay / Hosted Checkout · No raw card numbers collected.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close checkout dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-white/10 bg-[#09090F] p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">{checkoutTarget.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{checkoutTarget.subtitle}</p>
              </div>
              <span className="font-mono-tabular text-lg font-semibold text-[#F5C542]">
                {formatCurrency(split.grossCents)}
              </span>
            </div>

            {!isSubscription ? (
              <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Comic Owner Share (50% — {checkoutTarget.creatorUsername})</span>
                  <span className="font-mono-tabular">{formatCurrency(split.creatorShareCents)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>
                    Platform Owner Share (50% — {state.platformConfig.platformOwnerDisplayName})
                  </span>
                  <span className="font-mono-tabular">{formatCurrency(split.platformShareCents)}</span>
                </div>
              </div>
            ) : (
              <div className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400">
                Platform Membership · 100% allocated to{' '}
                <span className="font-semibold text-white">
                  {state.platformConfig.platformOwnerDisplayName}
                </span>{' '}
                via verified payment provider payout settings.
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#F5C542]/30 bg-[#F5C542]/10 p-3.5 text-xs leading-relaxed text-amber-100">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" />
              <div>
                <p className="font-semibold text-[#F5C542]">
                  Google Pay Gateway & Backend Required for Real Charges
                </p>
                <p className="mt-1 text-amber-100/90">
                  Google Pay opens in TEST mode when supported by your browser. Real money
                  charging and 50/50 payouts to the comic creator and{' '}
                  {state.platformConfig.platformOwnerDisplayName} require connecting your backend
                  gateway endpoint (`/api/payments/google-pay`).
                </p>
              </div>
            </div>
          </div>

          {googlePayMsg && (
            <div className="rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 p-3 text-xs leading-relaxed text-slate-100">
              {googlePayMsg}
            </div>
          )}

          {providerMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {providerMsg}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            {/* Official Google Pay Launch Button */}
            <button
              type="button"
              disabled={launchingGooglePay}
              onClick={handleGooglePay}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-[#09090F] transition-colors hover:bg-slate-200 disabled:opacity-50"
            >
              <Smartphone className="h-4 w-4" />
              {launchingGooglePay ? 'Opening Google Pay...' : 'Buy with Google Pay (TEST Sheet)'}
            </button>

            <button
              type="button"
              disabled={checkingProvider}
              onClick={handleRequestHostedCheckout}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {checkingProvider
                ? 'Checking Server Checkout Endpoint...'
                : 'Proceed to Hosted Checkout (Production Endpoint)'}
            </button>

            <button
              type="button"
              onClick={handleSandboxUnlock}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#09090F] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#F5C542]/60 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4 text-[#F5C542]" />
              Record Prototype Sandbox Unlock (No Real Payment Charged)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
