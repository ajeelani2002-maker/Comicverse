import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function RegisterPage() {
  const { register, navigate } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = register(username, password, confirmPassword);
    if (res.ok) {
      navigate('/profile');
    } else {
      setError(res.error || 'Registration failed.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-[#151521] p-7 shadow-2xl">
        <h1 className="font-display text-3xl font-bold text-white">Create Account</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Join COMICVERSE with a username and password. Every registered member can read and
          publish comics.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-username" className="block text-xs font-medium text-slate-300">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. comic_reader_99"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-xs font-medium text-slate-300">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-lg bg-[#8B5CF6] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7C3AED]"
          >
            Create Account
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="cursor-pointer font-semibold text-[#8B5CF6] hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
