import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  DollarSign,
  ShieldCheck,
  Star,
  Trash2,
  UserX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../services/paymentService';
import { ComicCategory } from '../types/database';

type AdminTab =
  | 'overview'
  | 'comics'
  | 'users'
  | 'applications'
  | 'pricing'
  | 'transactions'
  | 'reports';

export function AdminDashboardPage() {
  const {
    currentUser,
    state,
    navigate,
    adminRemoveComic,
    adminRestoreComic,
    adminToggleSuspendUser,
    adminReviewCreatorApp,
    adminToggleFeaturedComic,
    adminAddCategory,
    adminRemoveCategory,
    adminUpdatePricing,
    adminResolveReport,
    adminUpdateTransactionStatus,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [vipInput, setVipInput] = useState((state.platformConfig.vipMonthlyPriceCents / 100).toFixed(2));
  const [proInput, setProInput] = useState((state.platformConfig.proMonthlyPriceCents / 100).toFixed(2));
  const [ownerDisplay, setOwnerDisplay] = useState(state.platformConfig.platformOwnerDisplayName);
  const [newCategory, setNewCategory] = useState('');

  const metrics = useMemo(() => {
    const totalSalesCents = state.transactions
      .filter((t) => t.status !== 'REFUNDED' && t.status !== 'FAILED')
      .reduce((acc, t) => acc + t.grossAmountCents, 0);
    const platformRevenueCents = state.transactions
      .filter((t) => t.status !== 'REFUNDED' && t.status !== 'FAILED')
      .reduce((acc, t) => acc + t.platformShareCents, 0);
    const vipCount = state.users.filter((u) => u.membershipTier === 'VIP').length;
    const proCount = state.users.filter((u) => u.membershipTier === 'PRO').length;
    const openReports = state.reports.filter((r) => r.status === 'OPEN').length;

    return {
      totalUsers: state.users.length,
      totalComics: state.comics.length,
      totalCreators: state.creators.length,
      totalSalesCents,
      platformRevenueCents,
      vipCount,
      proCount,
      openReports,
    };
  }, [state]);

  if (!currentUser || currentUser.role !== 'ADMIN') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-white/10 bg-[#151521] p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#F5C542]" />
          <h1 className="mt-4 font-display text-3xl font-bold text-white">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            Admin access must be verified server-side via signed session roles rather than a hidden
            frontend password. To inspect the Admin Console in this local prototype, sign in with
            the owner demo account (<span className="font-mono-tabular text-white">Jeelani2002</span>)
            on the Login page.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-6 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const handlePricingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vipCents = Math.max(99, Math.round(parseFloat(vipInput || '9.99') * 100));
    const proCents = Math.max(99, Math.round(parseFloat(proInput || '24.99') * 100));
    adminUpdatePricing(vipCents, proCents, ownerDisplay);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Platform Owner Payout Display:{' '}
            <span className="font-semibold text-[#F5C542]">
              {state.platformConfig.platformOwnerDisplayName}
            </span>{' '}
            · Production admin authorization must be enforced on your backend server.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-lg border border-white/10 bg-[#151521] p-1">
          {(
            [
              ['overview', 'Overview'],
              ['comics', 'Comics & Featured'],
              ['users', 'Accounts'],
              ['applications', 'Creator Apps'],
              ['pricing', 'Pricing & Categories'],
              ['transactions', 'Transactions & Refunds'],
              ['reports', `Reports (${metrics.openReports})`],
            ] as [AdminTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                tab === key ? 'bg-[#8B5CF6] text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {[
          ['Users', metrics.totalUsers],
          ['Comics', metrics.totalComics],
          ['Creators', metrics.totalCreators],
          ['Gross Sales', formatCurrency(metrics.totalSalesCents)],
          ['Platform Rev', formatCurrency(metrics.platformRevenueCents)],
          ['VIP Subs', metrics.vipCount],
          ['PRO Subs', metrics.proCount],
          ['Open Reports', metrics.openReports],
        ].map(([label, val]) => (
          <div key={String(label)} className="rounded-xl border border-white/10 bg-[#151521] p-4">
            <p className="text-[11px] text-slate-400">{label}</p>
            <p className="mt-1.5 font-mono-tabular text-xl font-bold text-white">{val}</p>
          </div>
        ))}
      </div>

      {/* Tab Views */}
      <div className="mt-8">
        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#151521] p-6 space-y-3">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                <Database className="h-5 w-5 text-[#8B5CF6]" /> PostgreSQL & Payment Architecture
              </h2>
              <p className="text-xs leading-relaxed text-slate-300">
                This frontend prototype models all 14 database tables (Users, Comics, ComicPages,
                Purchases, Subscriptions, Creators, Reviews, Comments, Followers, Bookmarks,
                Notifications, Transactions, Payouts, Reports) in TypeScript with API client
                contracts ready for Express + PostgreSQL + private S3/R2 storage.
              </p>
              <div className="rounded-lg border border-white/10 bg-[#09090F] p-4 text-xs text-slate-300 space-y-1.5">
                <p>
                  <span className="font-semibold text-[#F5C542]">Owner Merchant Display:</span>{' '}
                  {state.platformConfig.platformOwnerDisplayName}
                </p>
                <p>
                  <span className="font-semibold text-white">Commission Rule:</span>{' '}
                  {state.platformConfig.commissionCreatorPct}% Creator /{' '}
                  {state.platformConfig.commissionPlatformPct}% COMICVERSE
                </p>
                <p>
                  <span className="font-semibold text-white">Payment Gateway:</span>{' '}
                  {state.platformConfig.paymentProviderName}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#151521] p-6 space-y-3">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                <AlertTriangle className="h-5 w-5 text-[#F5C542]" /> Security & Payout Safeguards
              </h2>
              <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                <li>
                  • Raw card numbers and CVVs are never collected or stored on COMICVERSE frontend
                  or backend servers.
                </li>
                <li>
                  • Paid PDF files must live in private object storage and stream only via
                  short-lived signed URLs after PostgreSQL entitlement verification.
                </li>
                <li>
                  • Actual payouts to creators and {state.platformConfig.platformOwnerDisplayName}{' '}
                  must be routed through verified merchant/Connect settings on your payment
                  provider.
                </li>
              </ul>
            </div>
          </div>
        )}

        {tab === 'comics' && (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#151521]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Creator</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {state.comics.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium text-white">{c.title}</td>
                    <td className="px-4 py-3 text-slate-300">{c.creatorUsername}</td>
                    <td className="px-4 py-3 text-slate-400">{c.category}</td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-300">{c.status}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => adminToggleFeaturedComic(c.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-xs ${
                          c.isFeatured
                            ? 'bg-[#F5C542]/20 text-[#F5C542]'
                            : 'bg-[#09090F] text-slate-400'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {c.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.status === 'PUBLISHED' ? (
                        <button
                          type="button"
                          onClick={() => adminRemoveComic(c.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded bg-rose-500/15 px-2.5 py-1 text-rose-300 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => adminRestoreComic(c.id)}
                          className="cursor-pointer rounded bg-emerald-500/15 px-2.5 py-1 text-emerald-300"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#151521]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="px-4 py-3">Username</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Membership</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {state.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-white">{u.username}</td>
                    <td className="px-4 py-3 text-slate-300">{u.role}</td>
                    <td className="px-4 py-3 text-[#F5C542]">{u.membershipTier}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {u.isSuspended ? 'SUSPENDED' : 'ACTIVE'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => adminToggleSuspendUser(u.id)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/10 bg-[#09090F] px-2.5 py-1 text-xs text-slate-200 hover:border-rose-400"
                        >
                          <UserX className="h-3 w-3" />
                          {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'applications' && (
          <div className="space-y-3">
            {state.creatorApplications.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#151521] p-8 text-center text-xs text-slate-400">
                No creator verification applications queued.
              </div>
            ) : (
              state.creatorApplications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#151521] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {app.username} · Sample: {app.sampleTitle}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{app.portfolioSummary}</p>
                    <p className="mt-1 font-mono-tabular text-[11px] text-[#F5C542]">
                      Status: {app.status}
                    </p>
                  </div>
                  {app.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => adminReviewCreatorApp(app.id, 'APPROVED')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => adminReviewCreatorApp(app.id, 'REJECTED')}
                        className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'pricing' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handlePricingSubmit}
              className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6"
            >
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-white">
                <DollarSign className="h-5 w-5 text-[#F5C542]" /> Membership Pricing & Owner Display
              </h2>
              <div>
                <label className="block text-xs text-slate-300">VIP Monthly Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.99"
                  value={vipInput}
                  onChange={(e) => setVipInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 font-mono-tabular text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">PRO Monthly Price (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.99"
                  value={proInput}
                  onChange={(e) => setProInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 font-mono-tabular text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300">
                  Platform Owner Payout Display Name
                </label>
                <input
                  type="text"
                  value={ownerDisplay}
                  onChange={(e) => setOwnerDisplay(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Configuration
              </button>
            </form>

            <div className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-6">
              <h2 className="font-display text-2xl font-bold text-white">Manage Categories</h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Add genre..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    adminAddCategory(newCategory);
                    setNewCategory('');
                  }}
                  className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add
                </button>
              </div>
              <div className="divide-y divide-white/10">
                {state.platformConfig.categories.map((cat) => (
                  <div key={cat} className="flex items-center justify-between py-2 text-xs">
                    <span className="text-slate-200">{cat}</span>
                    <button
                      type="button"
                      onClick={() => adminRemoveCategory(cat as ComicCategory)}
                      className="cursor-pointer text-rose-400 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'transactions' && (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#151521]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3 text-right">Gross</th>
                  <th className="px-4 py-3 text-right">Platform 50%</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Disputes / Refunds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {state.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 font-mono-tabular text-white">{t.invoiceNumber}</td>
                    <td className="px-4 py-3 text-slate-300">{t.username}</td>
                    <td className="px-4 py-3 text-slate-300">{t.itemTitle}</td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-white">
                      {formatCurrency(t.grossAmountCents)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular text-[#F5C542]">
                      {formatCurrency(t.platformShareCents)}
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-300">{t.status}</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => adminUpdateTransactionStatus(t.id, 'REFUNDED')}
                        className="cursor-pointer rounded bg-amber-500/15 px-2 py-1 text-amber-300"
                      >
                        Refund
                      </button>
                      <button
                        type="button"
                        onClick={() => adminUpdateTransactionStatus(t.id, 'DISPUTED')}
                        className="cursor-pointer rounded bg-rose-500/15 px-2 py-1 text-rose-300"
                      >
                        Dispute
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            {state.reports.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#151521] p-8 text-center text-xs text-slate-400">
                No content reports submitted.
              </div>
            ) : (
              state.reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#151521] p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {rep.targetType}: {rep.targetLabel}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">{rep.reason}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Reported by {rep.reporterUsername} · Status: {rep.status}
                    </p>
                  </div>
                  {rep.status === 'OPEN' && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => adminResolveReport(rep.id, 'RESOLVED_REMOVED')}
                        className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Remove Target
                      </button>
                      <button
                        type="button"
                        onClick={() => adminResolveReport(rep.id, 'DISMISSED')}
                        className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
