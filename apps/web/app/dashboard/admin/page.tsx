'use client';

import React, { useState } from 'react';
import Link from 'next/link';

// ─── Mock Data ────────────────────────────────────────────────────────────────
const VENDORS = [
  { id: 'v1', name: 'Colombo Threads', email: 'seller@colombothreads.lk', category: 'Fashion', city: 'Colombo 03', status: 'ACTIVE', products: 42, sales: 184500, joined: 'Sep 12, 2026' },
  { id: 'v2', name: 'Ceylon Glow Organics', email: 'info@ceylonglow.lk', category: 'Skincare', city: 'Kandy', status: 'ACTIVE', products: 28, sales: 96200, joined: 'Aug 4, 2026' },
  { id: 'v3', name: 'Kandy Leather Works', email: 'shop@kandyleather.lk', category: 'Bags', city: 'Kandy', status: 'ACTIVE', products: 19, sales: 210800, joined: 'Jul 1, 2026' },
  { id: 'v4', name: 'Mirissa Coastal Crafts', email: 'artisan@mirissacrafts.lk', category: 'Accessories', city: 'Matara', status: 'PENDING', products: 0, sales: 0, joined: 'Today' },
  { id: 'v5', name: 'Jaffna Palmyrah Creations', email: 'selvi@jaffnapalmyrah.lk', category: 'Handcrafts', city: 'Jaffna', status: 'PENDING', products: 0, sales: 0, joined: 'Yesterday' },
  { id: 'v6', name: 'Galle Silk Studio', email: 'galle@silkstudio.lk', category: 'Fashion', city: 'Galle', status: 'SUSPENDED', products: 35, sales: 68000, joined: 'Jun 15, 2026' },
];

const ALL_ORDERS = [
  { id: 'ONL-LK-982143', customer: 'Kavinda Perera', shops: 2, total: 12300, status: 'DISPATCHED', date: 'Today, 10:30 AM' },
  { id: 'ONL-LK-982081', customer: 'Nadeesha Silva', shops: 1, total: 4450, status: 'DELIVERED', date: 'Today, 08:15 AM' },
  { id: 'ONL-LK-981903', customer: 'Sanjeewa Fernando', shops: 3, total: 22100, status: 'PROCESSING', date: 'Yesterday, 06:30 PM' },
  { id: 'ONL-LK-981756', customer: 'Dilani Wickramasinghe', shops: 1, total: 3950, status: 'DELIVERED', date: 'Oct 24, 2026' },
  { id: 'ONL-LK-981620', customer: 'Ruwan Bandara', shops: 2, total: 9800, status: 'CANCELLED', date: 'Oct 23, 2026' },
];

const CUSTOMERS = [
  { id: 'cu1', name: 'Kavinda Perera', email: 'kavinda@email.com', orders: 5, spent: 38400, joined: 'Sep 2026', district: 'Colombo' },
  { id: 'cu2', name: 'Nadeesha Silva', email: 'nadeesha@email.com', orders: 3, spent: 14200, joined: 'Aug 2026', district: 'Gampaha' },
  { id: 'cu3', name: 'Sanjeewa Fernando', email: 'sanjeewa@email.com', orders: 8, spent: 62100, joined: 'Jul 2026', district: 'Kandy' },
  { id: 'cu4', name: 'Dilani Wickramasinghe', email: 'dilani@email.com', orders: 2, spent: 9200, joined: 'Oct 2026', district: 'Galle' },
];

const CATEGORIES = [
  { id: 'cat1', name: 'Dresses & Clothing', slug: 'dresses-and-clothing', productCount: 84, vendorCount: 6 },
  { id: 'cat2', name: 'Skincare & Wellness', slug: 'skincare', productCount: 52, vendorCount: 4 },
  { id: 'cat3', name: 'Cosmetics & Makeup', slug: 'cosmetics', productCount: 39, vendorCount: 3 },
  { id: 'cat4', name: 'Bags & Leather', slug: 'bags', productCount: 28, vendorCount: 2 },
  { id: 'cat5', name: 'Jewellery & Gems', slug: 'jewellery', productCount: 61, vendorCount: 3 },
  { id: 'cat6', name: 'Shoes & Footwear', slug: 'shoes', productCount: 33, vendorCount: 2 },
];

