import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookMarked,
  ChevronDown,
  CreditCard,
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  PenTool,
  Settings,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

export function Navbar() {
  const { route, navigate, currentUser, state, logout } = useApp();
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const unreadCount = currentUser
    ? state.notifications.filter((n) => n.userId === currentUser.id && !n.isRead).length
    : 0;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Explore', path: '/explore' },
    { label: 'Marketplace', path: '/marketplace' },
    { label: 'Studio', path: '/studio' },
    { label: 'VIP & PRO', path: '/membership/vip' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return route === '/';
    if (path.startsWith('/membership')) return route.startsWith('/membership');
    return route.startsWith(path);
  };

  const handleNav = (path: string) => {
    setAccountOpen(false);
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090F]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8B5CF6]"
          aria-label="COMICVERSE Home"
        >
          <Logo />
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 ${
                isActive(item.path)
                  ? 'text-white border-b-2 border-[#8B5CF6]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary Action / Account Menu */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 bg-[#151521] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:border-[#8B5CF6]/60 whitespace-nowrap shrink-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded bg-[#8B5CF6]/20 text-xs font-semibold text-[#8B5CF6]">
                  {currentUser.username.slice(0, 2).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{currentUser.username}</span>
                {currentUser.membershipTier !== 'FREE' && (
                  <Crown
                    className="h-3.5 w-3.5 text-[#F5C542] shrink-0"
                    aria-label={`${currentUser.membershipTier} Member`}
                  />
                )}
                {unreadCount > 0 && (
                  <span className="font-mono-tabular text-xs text-[#F5C542]">({unreadCount})</span>
                )}
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-white/10 bg-[#151521] p-2 shadow-2xl">
                  <div className="border-b border-white/10 px-3 py-2.5">
                    <p className="text-sm font-semibold text-white truncate">{currentUser.username}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {currentUser.membershipTier} Tier · {currentUser.role}
                    </p>
                  </div>

                  <div className="py-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => handleNav('/profile')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <UserIcon className="h-4 w-4 text-slate-400" /> User Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/library')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <BookMarked className="h-4 w-4 text-slate-400" /> My Library
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/studio')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <PenTool className="h-4 w-4 text-slate-400" /> Creator Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/purchases')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <CreditCard className="h-4 w-4 text-slate-400" /> Purchases & Invoices
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/notifications')}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <span className="flex items-center gap-2.5">
                        <Bell className="h-4 w-4 text-slate-400" /> Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="font-mono-tabular text-xs font-semibold text-[#F5C542]">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/membership/pro')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <Crown className="h-4 w-4 text-[#F5C542]" /> PRO Membership
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/settings')}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/5"
                    >
                      <Settings className="h-4 w-4 text-slate-400" /> Settings
                    </button>
                    {currentUser.role === 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleNav('/admin')}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#F5C542] hover:bg-white/5"
                      >
                        <ShieldCheck className="h-4 w-4" /> Admin Dashboard
                      </button>
                    )}
                    {currentUser.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleNav('/admin')}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-slate-400 hover:bg-white/5"
                      >
                        <LayoutDashboard className="h-4 w-4" /> Admin Console
                      </button>
                    )}
                  </div>

                  <div className="border-t border-white/10 pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-rose-400 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED] whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-slate-200 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#09090F] px-4 py-4 md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  isActive(item.path)
                    ? 'bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/50'
                    : 'bg-[#151521] text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNav('/membership/pro')}
              className="rounded-lg bg-[#151521] px-3 py-2.5 text-left text-sm font-medium text-[#F5C542]"
            >
              PRO Tier
            </button>
            {!currentUser && (
              <button
                type="button"
                onClick={() => handleNav('/register')}
                className="rounded-lg bg-[#151521] px-3 py-2.5 text-left text-sm font-medium text-slate-200"
              >
                Create Account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
