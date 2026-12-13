import { useState } from 'react';
import {
  Building2,
  CreditCard,
  ExternalLink,
  Lock,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  requestHostedSetupSession,
  requestPayoutOnboardingLink,
} from '../services/paymentService';

export function SettingsPage() {
  const {
    state,
    currentUser,
    updateReaderSettings,
    addSandboxTokenizedMethod,
    removeTokenizedMethod,
    resetPrototypeData,
    navigate,
    pushToast,
  } = useApp();

  const [setupFeedback, setSetupFeedback] = useState<string | null>(null);
  const [payoutFeedback, setPayoutFeedback] = useState<string | null>(null);
  const [loadingSetup, setLoadingSetup] = useState(false);
  const [loadingPayout, setLoadingPayout] = useState(false);

  const userTokens = currentUser
    ? state.tokenizedPaymentMethods.filter((m) => m.userId === currentUser.id)
    : [];

  const handleHostedSetup = async () => {
    if (!currentUser) {
      pushToast('Please sign in first to connect a payment method.', 'info');
      navigate('/login');
      return;
    }
    setLoadingSetup(true);
    const res = await requestHostedSetupSession();
    setLoadingSetup(false);
    setSetupFeedback(res.message);
  };

  const handlePayoutOnboarding = async () => {
    if (!currentUser) {
      pushToast('Please sign in first to manage payout settings.', 'info');
      navigate('/login');
      return;
    }
    setLoadingPayout(true);
    const res = await requestPayoutOnboardingLink();
    setLoadingPayout(false);
    setPayoutFeedback(res.message);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="font-display text-4xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Customize comic reader behavior, payment tokenization, payouts, and prototype data.
        </p>
      </div>

      {/* Payment Method & Payout Connection (Hosted Tokenization Only) */}
      <section className="space-y-6 rounded-xl border border-white/10 bg-[#151521] p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
              <CreditCard className="h-5 w-5 text-[#8B5CF6]" />
              Payment Method & Payout Connection
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              COMICVERSE never collects or stores raw credit card numbers or CVVs. Payment
              methods are tokenized on your payment provider’s hosted portal, and payouts settle
              through verified merchant settings.
            </p>
          </div>
          <Lock className="h-5 w-5 shrink-0 text-[#F5C542]" aria-hidden="true" />
        </div>

        {/* Reader / Buyer Hosted Tokenization */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Saved Payment Methods (Tokenized)</h3>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {userTokens.length} connected
            </span>
          </div>

          {userTokens.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-[#09090F] p-4 text-xs text-slate-400">
              No payment method connected. Use the hosted setup flow below once your backend
              payment provider is linked, or preview a sandbox token record.
            </div>
          ) : (
            <div className="space-y-2">
              {userTokens.map((pm) => (
                <div
                  key={pm.id}
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-[#09090F] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {pm.brand} · <span className="font-mono-tabular">•••• {pm.last4}</span>
                    </p>
                    <p className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">
                      Token: {pm.tokenId} · Status: {pm.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTokenizedMethod(pm.id)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-rose-300 hover:bg-rose-500/10"
                    aria-label="Remove payment token"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {setupFeedback && (
            <div className="rounded-lg border border-[#F5C542]/40 bg-[#F5C542]/10 p-3 text-xs text-amber-100">
              {setupFeedback}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              disabled={loadingSetup}
              onClick={handleHostedSetup}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED] disabled:opacity-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {loadingSetup ? 'Checking Setup Endpoint...' : 'Connect Payment Method (Hosted Setup)'}
            </button>
            <button
              type="button"
              onClick={addSandboxTokenizedMethod}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#09090F] px-4 py-2 text-xs font-medium text-slate-200 hover:border-[#F5C542]/60"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5C542]" />
              Preview Sandbox Token (No Card Input)
            </button>
          </div>
        </div>

        {/* Creator & Platform Owner Payout Destination */}
        <div className="space-y-3 border-t border-white/10 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <Building2 className="h-4 w-4 text-[#F5C542]" />
                Payout Destination (Creators & Platform Owner)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Platform Owner Display:{' '}
                <span className="font-semibold text-white">
                  {state.platformConfig.platformOwnerDisplayName}
                </span>{' '}
                (100% of VIP/PRO memberships · 50% of comic sales). Actual bank/debit payouts are
                verified and routed via your payment provider’s Connect & Merchant Portal.
              </p>
            </div>
          </div>

          {payoutFeedback && (
            <div className="rounded-lg border border-[#F5C542]/40 bg-[#F5C542]/10 p-3 text-xs text-amber-100">
              {payoutFeedback}
            </div>
          )}

          <button
            type="button"
            disabled={loadingPayout}
            onClick={handlePayoutOnboarding}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5C542]/50 bg-[#09090F] px-4 py-2 text-xs font-semibold text-[#F5C542] hover:bg-[#F5C542]/10 disabled:opacity-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {loadingPayout ? 'Checking Onboarding Endpoint...' : 'Configure Verified Payout Account'}
          </button>
        </div>
      </section>

      {/* Reader Preferences */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6">
        <h2 className="font-display text-2xl font-bold text-white">Comic Reader Preferences</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-300">Default Zoom Level</label>
            <select
              value={state.readerSettings.defaultZoom}
              onChange={(e) => {
                updateReaderSettings({ defaultZoom: Number(e.target.value) });
                pushToast('Default reader zoom saved.', 'success');
              }}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white"
            >
              <option value={0.85}>85%</option>
              <option value={1}>100% (Standard)</option>
              <option value={1.15}>115%</option>
              <option value={1.3}>130%</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">Default Fit Mode</label>
            <select
              value={state.readerSettings.fitMode}
              onChange={(e) => {
                updateReaderSettings({ fitMode: e.target.value as 'width' | 'page' });
                pushToast('Reader fit mode updated.', 'success');
              }}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-sm text-white"
            >
              <option value="width">Fit Width</option>
              <option value="page">Fit Full Page</option>
            </select>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6">
        <h2 className="font-display text-2xl font-bold text-white">Notifications</h2>
        <label className="flex cursor-pointer items-center justify-between text-sm text-slate-200">
          <span>Creator new comic upload alerts</span>
          <input
            type="checkbox"
            checked={state.readerSettings.uploadAlerts}
            onChange={(e) => updateReaderSettings({ uploadAlerts: e.target.checked })}
            className="h-4 w-4 accent-[#8B5CF6]"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between text-sm text-slate-200">
          <span>Purchase & VIP membership notices</span>
          <input
            type="checkbox"
            checked={state.readerSettings.emailAlerts}
            onChange={(e) => updateReaderSettings({ emailAlerts: e.target.checked })}
            className="h-4 w-4 accent-[#8B5CF6]"
          />
        </label>
      </section>

      {/* Account & Prototype Reset */}
      <section className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6">
        <h2 className="font-display text-2xl font-bold text-white">Account & Prototype Storage</h2>
        <p className="text-xs leading-relaxed text-slate-400">
          {currentUser
            ? `Signed in as ${currentUser.username} (${currentUser.role}). Edit username, password, or avatar from your Profile page.`
            : 'Not signed in.'}
        </p>
        <div className="flex flex-wrap gap-3">
          {currentUser && (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
            >
              Open Profile Security
            </button>
          )}
          <button
            type="button"
            onClick={resetPrototypeData}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-rose-500/40 bg-[#09090F] px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Prototype Demo Data
          </button>
        </div>
      </section>
    </div>
  );
}
