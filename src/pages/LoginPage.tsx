import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login, navigate } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(username, password);
    if (res.ok) {
      navigate('/');
    } else {
      setError(res.error || 'Login failed.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-[#151521] p-7 shadow-2xl">
        <h1 className="font-display text-3xl font-bold text-white">Sign In to COMICVERSE</h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Access your reading library, purchased issues, and Creator Studio.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-username" className="block text-xs font-medium text-slate-300">
              Username
            </label>
            <input
              id="login-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#09090F] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
            Sign In
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-400">
          New to COMICVERSE?{' '}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="cursor-pointer font-semibold text-[#8B5CF6] hover:underline"
          >
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}
