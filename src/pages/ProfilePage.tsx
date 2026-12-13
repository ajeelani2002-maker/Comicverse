import React, { useMemo, useState } from 'react';
import { Camera, Crown, PenTool } from 'lucide-react';
import { ComicCard } from '../components/ComicCard';
import { useApp } from '../context/AppContext';
import { ProfileTheme } from '../types/database';

export function ProfilePage() {
  const {
    currentUser,
    state,
    navigate,
    updateProfile,
    changeUsername,
    changePassword,
    pushToast,
  } = useApp();

  const [bio, setBio] = useState(currentUser?.bio || '');
  const [newUsername, setNewUsername] = useState(currentUser?.username || '');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [theme, setTheme] = useState<ProfileTheme>(currentUser?.profileTheme || 'obsidian');

  const purchasedComics = useMemo(() => {
    if (!currentUser) return [];
    const ids = new Set(
      state.purchases
        .filter((p) => p.userId === currentUser.id && p.status !== 'REFUNDED')
        .map((p) => p.comicId)
    );
    return state.comics.filter((c) => ids.has(c.id));
  }, [currentUser, state.purchases, state.comics]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Sign In Required</h1>
        <p className="mt-2 text-sm text-slate-400">Sign in to manage your profile and library.</p>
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

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please choose an image file for your profile picture.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ bio, profileTheme: theme });
  };

  const handleUsernameUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changeUsername(newUsername);
    if (!res.ok && res.error) pushToast(res.error, 'error');
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changePassword(currentPw, newPw);
    if (res.ok) {
      setCurrentPw('');
      setNewPw('');
    } else if (res.error) {
      pushToast(res.error, 'error');
    }
  };

  const themeBannerColors: Record<ProfileTheme, string> = {
    obsidian: 'from-[#151521] to-[#09090F]',
    'royal-violet': 'from-[#3B1D7A]/70 to-[#151521]',
    'gilded-gold': 'from-[#61470E]/60 to-[#151521]',
    'crimson-ink': 'from-[#63182B]/60 to-[#151521]',
  };

  const isVipOrPro = currentUser.membershipTier === 'VIP' || currentUser.membershipTier === 'PRO';

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Profile Header Banner */}
      <div
        className={`rounded-2xl border border-white/10 bg-gradient-to-r p-6 sm:p-8 ${
          themeBannerColors[currentUser.profileTheme]
        }`}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-[#09090F]">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-display text-2xl font-bold text-[#8B5CF6]">
                  {currentUser.username.slice(0, 2).toUpperCase()}
                </div>
              )}
              <label className="absolute bottom-1 right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-[#09090F]/90 text-white hover:bg-[#8B5CF6]">
                <Camera className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  aria-label="Upload profile picture"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-3xl font-bold text-white">
                  {currentUser.username}
                </h1>
                {isVipOrPro && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F5C542]">
                    <Crown className="h-4 w-4" />
                    {currentUser.membershipTier}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Role: {currentUser.role} · Member since{' '}
                {new Date(currentUser.createdAt).toLocaleDateString()}
              </p>
              {currentUser.membershipExpiresAt && (
                <p className="mt-0.5 text-xs text-[#F5C542]">
                  {currentUser.membershipTier} active until{' '}
                  {new Date(currentUser.membershipExpiresAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/studio')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED]"
            >
              <PenTool className="h-4 w-4" />
              Creator Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('/membership/vip')}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5C542]/40 bg-[#09090F]/70 px-4 py-2 text-xs font-semibold text-[#F5C542]"
            >
              <Crown className="h-4 w-4" />
              Manage Membership
            </button>
          </div>
        </div>
      </div>

      {/* Edit Controls */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-5"
        >
          <h2 className="font-display text-xl font-bold text-white">Profile & Theme</h2>
          <div>
            <label className="block text-xs font-medium text-slate-300">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] p-3 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Profile Theme {!isVipOrPro && '(VIP/PRO unlocks premium themes)'}
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as ProfileTheme)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            >
              <option value="obsidian">Obsidian Default</option>
              <option value="royal-violet" disabled={!isVipOrPro}>
                Royal Violet (VIP/PRO)
              </option>
              <option value="gilded-gold" disabled={!isVipOrPro}>
                Gilded Gold (VIP/PRO)
              </option>
              <option value="crimson-ink" disabled={currentUser.membershipTier !== 'PRO'}>
                Crimson Ink (PRO)
              </option>
            </select>
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7C3AED]"
          >
            Save Profile
          </button>
        </form>

        <form
          onSubmit={handleUsernameUpdate}
          className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-5"
        >
          <h2 className="font-display text-xl font-bold text-white">Change Username</h2>
          <div>
            <label className="block text-xs font-medium text-slate-300">New Username</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2.5 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-white/15 bg-[#09090F] px-4 py-2 text-xs font-semibold text-white hover:border-[#8B5CF6]"
          >
            Update Username
          </button>
        </form>

        <form
          onSubmit={handlePasswordUpdate}
          className="space-y-4 rounded-xl border border-white/10 bg-[#151521] p-5"
        >
          <h2 className="font-display text-xl font-bold text-white">Change Password</h2>
          <div>
            <label className="block text-xs font-medium text-slate-300">Current Password</label>
            <input
              type="password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300">New Password</label>
            <input
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3 py-2 text-xs text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-white/15 bg-[#09090F] px-4 py-2 text-xs font-semibold text-white hover:border-[#8B5CF6]"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Purchased Comics */}
      <section className="mt-12">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-2xl font-bold text-white">Your Purchased Comics</h2>
          <button
            type="button"
            onClick={() => navigate('/purchases')}
            className="cursor-pointer text-xs font-medium text-[#8B5CF6] hover:underline"
          >
            View Invoices
          </button>
        </div>

        {purchasedComics.length === 0 ? (
          <div className="mt-5 rounded-xl border border-white/10 bg-[#151521] p-8 text-center">
            <p className="text-sm text-slate-300">You have not unlocked any paid marketplace comics yet.</p>
            <button
              type="button"
              onClick={() => navigate('/marketplace')}
              className="mt-3 cursor-pointer rounded-lg bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
            >
              Browse Marketplace
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {purchasedComics.map((c) => (
              <ComicCard key={c.id} comic={c} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
