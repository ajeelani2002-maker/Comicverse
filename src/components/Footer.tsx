import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

export function Footer() {
  const { navigate, state } = useApp();

  return (
    <footer className="mt-20 border-t border-white/10 bg-[#09090F]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              Independent digital comic publishing, reading, and creator marketplace. Built for
              page-by-page storytelling and direct 50/50 creator revenue sharing.
            </p>
            <p className="text-xs text-slate-500">
              Platform Owner: <span className="text-slate-300 font-medium">{state.platformConfig.platformOwnerDisplayName}</span>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Discover</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/explore')} className="cursor-pointer hover:text-white">
                  Explore All Comics
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/marketplace')} className="cursor-pointer hover:text-white">
                  Digital Marketplace
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/membership/vip')} className="cursor-pointer hover:text-white">
                  VIP Membership
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/membership/pro')} className="cursor-pointer hover:text-white">
                  PRO Creator Plan
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Creators & Library</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/studio')} className="cursor-pointer hover:text-white">
                  Creator Studio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/library')} className="cursor-pointer hover:text-white">
                  My Library & History
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/purchases')} className="cursor-pointer hover:text-white">
                  Purchases & Invoices
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/notifications')} className="cursor-pointer hover:text-white">
                  Notifications
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Platform & Security</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <button type="button" onClick={() => navigate('/settings')} className="cursor-pointer hover:text-white">
                  Account Settings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/admin')} className="cursor-pointer hover:text-white">
                  Admin Dashboard
                </button>
              </li>
              <li className="pt-2 text-xs leading-relaxed text-slate-500">
                Prototype runs locally with IndexedDB PDF storage & localStorage demo records. No
                real payments are processed without a verified backend gateway.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>COMICVERSE Digital Publishing Ecosystem · 2026</span>
          <span>50% Creator · 50% Platform Accounting Standard</span>
        </div>
      </div>
    </footer>
  );
}
