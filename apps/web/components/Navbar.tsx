'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface UserSession {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN';
  shopName?: string;
  avatar?: string;
}

const CATEGORIES = [
  { name: 'All Products', href: '/products', icon: '🛍️' },
  { name: 'Dresses & Clothing', href: '/products?category=dresses-and-clothing', icon: '👗' },
  { name: 'Cosmetics & Makeup', href: '/products?category=cosmetics', icon: '💄' },
  { name: 'Skincare Essentials', href: '/products?category=skincare', icon: '✨' },
  { name: 'Shoes & Footwear', href: '/products?category=shoes', icon: '👠' },
  { name: 'Bags & Leather', href: '/products?category=bags', icon: '👜' },
  { name: 'Jewellery & Gems', href: '/products?category=jewellery', icon: '💍' },
  { name: "Men's Fashion", href: '/products?category=mens-fashion', icon: '👔' },
  { name: 'Verified Boutiques', href: '/shops', icon: '🏪' },
];

function CategoryNavLinks() {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-1 sm:gap-2 py-2.5 whitespace-nowrap text-xs font-semibold">
      {CATEGORIES.map((cat) => {
        const isActive =
          pathname === cat.href ||
          (cat.href.includes('?') && pathname.includes(cat.href.split('?')[0]));
        return (
          <Link
            key={cat.name}
            href={cat.href}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
              isActive
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const [cartCount, setCartCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<UserSession | null>(null);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Sync user state and cart count from localStorage
  const syncState = () => {
    try {
      const storedCount = localStorage.getItem('online_cart_count');
      if (storedCount) setCartCount(parseInt(storedCount, 10));
      else setCartCount(0);

      const storedUser = localStorage.getItem('online_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      } else {
        setUser(null);
      }
    } catch (e) {
      // Ignore in SSR
    }
  };

  useEffect(() => {
    syncState();
    window.addEventListener('storage', syncState);
    window.addEventListener('cart_updated', syncState);

    // Close user dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('storage', syncState);
      window.removeEventListener('cart_updated', syncState);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('online_user');
    setUser(null);
    setIsUserMenuOpen(false);
    window.dispatchEvent(new Event('storage'));
  };

  const switchDemoRole = (role: 'CUSTOMER' | 'SELLER' | 'ADMIN') => {
    const demoUser: UserSession = {
      id: `usr_${role.toLowerCase()}_demo`,
      email:
        role === 'CUSTOMER'
          ? 'customer@dev.local'
          : role === 'SELLER'
          ? 'seller@dev.local'
          : 'admin@online.lk',
      name:
        role === 'CUSTOMER'
          ? 'Kavinda Perera'
          : role === 'SELLER'
          ? 'Colombo Threads (Seller)'
          : 'Chamari Silva (Admin)',
      role,
      shopName: role === 'SELLER' ? 'Colombo Threads' : undefined,
    };

    localStorage.setItem('online_user', JSON.stringify(demoUser));
    setUser(demoUser);
    setIsDemoModalOpen(false);
    setIsUserMenuOpen(false);
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-200/80 dark:border-zinc-800/80 transition-colors shadow-sm">
        {/* Top Utility Bar */}
        <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white text-[11px] sm:text-xs py-1.5 px-4 font-medium">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping"></span>
                <span>🇱🇰 Sri Lanka&apos;s Luxury Multi-Vendor Marketplace</span>
              </span>
              <span className="hidden md:inline text-emerald-200">• Islandwide Delivery across all 25 Districts</span>
            </div>

            {/* Quick Demo Role Switcher */}
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-emerald-200 hidden sm:inline">Quick Demo Login:</span>
              <div className="inline-flex rounded-lg bg-emerald-900/60 p-0.5 border border-emerald-500/30">
                <button
                  type="button"
                  onClick={() => switchDemoRole('CUSTOMER')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                    user?.role === 'CUSTOMER'
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                  title="Test as regular buyer"
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoRole('SELLER')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                    user?.role === 'SELLER'
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                  title="Test as boutique vendor"
                >
                  Seller
                </button>
                <button
                  type="button"
                  onClick={() => switchDemoRole('ADMIN')}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-all ${
                    user?.role === 'ADMIN'
                      ? 'bg-purple-500 text-white shadow-sm'
                      : 'text-emerald-100 hover:text-white'
                  }`}
                  title="Test as marketplace admin"
                >
                  Admin
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              {/* Mobile menu button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                aria-label="Toggle mobile menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>

              <Link href="/" className="flex items-center gap-2.5 group">
                <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-700 via-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-700/25 font-serif-luxury font-black text-2xl group-hover:scale-105 transition-transform">
                  O
                </span>
                <div className="flex flex-col">
                  <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white font-display">
                    On<span className="text-emerald-600 dark:text-emerald-400">•</span>Line
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 dark:text-emerald-400 -mt-1 font-sans">
                    Ceylon Marketplace
                  </span>
                </div>
              </Link>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-xl mx-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
                  }
                }}
                className="relative w-full"
              >
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search designer sarees, batik dresses, Ceylon organic skincare, gems..."
                    className="w-full pl-11 pr-24 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700/80 bg-zinc-50/80 dark:bg-zinc-900/80 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-600 transition-all text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 shadow-inner"
                  />
                  <svg
                    className="w-5 h-5 absolute left-3.5 text-zinc-400 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <button
                    type="submit"
                    className="absolute right-1.5 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Navigation Actions */}
            <nav className="flex items-center gap-2 sm:gap-4">
              {/* Sell on On•Line CTA */}
              <Link
                href="/seller/register"
                className="hidden xl:inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800 hover:bg-amber-100 transition-all shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span>Open Boutique</span>
              </Link>

              {/* Cart Button */}
              <Link
                href="/cart"
                className="relative p-2.5 rounded-full text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
                aria-label="View Cart"
              >
                <svg className="w-6 h-6 stroke-[1.8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[20px] h-5 px-1 rounded-full bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center shadow-md animate-bounce">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Authentication & Profile Menu */}
              {user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2.5 p-1 sm:pl-2 sm:pr-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:border-emerald-500/50 transition-all text-left"
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-sm ${
                        user.role === 'ADMIN'
                          ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                          : user.role === 'SELLER'
                          ? 'bg-gradient-to-tr from-amber-600 to-orange-500'
                          : 'bg-gradient-to-tr from-emerald-600 to-teal-500'
                      }`}
                    >
                      {user.name.charAt(0)}
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 line-clamp-1 max-w-[110px]">
                        {user.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          user.role === 'ADMIN'
                            ? 'text-purple-600 dark:text-purple-400'
                            : user.role === 'SELLER'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <svg
                      className={`w-4 h-4 text-zinc-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl glass-dropdown border border-zinc-200/90 dark:border-zinc-800 p-2 z-50 text-sm">
                      <div className="px-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{user.name}</p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{user.email}</p>
                        <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              user.role === 'ADMIN'
                                ? 'bg-purple-500'
                                : user.role === 'SELLER'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                          ></span>
                          Active Role: {user.role}
                        </div>
                      </div>

                      {/* Role Specific Actions */}
                      {user.role === 'CUSTOMER' && (
                        <>
                          <Link
                            href="/account"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-colors"
                          >
                            <span>📦</span>
                            <span>My Orders & Tracking</span>
                          </Link>
                          <Link
                            href="/account"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 transition-colors"
                          >
                            <span>📍</span>
                            <span>Saved Delivery Addresses</span>
                          </Link>
                          <Link
                            href="/seller/register"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors font-medium"
                          >
                            <span>🏪</span>
                            <span>Become a Seller</span>
                          </Link>
                        </>
                      )}

                      {user.role === 'SELLER' && (
                        <>
                          <Link
                            href="/dashboard/seller"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-amber-800 dark:text-amber-300 font-semibold bg-amber-50 dark:bg-amber-950/40 transition-colors"
                          >
                            <span>📊</span>
                            <span>Seller Dashboard</span>
                          </Link>
                          <Link
                            href="/dashboard/seller"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                          >
                            <span>🏷️</span>
                            <span>Manage Products</span>
                          </Link>
                          <Link
                            href="/dashboard/seller"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                          >
                            <span>🚚</span>
                            <span>Boutique Order Dispatch</span>
                          </Link>
                          <Link
                            href="/shops/colombo-threads"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors"
                          >
                            <span>👁️</span>
                            <span>View Public Boutique</span>
                          </Link>
                        </>
                      )}

                      {user.role === 'ADMIN' && (
                        <>
                          <Link
                            href="/dashboard/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-purple-800 dark:text-purple-300 font-semibold bg-purple-50 dark:bg-purple-950/40 transition-colors"
                          >
                            <span>🛡️</span>
                            <span>Super Admin Portal</span>
                          </Link>
                          <Link
                            href="/dashboard/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                          >
                            <span>⚖️</span>
                            <span>Shop Moderation Queue</span>
                          </Link>
                          <Link
                            href="/dashboard/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                          >
                            <span>💰</span>
                            <span>Marketplace GMV & Commissions</span>
                          </Link>
                        </>
                      )}

                      <div className="border-t border-zinc-100 dark:border-zinc-800 mt-2 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-semibold transition-colors text-left"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Logged out state */
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="text-xs sm:text-sm font-bold px-4 py-2 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-emerald-600 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="text-xs sm:text-sm font-bold px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all hidden sm:inline-block"
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>

        {/* Secondary Category Navigation Bar */}
        <div className="border-t border-zinc-200/60 dark:border-zinc-800/60 bg-white/70 dark:bg-zinc-950/70 overflow-x-auto scrollbar-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Suspense
              fallback={
                <div className="flex items-center gap-1 sm:gap-2 py-2.5 whitespace-nowrap text-xs font-semibold">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.name}
                      href={cat.href}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-zinc-600 dark:text-zinc-400"
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              }
            >
              <CategoryNavLinks />
            </Suspense>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-zinc-900 shadow-2xl p-6 overflow-y-auto flex flex-col justify-between">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-black text-xl text-zinc-900 dark:text-white"
                >
                  <span className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-serif-luxury font-bold text-lg">
                    O
                  </span>
                  <span>On<span className="text-emerald-600">•</span>Line</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  ✕
                </button>
              </div>

              {/* Mobile Search */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchQuery.trim()) {
                    window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
                  }
                }}
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </form>

              {/* User Session Info or Quick Login */}
              {user ? (
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-zinc-900 dark:text-white">{user.name}</p>
                      <p className="text-xs text-zinc-500">{user.email}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        {user.role}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-zinc-200 dark:border-zinc-700 text-sm">
                    {user.role === 'SELLER' ? (
                      <Link
                        href="/dashboard/seller"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block py-1.5 font-semibold text-amber-600"
                      >
                        🏪 Seller Dashboard
                      </Link>
                    ) : user.role === 'ADMIN' ? (
                      <Link
                        href="/dashboard/admin"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block py-1.5 font-semibold text-purple-600"
                      >
                        🛡️ Super Admin Portal
                      </Link>
                    ) : (
                      <Link
                        href="/account"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block py-1.5 font-semibold text-emerald-600"
                      >
                        📦 My Orders & Tracking
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        handleLogout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="block py-1.5 font-semibold text-rose-600"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 text-center rounded-xl border border-zinc-300 dark:border-zinc-700 font-bold text-sm text-zinc-800 dark:text-zinc-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2.5 text-center rounded-xl bg-emerald-600 font-bold text-sm text-white"
                  >
                    Register
                  </Link>
                </div>
              )}

              {/* Categories Navigation */}
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-wider font-bold text-zinc-400 px-3">
                  Shop by Department
                </p>
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.name}
                    href={cat.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Bottom quick seller prompt */}
            <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 text-center">
              <Link
                href="/seller/register"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs"
              >
                Become a Seller on On•Line
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
