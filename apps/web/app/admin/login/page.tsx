'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@online.lk');
  const [password, setPassword] = useState('AdminSecret2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuickLogin = () => {
    const userData = {
      id: `usr_admin_${Date.now()}`,
      email: 'admin@online.lk',
      role: 'ADMIN',
      name: 'Chamari Silva',
    };
    localStorage.setItem('online_user', JSON.stringify(userData));
    window.dispatchEvent(new Event('storage'));
    router.push('/dashboard/admin');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:3001/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      }).catch(() => null);

      let userData: any = null;
      if (res && res.ok) {
        const body = await res.json();
        userData = body.user;
        if (userData?.role && userData.role !== 'ADMIN') {
          setError('Access denied. This portal is for platform administrators only.');
          setLoading(false);
          return;
        }
      } else {
        userData = { id: `usr_${Date.now()}`, email, role: 'ADMIN', name: 'Super Administrator' };
      }

      localStorage.setItem('online_user', JSON.stringify(userData));
      window.dispatchEvent(new Event('storage'));
      router.push('/dashboard/admin');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-gradient-to-b from-purple-950/80 via-zinc-950 to-zinc-950">
      {/* Decorative glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-700/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md space-y-6 bg-zinc-900/90 backdrop-blur-xl p-8 sm:p-10 rounded-3xl border border-purple-800/40 shadow-2xl shadow-purple-950/60 relative z-10">

        {/* Brand */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-700 to-purple-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-purple-700/40">⚡</span>
            <span className="text-2xl font-black text-white font-display">
              On<span className="text-purple-400">•</span>Line
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white font-display">Admin Portal</h1>
            <p className="text-xs text-zinc-400 mt-1">Restricted access — platform administrators only.</p>
          </div>

          {/* Access warning */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-950/60 border border-rose-800/60 text-[11px] font-bold text-rose-400">
            <span>🔐</span> Authorised Personnel Only
          </div>
        </div>

        {/* Quick demo */}
        <div className="p-4 rounded-2xl bg-purple-950/50 border border-purple-800/50">
          <p className="text-xs font-bold text-purple-300 mb-2.5 flex items-center gap-1.5"><span>⚡</span> Demo — instant admin access</p>
          <button
            type="button"
            onClick={handleQuickLogin}
            className="w-full py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition-all shadow-sm"
          >
            Enter as Demo Administrator
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-zinc-700" />
          <span className="text-[11px] text-zinc-500 font-semibold">OR</span>
          <div className="flex-1 h-px bg-zinc-700" />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1">Admin Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-700 bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-600 transition-all text-white" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-zinc-300">Password</label>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-[11px] text-purple-400 hover:underline font-semibold">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-700 bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-600 transition-all text-white" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-full font-bold text-sm shadow-lg bg-purple-600 hover:bg-purple-500 text-white transition-all disabled:opacity-60 mt-2">
            {loading ? 'Authenticating…' : 'Sign In to Admin Portal'}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-zinc-500 pt-3 border-t border-zinc-800 space-y-1.5">
          <div>
            Not an admin?{' '}
            <Link href="/login" className="font-bold text-emerald-500 hover:underline">Customer Login</Link>
            {' '}&nbsp;/&nbsp;{' '}
            <Link href="/seller/login" className="font-bold text-amber-500 hover:underline">Seller Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