const DISPUTES = [
  { id: 'dp1', orderId: 'ONL-LK-981234', customer: 'Priya Sharma', vendor: 'Colombo Threads', reason: 'Item not as described', status: 'OPEN', date: 'Today' },
  { id: 'dp2', orderId: 'ONL-LK-979812', customer: 'Roshan Mendis', vendor: 'Ceylon Glow Organics', reason: 'Delivery never arrived', status: 'UNDER_REVIEW', date: 'Oct 24' },
];

const PAYMENTS = [
  { id: 'py1', vendor: 'Colombo Threads', amount: 165800, commission: 18450, net: 147350, period: 'Oct 1–15, 2026', status: 'PENDING' },
  { id: 'py2', vendor: 'Ceylon Glow Organics', amount: 96200, commission: 9620, net: 86580, period: 'Oct 1–15, 2026', status: 'PAID' },
  { id: 'py3', vendor: 'Kandy Leather Works', amount: 210800, commission: 21080, net: 189720, period: 'Oct 1–15, 2026', status: 'PAID' },
];

type NavItem = { id: string; label: string; icon: string; badge?: number };
const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'vendors', label: 'Vendors', icon: '🏪', badge: 2 },
  { id: 'orders', label: 'Orders', icon: '📦', badge: 3 },
  { id: 'customers', label: 'Customers', icon: '👥' },
  { id: 'categories', label: 'Categories', icon: '🗂️' },
  { id: 'payments', label: 'Payments', icon: '💳' },
  { id: 'disputes', label: 'Disputes', icon: '⚠️', badge: 2 },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

