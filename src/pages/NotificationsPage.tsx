import { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Notification } from '../types/database';

export function NotificationsPage() {
  const { currentUser, state, navigate, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<'ALL' | Notification['type']>('ALL');

  const items = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications.filter(
      (n) => n.userId === currentUser.id && (filter === 'ALL' || n.type === filter)
    );
  }, [currentUser, state.notifications, filter]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Notifications</h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in to receive alerts on creator uploads, followers, purchases, and VIP updates.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 cursor-pointer rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 font-display text-4xl font-bold text-white">
            <Bell className="h-7 w-7 text-[#8B5CF6]" /> Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Updates for new uploads, followers, purchases, and VIP membership releases.
          </p>
        </div>

        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#151521] px-3.5 py-2 text-xs font-medium text-white hover:border-[#8B5CF6]"
        >
          <CheckCheck className="h-4 w-4" /> Mark All Read
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {(
          [
            ['ALL', 'All'],
            ['NEW_UPLOAD', 'New Uploads'],
            ['NEW_FOLLOWER', 'Followers'],
            ['PURCHASE', 'Purchases'],
            ['VIP_UPDATE', 'VIP Updates'],
          ] as ['ALL' | Notification['type'], string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === key
                ? 'bg-[#8B5CF6] text-white'
                : 'bg-[#151521] text-slate-300 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#151521] p-10 text-center text-sm text-slate-400">
            No notifications in this category.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                if (n.linkRoute) navigate(n.linkRoute);
              }}
              className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                n.isRead
                  ? 'border-white/10 bg-[#151521]/60 text-slate-300'
                  : 'border-[#8B5CF6]/50 bg-[#151521] text-white'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{n.message}</p>
                </div>
                <span className="shrink-0 font-mono-tabular text-[11px] text-slate-500">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
