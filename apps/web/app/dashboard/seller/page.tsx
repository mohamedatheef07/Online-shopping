'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

// ─── Types ─────────────────────────────────────────────────────────────────
interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  status: 'ACTIVE' | 'DRAFT' | 'OUT_OF_STOCK';
  sales: number;
}

interface Order {
  id: string;
  customer: string;
  district: string;
  items: { name: string; qty: number }[];
  total: number;
  status: 'NEW' | 'CONFIRMED' | 'PACKED' | 'DISPATCHED' | 'DELIVERED';
  date: string;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────
const INIT_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Handwoven Batik Midi Dress', price: 8500, stock: 12, category: 'Dresses', status: 'ACTIVE', sales: 24 },
  { id: 'p2', name: 'Ikat Print Wrap Blouse', price: 3900, stock: 8, category: 'Tops', status: 'ACTIVE', sales: 17 },
  { id: 'p3', name: 'Ceylon Cotton Palazzo Pants', price: 5400, stock: 0, category: 'Bottoms', status: 'OUT_OF_STOCK', sales: 9 },
  { id: 'p4', name: 'Embroidered Silk Saree Blouse', price: 11200, stock: 5, category: 'Tops', status: 'ACTIVE', sales: 31 },
  { id: 'p5', name: 'Linen Beach Co-ord Set', price: 6800, stock: 6, category: 'Sets', status: 'DRAFT', sales: 0 },
];

const ORDERS: Order[] = [
  { id: 'ONL-LK-982143-A', customer: 'Kavinda Perera', district: 'Colombo', items: [{ name: 'Handwoven Batik Midi Dress', qty: 1 }], total: 8850, status: 'NEW', date: 'Today, 10:30 AM' },
  { id: 'ONL-LK-981903-B', customer: 'Sanjeewa Fernando', district: 'Kandy', items: [{ name: 'Ikat Print Wrap Blouse', qty: 2 }, { name: 'Ceylon Cotton Palazzo Pants', qty: 1 }], total: 13200, status: 'CONFIRMED', date: 'Yesterday, 6:30 PM' },
  { id: 'ONL-LK-981620-A', customer: 'Dilani Wickramasinghe', district: 'Galle', items: [{ name: 'Embroidered Silk Saree Blouse', qty: 1 }], total: 11550, status: 'PACKED', date: 'Oct 24, 2026' },
  { id: 'ONL-LK-981234-A', customer: 'Ruwan Bandara', district: 'Matara', items: [{ name: 'Handwoven Batik Midi Dress', qty: 1 }], total: 8850, status: 'DISPATCHED', date: 'Oct 22, 2026' },
  { id: 'ONL-LK-980890-A', customer: 'Priya Jayasuriya', district: 'Colombo', items: [{ name: 'Linen Beach Co-ord Set', qty: 1 }], total: 7150, status: 'DELIVERED', date: 'Oct 20, 2026' },
];

const STATUS_FLOW: Order['status'][] = ['NEW', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED'];

const CATEGORIES = ['Dresses', 'Tops', 'Bottoms', 'Sets', 'Accessories'];

type Section = 'overview' | 'products' | 'orders' | 'shop_info';
const NAV: { id: Section; label: string; icon: string; badge?: number }[] = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'products', label: 'My Products', icon: '👗', badge: 1 },
  { id: 'orders', label: 'My Orders', icon: '📦', badge: 2 },
  { id: 'shop_info', label: 'Shop Info', icon: '🏪' },
];

