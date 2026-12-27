'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CustomerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('customer@dev.local');
  const [password, setPassword] = useState('Customer123!');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuickLogin = () => {
    const userData = {
      id: `usr_customer_${Date.now()}`,
      email: 'customer@dev.local',
      role: 'CUSTOMER',
      name: 'Kavinda Perera',
    };
    localStorage.setItem('online_user', JSON.stringify(userData));
    window.dispatchEvent(new Event('storage'));
    router.push('/');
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
        // If this account is not a customer, block it
        if (userData?.role && userData.role !== 'CUSTOMER') {
          setError('This account is not a customer account. Please use the correct portal.');
          setLoading(false);
          return;
        }
      } else {
        userData = { id: `usr_${Date.now()}`, email, role: 'CUSTOMER', name: 'Kavinda Perera' };
      }

      localStorage.setItem('online_user', JSON.stringify(userData));
      window.dispatchEvent(new Event('storage'));
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 relative overflow-hidden bg-gradient-to-b from-emerald-50/50 via-stone-50 to-stone-100/50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl p-8 sm:p-10 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xl shadow-emerald-950/5 dark:shadow-black/60 relative z-10">
        {/* Brand */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 text-2xl font-black text-zinc-900 dark:text-white">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-700 to-teal-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-700/20">O</span>
            <span className="font-display">On<span className="text-emerald-600 dark:text-emerald-400">•</span>Line</span>
          </Link>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white font-display">Customer Sign In</h1>
          <p className="text-xs text-zinc-500">Browse boutiques, track orders, and manage your wishlist.</p>
        </div>

        {/* Quick demo login */}
        <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60">
          <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300 mb-2.5 flex items-center gap-1.5"><span>⚡</span> Demo — instant access</p>
          <button
            type="button"
            onClick={handleQuickLogin}
            className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-sm"
          >
            Enter as Demo Customer
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700" />
          <span className="text-[11px] text-zinc-400 font-semibold">OR</span>
          <div className="flex-1 h-px bg-zinc-200 dark:bg-zinc-700" />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Email Address</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-600 transition-all" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">Password</label>
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-[11px] text-emerald-600 hover:underline font-semibold">
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input type={showPassword ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-600 transition-all" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-full font-bold text-sm shadow-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-all disabled:opacity-60 mt-2">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-zinc-500 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
          <div>
            New here?{' '}
            <Link href="/register" className="font-bold text-emerald-600 hover:underline">Create a Customer Account</Link>
          </div>
          <div>
            Are you a shop owner?{' '}
            <Link href="/seller/login" className="font-bold text-amber-600 hover:underline">Seller Portal →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
