import { Check, Crown, Shield, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';

export function MembershipPage({ focusTier = 'VIP' }: { focusTier?: 'VIP' | 'PRO' }) {
  const { state, currentUser, navigate, openCheckout, toggleSubscriptionAutoRenew } = useApp();
  const { vipMonthlyPriceCents, proMonthlyPriceCents } = state.platformConfig;

  const userActiveSub = currentUser
    ? state.subscriptions.find(
        (s) => s.userId === currentUser.id && (s.status === 'ACTIVE' || s.status === 'SANDBOX_DEMO')
      )
    : undefined;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">
            {focusTier === 'PRO' ? 'PRO Creator & Collector Membership' : 'VIP Membership'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
            Choose the tier built for your reading and publishing goals. Membership prices are
            dynamically configured by the platform administrator.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#151521] p-1">
          <button
            type="button"
            onClick={() => navigate('/membership/vip')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              focusTier === 'VIP' ? 'bg-[#F5C542] text-[#09090F]' : 'text-slate-300 hover:text-white'
            }`}
          >
            VIP Plan
          </button>
          <button
            type="button"
            onClick={() => navigate('/membership/pro')}
            className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              focusTier === 'PRO' ? 'bg-[#8B5CF6] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            PRO Plan
          </button>
        </div>
      </div>

      {/* Current Membership Status Panel */}
      {currentUser && (
        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#151521] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Current Account Status</p>
            <p className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-white">
              {currentUser.membershipTier !== 'FREE' && (
                <Crown className="h-5 w-5 text-[#F5C542]" />
              )}
              {currentUser.membershipTier} Membership
            </p>
            {currentUser.membershipExpiresAt ? (
              <p className="mt-0.5 text-xs text-slate-300">
                Active through{' '}
                <span className="font-mono-tabular text-[#F5C542]">
                  {new Date(currentUser.membershipExpiresAt).toLocaleDateString()}
                </span>
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-400">
                Free reader tier · Upgrade anytime for VIP exclusives or PRO creator analytics.
              </p>
            )}
          </div>

          {userActiveSub && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleSubscriptionAutoRenew(userActiveSub.id)}
                className="cursor-pointer rounded-lg border border-white/15 bg-[#09090F] px-4 py-2 text-xs font-medium text-white hover:border-[#8B5CF6]"
              >
                Auto-Renewal: {userActiveSub.autoRenew ? 'Enabled' : 'Paused'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Three Tier Comparison Cards */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* FREE Tier */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#151521] p-6">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">FREE</h2>
              <Shield className="h-5 w-5 text-slate-400" />
            </div>
            <p className="mt-1 text-xs text-slate-400">For everyday comic discovery</p>
            <p className="mt-5 font-mono-tabular text-3xl font-bold text-white">$0.00</p>
            <p className="text-xs text-slate-500">Included with registration</p>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
              {[
                'Read all free comics in the catalog',
                'Create a reader & creator account',
                'Follow creators and build reading lists',
                'Page-by-page PDF reader & bookmarks',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            {currentUser ? (
              <span className="block text-center text-xs font-medium text-slate-400">
                {currentUser.membershipTier === 'FREE' ? 'Your Current Plan' : 'Included in Tier'}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/register')}
                className="w-full cursor-pointer rounded-lg border border-white/15 bg-[#09090F] py-2.5 text-sm font-semibold text-white hover:border-[#8B5CF6]"
              >
                Create Free Account
              </button>
            )}
          </div>
        </div>

        {/* VIP Tier */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-6 ${
            focusTier === 'VIP'
              ? 'border-[#F5C542] bg-[#151521] shadow-2xl'
              : 'border-white/10 bg-[#151521]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#F5C542]">VIP</h2>
              <Crown className="h-5 w-5 text-[#F5C542]" />
            </div>
            <p className="mt-1 text-xs text-slate-300">For dedicated readers & collectors</p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-mono-tabular text-3xl font-bold text-white">
                {formatCurrency(vipMonthlyPriceCents)}
              </span>
              <span className="text-xs text-slate-400">/ month</span>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
              {[
                'Access all VIP-exclusive comic releases',
                'Gold VIP profile badge',
                'Special Royal Violet & Gilded profile themes',
                'Exclusive curated collections',
                'Advanced reading customization',
                'Early access to selected new releases',
                'Ad-free reading experience',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            {currentUser?.membershipTier === 'VIP' ? (
              <button
                type="button"
                onClick={() =>
                  openCheckout({
                    itemType: 'VIP_SUBSCRIPTION',
                    itemId: 'tier_vip_monthly',
                    title: 'COMICVERSE VIP Renewal (1 Month)',
                    subtitle: 'Extend your Gold VIP badge and vault access',
                    priceCents: vipMonthlyPriceCents,
                  })
                }
                className="w-full cursor-pointer rounded-lg border border-[#F5C542] bg-[#09090F] py-2.5 text-sm font-bold text-[#F5C542]"
              >
                Renew VIP · {formatCurrency(vipMonthlyPriceCents)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openCheckout({
                    itemType: 'VIP_SUBSCRIPTION',
                    itemId: 'tier_vip_monthly',
                    title: 'COMICVERSE VIP Membership (Monthly)',
                    subtitle: 'VIP Exclusive Comics, Gold Badge, No Ads',
                    priceCents: vipMonthlyPriceCents,
                  })
                }
                className="w-full cursor-pointer rounded-lg bg-[#F5C542] py-2.5 text-sm font-bold text-[#09090F] hover:bg-[#e5b532]"
              >
                Upgrade to VIP
              </button>
            )}
          </div>
        </div>

        {/* PRO Tier */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-6 ${
            focusTier === 'PRO'
              ? 'border-[#8B5CF6] bg-[#151521] shadow-2xl'
              : 'border-white/10 bg-[#151521]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#8B5CF6]">PRO</h2>
              <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
            </div>
            <p className="mt-1 text-xs text-slate-300">For professional creators & superfans</p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="font-mono-tabular text-3xl font-bold text-white">
                {formatCurrency(proMonthlyPriceCents)}
              </span>
              <span className="text-xs text-slate-400">/ month</span>
            </div>

            <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
              {[
                'Everything included in VIP',
                'Premium creator sales & audience analytics',
                'Advanced profile customization & Crimson Ink theme',
                'Exclusive PRO creator badge',
                'Advanced publishing & edition tools',
                'Priority content moderation & review queue',
                'Premium Director Editions & collections',
                'Early access to upcoming platform features',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={() =>
                openCheckout({
                  itemType: 'PRO_SUBSCRIPTION',
                  itemId: 'tier_pro_monthly',
                  title:
                    currentUser?.membershipTier === 'PRO'
                      ? 'COMICVERSE PRO Renewal (1 Month)'
                      : 'COMICVERSE PRO Membership (Monthly)',
                  subtitle: 'Full VIP Vault + PRO Creator Analytics & Priority Review',
                  priceCents: proMonthlyPriceCents,
                })
              }
              className="w-full cursor-pointer rounded-lg bg-[#8B5CF6] py-2.5 text-sm font-semibold text-white hover:bg-[#7C3AED]"
            >
              {currentUser?.membershipTier === 'PRO'
                ? `Renew PRO · ${formatCurrency(proMonthlyPriceCents)}`
                : 'Upgrade to PRO'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