// ─── Sub-components ──────────────────────────────────────────────────────────
function StatCard({ label, value, icon, sub, colorClass }: { label: string; value: string; icon: string; sub: string; colorClass: string }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${colorClass}`}>{icon}</span>
      </div>
      <div className="text-2xl font-black text-zinc-950 dark:text-white font-display">{value}</div>
      <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">{label}</div>
      <div className="text-[11px] text-zinc-400">{sub}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300',
    DRAFT: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300',
    OUT_OF_STOCK: 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-400',
    NEW: 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300',
    CONFIRMED: 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300',
    PACKED: 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300',
    DISPATCHED: 'bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300',
    DELIVERED: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${map[status] || 'bg-zinc-100 text-zinc-600'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function SellerDashboardPage() {
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [products, setProducts] = useState<Product[]>(INIT_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shopName, setShopName] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', price: '', stock: '', category: 'Dresses', status: 'ACTIVE' as Product['status'] });
  const [shopInfo, setShopInfo] = useState({
    name: 'Colombo Threads',
    tagline: 'Wearable art inspired by the island',
    category: 'Fashion',
    city: 'Colombo 03',
    whatsapp: '+94 77 111 2222',
    description: 'We craft batik, ikat, and handwoven textiles inspired by Sri Lanka\'s rich cultural heritage, reimagined for modern women.',
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem('online_user');
      if (raw) {
        const user = JSON.parse(raw);
        setShopName(user.shopName || user.name || 'My Boutique');
      }
    } catch {}
  }, []);

  const notify = (msg: string) => { setFeedback(msg); setTimeout(() => setFeedback(null), 4000); };

  // Products
  const openAdd = () => { setEditId(null); setForm({ name: '', price: '', stock: '', category: 'Dresses', status: 'ACTIVE' }); setShowAddProduct(true); };
  const openEdit = (p: Product) => { setEditId(p.id); setForm({ name: p.name, price: String(p.price), stock: String(p.stock), category: p.category, status: p.status }); setShowAddProduct(true); };
  const saveProduct = () => {
    if (!form.name || !form.price) { notify('⚠ Please fill in product name and price.'); return; }
    if (editId) {
      setProducts(prev => prev.map(p => p.id === editId ? { ...p, name: form.name, price: Number(form.price), stock: Number(form.stock), category: form.category, status: form.status } : p));
      notify(`✓ "${form.name}" updated.`);
    } else {
      setProducts(prev => [...prev, { id: `p${Date.now()}`, name: form.name, price: Number(form.price), stock: Number(form.stock), category: form.category, status: form.status, sales: 0 }]);
      notify(`✓ "${form.name}" added to your shop.`);
    }
    setShowAddProduct(false);
  };
  const deleteProduct = (id: string, name: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    notify(`"${name}" removed from your shop.`);
  };
  const advanceOrderStatus = (id: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const idx = STATUS_FLOW.indexOf(o.status);
      const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
      return { ...o, status: next };
    }));
  };

  const totalRevenue = orders.filter(o => o.status === 'DELIVERED').reduce((s, o) => s + o.total, 0);
  const activeProducts = products.filter(p => p.status === 'ACTIVE');
  const newOrders = orders.filter(o => o.status === 'NEW');

  const displayName = shopName || shopInfo.name;

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar */}
      <aside className={`fixed lg:relative inset-y-0 left-0 z-40 w-60 bg-zinc-950 text-white flex flex-col transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Brand */}
        <div className="p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center font-black text-white text-base">🏪</div>
            <div className="min-w-0">
              <div className="font-black text-xs text-white truncate">{displayName}</div>
              <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Seller Portal</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                activeSection === item.id
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span>{item.icon}</span>
                {item.label}
              </span>
              {item.badge ? (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center">{item.badge}</span>
              ) : null}
            </button>
          ))}
        </nav>

        {/* Footer info — what seller CANNOT do */}
        <div className="p-4 border-t border-zinc-800 space-y-2">
          <div className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mb-1.5">Your Scope</div>
          <div className="text-[10px] text-zinc-400 leading-relaxed">Manage your own products, prices, and order dispatch only. Platform policies and other shops are handled by Admin.</div>
          <Link href="/login" className="flex items-center gap-2 mt-3 px-3 py-2 rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white text-xs font-semibold transition-all">
            🚪 Sign Out
          </Link>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <h2 className="font-bold text-zinc-900 dark:text-white text-sm">
              {NAV.find(n => n.id === activeSection)?.label}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/products" target="_blank" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">
              👁 View My Shop
            </Link>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white font-black text-xs">S</div>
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

          {/* ── OVERVIEW ── */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-zinc-950 dark:text-white font-display">My Shop Overview</h1>
                <p className="text-sm text-zinc-500 mt-0.5">All performance data is for <span className="font-bold text-zinc-900 dark:text-zinc-200">{displayName}</span> only.</p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon="💰" label="Total Revenue" value={`Rs. ${totalRevenue.toLocaleString()}`} sub="Delivered orders" colorClass="bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300" />
                <StatCard icon="📦" label="Total Orders" value={`${orders.length}`} sub={`${newOrders.length} need attention`} colorClass="bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300" />
                <StatCard icon="👗" label="Active Products" value={`${activeProducts.length}`} sub={`${products.length} total listed`} colorClass="bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300" />
                <StatCard icon="⭐" label="Best Seller" value="Silk Blouse" sub="31 units sold" colorClass="bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300" />
              </div>

              {/* New orders + Top products */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* New orders */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">🔔 Orders Needing Action</h3>
                    <button onClick={() => setActiveSection('orders')} className="text-xs font-bold text-emerald-600 hover:underline">All Orders →</button>
                  </div>
                  <div className="space-y-2.5">
                    {orders.filter(o => ['NEW', 'CONFIRMED', 'PACKED'].includes(o.status)).slice(0, 4).map(o => (
                      <div key={o.id} className="flex items-center justify-between text-xs py-2 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
                        <div>
                          <div className="font-mono font-bold text-zinc-900 dark:text-white">{o.id}</div>
                          <div className="text-zinc-400">{o.customer} • {o.district}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={o.status} />
                          <button onClick={() => { advanceOrderStatus(o.id); notify(`Order ${o.id} moved to next step.`); }} className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-colors">→ Next</button>
                        </div>
                      </div>
                    ))}
                    {orders.filter(o => ['NEW', 'CONFIRMED', 'PACKED'].includes(o.status)).length === 0 && (
                      <p className="text-xs text-zinc-400 py-4 text-center">✓ No orders need action</p>
                    )}
                  </div>
                </div>

                {/* Top products */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-white">Top Products by Sales</h3>
                    <button onClick={() => setActiveSection('products')} className="text-xs font-bold text-emerald-600 hover:underline">Manage →</button>
                  </div>
                  <div className="space-y-2.5">
                    {[...products].sort((a, b) => b.sales - a.sales).slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center gap-3 text-xs">
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-zinc-900 dark:text-white truncate">{p.name}</div>
                          <div className="text-zinc-400">Rs. {p.price.toLocaleString()} • {p.category}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-black text-zinc-900 dark:text-white">{p.sales}</div>
                          <div className="text-[10px] text-zinc-400">sold</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── PRODUCTS ── */}
          {activeSection === 'products' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">My Products</h1>
                  <p className="text-xs text-zinc-500 mt-0.5">Add, update, and manage every item in your boutique.</p>
                </div>
                <button onClick={openAdd} className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5">
                  + Add Product
                </button>
              </div>

              {/* Product form (add / edit) */}
              {showAddProduct && (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-emerald-200 dark:border-emerald-800 p-5 shadow-md space-y-4">
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-white">{editId ? 'Edit Product' : 'Add New Product'}</h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Product Name</label>
                      <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Handwoven Batik Midi Dress" className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Price (Rs.)</label>
                      <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Stock Quantity</label>
                      <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Category</label>
                      <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Status</label>
                      <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Product['status'] })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        <option value="ACTIVE">Active (Visible)</option>
                        <option value="DRAFT">Draft (Hidden)</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button onClick={saveProduct} className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all">
                      {editId ? 'Save Changes' : 'Add to Shop'}
                    </button>
                    <button onClick={() => setShowAddProduct(false)} className="px-5 py-2 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 font-bold text-xs hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Product table */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-zinc-700">
                    <tr>
                      {['Product', 'Category', 'Price', 'Stock', 'Sales', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left font-bold text-zinc-600 dark:text-zinc-400 text-[11px] uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white max-w-xs">{p.name}</td>
                        <td className="px-4 py-3 text-zinc-500">{p.category}</td>
                        <td className="px-4 py-3 font-bold text-zinc-900 dark:text-white">Rs. {p.price.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`font-bold ${p.stock === 0 ? 'text-rose-600' : 'text-zinc-800 dark:text-zinc-200'}`}>{p.stock}</span>
                        </td>
                        <td className="px-4 py-3 font-bold text-zinc-800 dark:text-zinc-200">{p.sales}</td>
                        <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <button onClick={() => openEdit(p)} className="px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 font-bold text-[10px] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">Edit</button>
                            <button onClick={() => deleteProduct(p.id, p.name)} className="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-bold text-[10px] hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors">Delete</button>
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
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">My Orders</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Orders placed specifically with your boutique. Advance each order from NEW → CONFIRMED → PACKED → DISPATCHED → DELIVERED.</p>
              </div>

              <div className="space-y-3">
                {orders.map(o => (
                  <div key={o.id} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-5 shadow-sm space-y-3">
                    {/* Header row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono font-black text-xs text-zinc-900 dark:text-white">{o.id}</span>
                          <StatusBadge status={o.status} />
                        </div>
                        <div className="text-xs text-zinc-500">{o.customer} • {o.district} • {o.date}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-zinc-900 dark:text-white">Rs. {o.total.toLocaleString()}</span>
                        {o.status !== 'DELIVERED' && (
                          <button
                            onClick={() => { advanceOrderStatus(o.id); notify(`Order ${o.id} advanced.`); }}
                            className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shadow-sm transition-all"
                          >
                            Mark as {STATUS_FLOW[Math.min(STATUS_FLOW.indexOf(o.status) + 1, STATUS_FLOW.length - 1)].replace('_', ' ')} →
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Items */}
                    <div className="border-t border-zinc-100 dark:border-zinc-800 pt-2.5 space-y-1">
                      {o.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <span>{item.name}</span>
                          <span className="font-semibold">×{item.qty}</span>
                        </div>
                      ))}
                    </div>

                    {/* Progress bar */}
                    <div className="flex gap-1 pt-1">
                      {STATUS_FLOW.map((s, i) => (
                        <div key={s} className={`flex-1 h-1 rounded-full transition-all ${STATUS_FLOW.indexOf(o.status) >= i ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SHOP INFO ── */}
          {activeSection === 'shop_info' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <h1 className="text-xl font-black text-zinc-950 dark:text-white font-display">My Shop Info</h1>
                <p className="text-xs text-zinc-500 mt-0.5">Update your boutique name, description, and contact details shown to customers.</p>
              </div>
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-6 shadow-sm">
                <form onSubmit={e => { e.preventDefault(); notify('✓ Shop info updated! Changes visible to customers within a few minutes.'); }} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Shop Name</label>
                      <input value={shopInfo.name} onChange={e => setShopInfo({ ...shopInfo, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Tagline</label>
                      <input value={shopInfo.tagline} onChange={e => setShopInfo({ ...shopInfo, tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Main Category</label>
                      <select value={shopInfo.category} onChange={e => setShopInfo({ ...shopInfo, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500">
                        {['Fashion', 'Skincare', 'Cosmetics', 'Jewellery', 'Bags', 'Handcrafts'].map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">City</label>
                      <input value={shopInfo.city} onChange={e => setShopInfo({ ...shopInfo, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">WhatsApp (visible to customers)</label>
                      <input value={shopInfo.whatsapp} onChange={e => setShopInfo({ ...shopInfo, whatsapp: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                    </div>
                    <div className="col-span-2">
                      <label className="block font-bold mb-1 text-zinc-700 dark:text-zinc-300">Shop Description</label>
                      <textarea rows={4} value={shopInfo.description} onChange={e => setShopInfo({ ...shopInfo, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <button type="submit" className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all">
                      Save Shop Info
                    </button>
                  </div>
                </form>
              </div>

              {/* Note: what seller cannot change */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                <div className="font-bold mb-1">ℹ️ Platform Policies (Admin-Controlled)</div>
                <div className="text-amber-700 dark:text-amber-400 leading-relaxed">Commission rates, delivery fees, and shop status changes (suspension/approval) are managed by the platform administrator and are not editable here.</div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