function StatCard({ label, value, sub, color = 'emerald', icon }: { label: string; value: string; sub: string; color?: string; icon: string }) {
  const bg = color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' :
             color === 'amber' ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300' :
             color === 'purple' ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300' :
             'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300';
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${bg}`}>{icon}</span>
        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">↑ vs last week</span>
      </div>
      <div className="text-2xl font-black text-zinc-950 dark:text-white font-display">{value}</div>
      <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">{label}</div>
      <div className="text-[11px] text-zinc-400 mt-0.5">{sub}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300',
    PENDING: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300',
    SUSPENDED: 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300',
    DELIVERED: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300',
    DISPATCHED: 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300',
    PROCESSING: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300',
    CANCELLED: 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300',
    OPEN: 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300',
    UNDER_REVIEW: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300',
    PAID: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${map[status] || 'bg-zinc-100 text-zinc-600'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

export default function AdminDashboardPage() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [vendors, setVendors] = useState(VENDORS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'On•Line Ceylon',
    commissionRate: '10.00',
    deliveryFee: '350',
    supportEmail: 'support@online.lk',
    allowCod: true,
    allowCard: true,
    currency: 'LKR',
  });

  const notify = (msg: string) => { setFeedback(msg); setTimeout(() => setFeedback(null), 4000); };

  const approveVendor = (id: string, name: string) => {
    setVendors(v => v.map(x => x.id === id ? { ...x, status: 'ACTIVE' } : x));
    notify(`✓ "${name}" approved. Vendor elevated to SELLER status.`);
  };
  const suspendVendor = (id: string, name: string) => {
    setVendors(v => v.map(x => x.id === id ? { ...x, status: 'SUSPENDED' } : x));
    notify(`⚠ "${name}" has been suspended from the marketplace.`);
  };
  const rejectVendor = (id: string, name: string) => {
    setVendors(v => v.filter(x => x.id !== id));
    notify(`✕ "${name}" application rejected and removed.`);
  };

  const pendingVendors = vendors.filter(v => v.status === 'PENDING');
  const activeVendors = vendors.filter(v => v.status === 'ACTIVE');

  const section = (id: string) => setActiveSection(id);

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar */}
      <aside className={`fixed lg:relative inset-y-0 left-0 z-40 w-64 bg-zinc-950 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Brand */}
        <div className="p-5 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-700 to-purple-500 flex items-center justify-center font-black text-white text-lg">O</div>
          <div>
            <div className="font-black text-sm text-white">On•Line Admin</div>
            <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Super Administrator</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              onClick={() => { section(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                activeSection === item.id
                  ? 'bg-purple-700 text-white shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span className="text-base">{item.icon}</span>
                {item.label}
              </span>
              {item.badge ? (
                <span className="w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center">
                  {item.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-zinc-800">
          <Link href="/login" className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white text-sm font-semibold transition-all">
            <span>🚪</span> Sign Out
          </Link>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <h2 className="font-bold text-zinc-900 dark:text-white text-sm capitalize">{NAV_ITEMS.find(n => n.id === activeSection)?.label}</h2>
          </div>
          <div className="flex items-center gap-2">
            {pendingVendors.length > 0 && (
              <button onClick={() => section('vendors')} className="relative px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800 flex items-center gap-1.5">
                <span>⚠️</span> {pendingVendors.length} Pending Approval
              </button>
            )}
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-700 to-purple-500 flex items-center justify-center text-white font-black text-xs">A</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          {/* Feedback */}
          {feedback && (
            <div className="mb-5 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-between shadow-sm">
              <span>{feedback}</span>
              <button onClick={() => setFeedback(null)} className="text-zinc-400 hover:text-zinc-700 ml-4">✕</button>
            </div>
          )}

          {/* ── DASHBOARD ── */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-zinc-950 dark:text-white font-display">Marketplace Dashboard</h1>
                <p className="text-sm text-zinc-500 mt-0.5">Complete platform overview — all vendors, orders, and finances.</p>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon="💰" label="Total GMV" value="Rs. 1,480,250" sub="Gross marketplace sales" color="emerald" />
                <StatCard icon="📦" label="Total Orders" value="156" sub="Active & completed" color="blue" />
                <StatCard icon="🏪" label="Active Vendors" value={`${activeVendors.length} Shops`} sub={`${pendingVendors.length} pending review`} color="amber" />
                <StatCard icon="👥" label="Registered Customers" value="312" sub="Across 25 districts" color="purple" />
              </div>

              {/* Revenue + Pending Approvals */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Recent orders */}
                <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-sm">Recent Orders (All Shops)</h3>
                    <button onClick={() => section('orders')} className="text-xs font-bold text-purple-600 hover:underline">View All →</button>
                  </div>
                  <div className="space-y-2.5">
                    {ALL_ORDERS.slice(0, 4).map(ord => (
                      <div key={ord.id} className="flex items-center justify-between text-xs py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                        <div>
                          <div className="font-bold text-zinc-900 dark:text-white font-mono">{ord.id}</div>
                          <div className="text-zinc-500">{ord.customer} • {ord.shops} shop{ord.shops > 1 ? 's' : ''} • {ord.date}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-900 dark:text-white">Rs. {ord.total.toLocaleString()}</span>
                          <StatusBadge status={ord.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending vendor approvals */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-sm flex items-center gap-1.5">
                      <span>⚠️</span> Pending Approvals
                    </h3>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">{pendingVendors.length}</span>
                  </div>
                  <div className="space-y-3">
                    {pendingVendors.length === 0 ? (
                      <p className="text-xs text-zinc-400 text-center py-4">✓ Queue is clear</p>
                    ) : pendingVendors.map(v => (
                      <div key={v.id} className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/60 space-y-2">
                        <div className="font-bold text-xs text-zinc-900 dark:text-white">{v.name}</div>
                        <div className="text-[11px] text-zinc-500">{v.category} • {v.city}</div>
                        <div className="flex gap-1.5">
                          <button onClick={() => approveVendor(v.id, v.name)} className="flex-1 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-500 transition-colors">Approve</button>
                          <button onClick={() => rejectVendor(v.id, v.name)} className="flex-1 py-1 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 text-[10px] font-bold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors">Reject</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* System status */}
                  <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">System Overview</div>
                    <div className="flex justify-between text-xs"><span className="text-zinc-600 dark:text-zinc-400">Platform Commission Earned</span><span className="font-bold text-emerald-600">Rs. 148,025</span></div>
                    <div className="flex justify-between text-xs"><span className="text-zinc-600 dark:text-zinc-400">Pending Payouts</span><span className="font-bold text-amber-600">Rs. 165,800</span></div>
                    <div className="flex justify-between text-xs"><span className="text-zinc-600 dark:text-zinc-400">Open Disputes</span><span className="font-bold text-rose-600">2</span></div>
                    <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold pt-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>All Systems Operational</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── VENDORS ── */}
          {activeSection === 'vendors' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Vendor Management</h1>
                  <p className="text-xs text-zinc-500 mt-0.5">Approve, suspend, and manage all registered shop owners.</p>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">{activeVendors.length} Active</span>
                  <span className="px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold">{pendingVendors.length} Pending</span>
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {['Shop Name', 'Category', 'City', 'Products', 'Sales', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-zinc-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {vendors.map(v => (
                      <tr key={v.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-zinc-900 dark:text-white">{v.name}</div>
                          <div className="text-zinc-400 text-[10px]">{v.email}</div>
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{v.category}</td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{v.city}</td>
                        <td className="px-4 py-3 font-bold text-zinc-800 dark:text-zinc-200">{v.products}</td>
                        <td className="px-4 py-3 font-bold text-zinc-800 dark:text-zinc-200">
                          {v.sales > 0 ? `Rs. ${v.sales.toLocaleString()}` : '—'}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            {v.status === 'PENDING' && (
                              <>
                                <button onClick={() => approveVendor(v.id, v.name)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-500 transition-colors">Approve</button>
                                <button onClick={() => rejectVendor(v.id, v.name)} className="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 font-bold text-[10px] hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors">Reject</button>
                              </>
                            )}
                            {v.status === 'ACTIVE' && (
                              <button onClick={() => suspendVendor(v.id, v.name)} className="px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 font-bold text-[10px] hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors">Suspend</button>
                            )}
                            {v.status === 'SUSPENDED' && (
                              <button onClick={() => approveVendor(v.id, v.name)} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-500 transition-colors">Reinstate</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── ORDERS ── */}
          {activeSection === 'orders' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">All Orders (Platform-wide)</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Monitor every order placed across all participating boutiques.</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {['Order ID', 'Customer', 'Shops', 'Total', 'Status', 'Date'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-zinc-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {ALL_ORDERS.map(ord => (
                      <tr key={ord.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="px-4 py-3 font-mono font-bold text-zinc-900 dark:text-white">{ord.id}</td>
                        <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 font-medium">{ord.customer}</td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{ord.shops} boutique{ord.shops > 1 ? 's' : ''}</td>
                        <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">Rs. {ord.total.toLocaleString()}</td>
                        <td className="px-4 py-3"><StatusBadge status={ord.status} /></td>
                        <td className="px-4 py-3 text-zinc-500">{ord.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── CUSTOMERS ── */}
          {activeSection === 'customers' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Customer Management</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Platform-wide customer accounts and purchase history. {CUSTOMERS.length} registered shoppers.</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {['Customer', 'District', 'Orders', 'Total Spent', 'Member Since'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-zinc-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {CUSTOMERS.map(cu => (
                      <tr key={cu.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="px-4 py-3">
                          <div className="font-bold text-zinc-900 dark:text-white">{cu.name}</div>
                          <div className="text-zinc-400 text-[10px]">{cu.email}</div>
                        </td>
                        <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{cu.district}</td>
                        <td className="px-4 py-3 font-bold text-zinc-800 dark:text-zinc-200">{cu.orders}</td>
                        <td className="px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400">Rs. {cu.spent.toLocaleString()}</td>
                        <td className="px-4 py-3 text-zinc-500">{cu.joined}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── CATEGORIES ── */}
          {activeSection === 'categories' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Category Management</h1>
                  <p className="text-xs text-zinc-500 mt-0.5">Configure product departments and marketplace taxonomy.</p>
                </div>
                <button onClick={() => notify('New category form — coming in next build.')} className="px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-sm transition-all">+ Add Category</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CATEGORIES.map(cat => (
                  <div key={cat.id} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-zinc-900 dark:text-white">{cat.name}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">Slug: <code className="font-mono text-emerald-600">/{cat.slug}</code></div>
                    </div>
                    <div className="text-right space-y-0.5">
                      <div className="text-xs font-bold text-zinc-900 dark:text-white">{cat.productCount} products</div>
                      <div className="text-[11px] text-zinc-400">{cat.vendorCount} vendors</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── PAYMENTS / SETTLEMENTS ── */}
          {activeSection === 'payments' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Vendor Settlements & Payouts</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Reconcile bi-weekly payouts after deducting 10% platform commission.</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {['Vendor', 'Gross Sales', 'Commission (10%)', 'Net Payout', 'Period', 'Status', 'Action'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-zinc-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {PAYMENTS.map(p => (
                      <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">{p.vendor}</td>
                        <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">Rs. {p.amount.toLocaleString()}</td>
                        <td className="px-4 py-3 text-rose-600 dark:text-rose-400 font-bold">- Rs. {p.commission.toLocaleString()}</td>
                        <td className="px-4 py-3 font-black text-emerald-700 dark:text-emerald-400">Rs. {p.net.toLocaleString()}</td>
                        <td className="px-4 py-3 text-zinc-500">{p.period}</td>
                        <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3">
                          {p.status === 'PENDING' && (
                            <button onClick={() => notify(`Payout of Rs. ${p.net.toLocaleString()} sent to ${p.vendor}.`)} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[10px] hover:bg-emerald-500 transition-colors">Release Payout</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── DISPUTES ── */}
          {activeSection === 'disputes' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Dispute Resolution</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Arbitrate complaints between customers and vendors. Admin authority to resolve or escalate.</p>
              </div>
              <div className="space-y-4">
                {DISPUTES.map(dp => (
                  <div key={dp.id} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-zinc-900 dark:text-white">{dp.orderId}</span>
                          <StatusBadge status={dp.status} />
                          <span className="text-xs text-zinc-400">{dp.date}</span>
                        </div>
                        <div className="text-sm font-bold text-zinc-900 dark:text-white">{dp.reason}</div>
                        <div className="text-xs text-zinc-500">
                          Customer: <strong>{dp.customer}</strong> vs Vendor: <strong>{dp.vendor}</strong>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => notify(`Dispute ${dp.orderId} resolved. Refund issued to customer.`)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-500 transition-colors">Refund Customer</button>
                        <button onClick={() => notify(`Dispute ${dp.orderId} ruled in vendor's favour.`)} className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-[11px] font-bold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">Rule for Vendor</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {activeSection === 'settings' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">Platform Settings</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Configure marketplace-wide rules, commission, and payment policies.</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-6 shadow-sm space-y-5">
                <form onSubmit={(e) => { e.preventDefault(); notify('Platform settings saved successfully.'); }} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Platform Name</label>
                      <input type="text" value={settings.platformName} onChange={e => setSettings({...settings, platformName: e.target.value})} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Commission Rate (%)</label>
                      <input type="text" value={settings.commissionRate} onChange={e => setSettings({...settings, commissionRate: e.target.value})} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Default Delivery Fee (Rs.)</label>
                      <input type="text" value={settings.deliveryFee} onChange={e => setSettings({...settings, deliveryFee: e.target.value})} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Support Email</label>
                      <input type="email" value={settings.supportEmail} onChange={e => setSettings({...settings, supportEmail: e.target.value})} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={settings.allowCod} onChange={e => setSettings({...settings, allowCod: e.target.checked})} className="rounded text-purple-600" />
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">Allow Cash on Delivery</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={settings.allowCard} onChange={e => setSettings({...settings, allowCard: e.target.checked})} className="rounded text-purple-600" />
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">Allow Card Payments</span>
                    </label>
                  </div>
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
                    <button type="submit" className="px-6 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all">
                      Save Platform Settings
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
