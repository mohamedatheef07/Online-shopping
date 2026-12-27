'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface OrderItem {
  id: string;
  date: string;
  total: number;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'DISPATCHED' | 'DELIVERED';
  courier: string;
  trackingNumber: string;
  suborders: {
    shopName: string;
    shopSlug: string;
    items: string;
    fee: number;
    status: string;
  }[];
}

interface SavedAddress {
  id: string;
  title: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  city: string;
  district: string;
  province: string;
  isDefault: boolean;
}

const SRI_LANKA_DISTRICTS = [
  'Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya',
  'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar',
  'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee',
  'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla',
  'Monaragala', 'Ratnapura', 'Kegalle'
];

export default function AccountPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [user, setUser] = useState<any>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [trackingModalOrder, setTrackingModalOrder] = useState<OrderItem | null>(null);

  const [addresses, setAddresses] = useState<SavedAddress[]>([
    {
      id: 'addr_1',
      title: 'Home Address',
      recipientName: 'Kavinda Perera',
      phone: '077 123 4567',
      addressLine1: '45 Havelock Road, Apt 4B',
      city: 'Colombo 05',
      district: 'Colombo',
      province: 'Western',
      isDefault: true,
    },
    {
      id: 'addr_2',
      title: 'Office / Colombo 03',
      recipientName: 'Kavinda Perera',
      phone: '077 123 4567',
      addressLine1: '120 Galle Road, 6th Floor',
      city: 'Kollupitiya, Colombo 03',
      district: 'Colombo',
      province: 'Western',
      isDefault: false,
    },
  ]);

  const [newAddr, setNewAddr] = useState({
    title: 'Vacation Home',
    recipientName: '',
    phone: '',
    addressLine1: '',
    city: '',
    district: 'Galle',
    province: 'Southern',
  });

  const [orders] = useState<OrderItem[]>([
    {
      id: 'ONL-LK-982143',
      date: 'Today, 10:30 AM',
      total: 12300,
      status: 'DISPATCHED',
      courier: 'Domex Courier Lanka',
      trackingNumber: 'DMX-98214-LK',
      suborders: [
        {
          shopName: 'Colombo Threads',
          shopSlug: 'colombo-threads',
          items: 'Handcrafted Batik Floral Maxi Dress (Size M) x 1',
          fee: 350,
          status: 'Handed to Courier (Domex)',
        },
        {
          shopName: 'Ceylon Glow Organics',
          shopSlug: 'ceylon-glow-organics',
          items: 'Ceylon King Coconut Glow Serum (50ml) x 2',
          fee: 350,
          status: 'Dispatched from Kandy Boutique',
        },
      ],
    },
    {
      id: 'ONL-LK-871204',
      date: 'October 12, 2026',
      total: 4450,
      status: 'DELIVERED',
      courier: 'Pronto Lanka Express',
      trackingNumber: 'PRN-87120-LK',
      suborders: [
        {
          shopName: 'Galle Silk Studio',
          shopSlug: 'galle-silk-studio',
          items: 'Pure Silk Hand-Dyed Coastal Sarong x 1',
          fee: 350,
          status: 'Delivered to recipient',
        },
      ],
    },
  ]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('online_user');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        const defaultUser = {
          id: 'usr_demo',
          name: 'Kavinda Perera',
          email: 'customer@dev.local',
          role: 'CUSTOMER',
          phone: '077 123 4567',
        };
        setUser(defaultUser);
        localStorage.setItem('online_user', JSON.stringify(defaultUser));
      }
    } catch (e) {}
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('online_user');
    window.dispatchEvent(new Event('storage'));
    router.push('/login');
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const created: SavedAddress = {
      id: `addr_${Date.now()}`,
      title: newAddr.title || 'Other Address',
      recipientName: newAddr.recipientName || user?.name || 'Customer',
      phone: newAddr.phone || user?.phone || '077 123 4567',
      addressLine1: newAddr.addressLine1,
      city: newAddr.city,
      district: newAddr.district,
      province: newAddr.province,
      isDefault: false,
    };
    setAddresses([...addresses, created]);
    setShowAddressModal(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
      case 'DISPATCHED':
        return 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800';
      case 'PROCESSING':
      case 'CONFIRMED':
        return 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800';
      default:
        return 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      {/* Account Header Hero */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-emerald-950/15 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-5 relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-black text-2xl sm:text-3xl flex items-center justify-center font-serif-luxury shadow-lg shadow-emerald-950/40">
            {user?.name?.charAt(0) || 'K'}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
                {user?.name || 'Customer Account'}
              </h1>
              <span className="px-3 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 text-xs font-bold uppercase tracking-wider">
                {user?.role || 'CUSTOMER'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 flex items-center gap-2">
              <span>✉️ {user?.email}</span>
              <span>•</span>
              <span>🇱🇰 Sri Lanka</span>
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          {user?.role === 'SELLER' && (
            <Link
              href="/dashboard/seller"
              className="px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <span>🏪</span> Seller Dashboard
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link
              href="/dashboard/admin"
              className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
            >
              <span>🛡️</span> Admin Portal
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all backdrop-blur-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3 overflow-x-auto scrollbar-none text-sm font-bold">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>📦</span>
          <span>My Orders & Tracking ({orders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('addresses')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'addresses'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>📍</span>
          <span>Saved Addresses ({addresses.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>👤</span>
          <span>Profile & Security</span>
        </button>
      </div>

      {/* Tab: Orders & Multi-Seller Tracking */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white font-display">
                Active & Past Multi-Seller Orders
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Each boutique dispatches their items independently directly to your doorstep.
              </p>
            </div>
            <Link
              href="/products"
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
            >
              Continue Shopping &rarr;
            </Link>
          </div>

          <div className="space-y-5">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white dark:bg-zinc-900/90 rounded-3xl p-6 sm:p-7 border border-zinc-200/90 dark:border-zinc-800 shadow-sm space-y-5"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-sm font-extrabold text-zinc-900 dark:text-white">
                        #{ord.id}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getStatusColor(
                          ord.status,
                        )}`}
                      >
                        {ord.status}
                      </span>
                      <span className="text-xs text-zinc-500">• {ord.date}</span>
                    </div>
                    <div className="text-xs text-zinc-500 flex items-center gap-2">
                      <span>Courier: <strong className="text-zinc-700 dark:text-zinc-300">{ord.courier}</strong></span>
                      <span>•</span>
                      <span>Tracking: <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{ord.trackingNumber}</span></span>
                    </div>
                  </div>

                  <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2">
                    <span className="text-xs text-zinc-400 uppercase font-semibold">Total Paid</span>
                    <span className="text-xl font-black text-zinc-950 dark:text-white font-display">
                      Rs. {ord.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Multi-step fulfillment progression indicator */}
                <div className="py-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Doorstep Delivery Progress:
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-emerald-600 shadow-xs"></div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">1. Placed</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2 rounded-full bg-emerald-600 shadow-xs"></div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">2. Confirmed</span>
                    </div>
                    <div className="space-y-1">
                      <div className={`h-2 rounded-full ${ord.status === 'DISPATCHED' || ord.status === 'DELIVERED' ? 'bg-emerald-600' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
                      <span className={`text-[10px] font-bold ${ord.status === 'DISPATCHED' || ord.status === 'DELIVERED' ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-400'}`}>
                        3. In Transit
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className={`h-2 rounded-full ${ord.status === 'DELIVERED' ? 'bg-emerald-600' : 'bg-zinc-200 dark:bg-zinc-800'}`}></div>
                      <span className={`text-[10px] font-bold ${ord.status === 'DELIVERED' ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-400'}`}>
                        4. Delivered
                      </span>
                    </div>
                  </div>
                </div>

                {/* Suborders breakdown by boutique */}
                <div className="space-y-2.5 pt-2">
                  <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Boutique Suborders ({ord.suborders.length} Shops Participating):
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ord.suborders.map((sub, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/70 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <Link
                            href={`/shops/${sub.shopSlug}`}
                            className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1"
                          >
                            <span>🏬</span> {sub.shopName}
                          </Link>
                          <span className="text-zinc-400 font-mono text-[11px]">Fee: Rs. {sub.fee}</span>
                        </div>
                        <p className="text-xs text-zinc-700 dark:text-zinc-200 font-medium">
                          {sub.items}
                        </p>
                        <div className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1 pt-1 border-t border-zinc-100 dark:border-zinc-700">
                          <span>⏱️</span> Status: {sub.status}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer action button */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setTrackingModalOrder(ord)}
                    className="px-4 py-2 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-white transition-all shadow-xs flex items-center gap-1.5"
                  >
                    <span>🔍</span> Live Courier Tracking Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Saved Addresses */}
      {activeTab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white font-display">
                Saved Sri Lankan Delivery Addresses
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Delivering to all 25 districts with standard and express couriers.
              </p>
            </div>
            <button
              onClick={() => setShowAddressModal(true)}
              className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>+</span> Add New Address
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm space-y-3 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <span>📍</span> {addr.title}
                  </span>
                  {addr.isDefault && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px] uppercase tracking-wider">
                      DEFAULT
                    </span>
                  )}
                </div>

                <div className="text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
                  <div className="font-semibold text-zinc-800 dark:text-zinc-100">{addr.recipientName}</div>
                  <div>{addr.addressLine1}</div>
                  <div>{addr.city}, {addr.district} District</div>
                  <div className="text-zinc-400">{addr.province} Province • Sri Lanka</div>
                  <div className="text-emerald-600 dark:text-emerald-400 font-semibold pt-1">
                    📞 {addr.phone}
                  </div>
                </div>

                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center text-xs">
                  <span className="text-zinc-400">Islandwide Courier Verified</span>
                  <button
                    onClick={() => {
                      setAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === addr.id })));
                    }}
                    className={`font-semibold hover:underline ${
                      addr.isDefault ? 'text-zinc-400 cursor-default' : 'text-emerald-600'
                    }`}
                  >
                    {addr.isDefault ? 'Default Address' : 'Set as Default'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Profile & Security */}
      {activeTab === 'profile' && (
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-zinc-200/80 dark:border-zinc-800 shadow-sm space-y-6 max-w-2xl">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white font-display">
            Personal Profile & Credentials
          </h2>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                defaultValue={user?.name || 'Kavinda Perera'}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                defaultValue={user?.email || 'customer@dev.local'}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800/50 text-sm text-zinc-500 cursor-not-allowed"
              />
              <span className="text-[10px] text-zinc-400 mt-0.5 block">
                Primary login credential for On•Line Ceylon.
              </span>
            </div>

            <div>
              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Contact Phone (SMS updates)
              </label>
              <input
                type="tel"
                defaultValue={user?.phone || '077 123 4567'}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => alert('Profile changes saved successfully!')}
                className="px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Add Sri Lankan Delivery Address
              </h3>
              <button
                onClick={() => setShowAddressModal(false)}
                className="text-zinc-400 hover:text-zinc-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Address Label (e.g. Home, Office, Studio)</label>
                <input
                  type="text"
                  required
                  value={newAddr.title}
                  onChange={(e) => setNewAddr({ ...newAddr, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15 Temple Road, Galle Fort"
                  value={newAddr.addressLine1}
                  onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">City / Town</label>
                  <input
                    type="text"
                    required
                    placeholder="Galle"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">District (25 Districts)</label>
                  <select
                    value={newAddr.district}
                    onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(false)}
                  className="px-4 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tracking Modal */}
      {trackingModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Live Courier Dispatch Status
                </h3>
                <span className="text-xs text-emerald-600 font-mono font-bold">
                  #{trackingModalOrder.id} • {trackingModalOrder.courier}
                </span>
              </div>
              <button
                onClick={() => setTrackingModalOrder(null)}
                className="text-zinc-400 hover:text-zinc-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                <div className="font-bold">Waybill Tracking Number: {trackingModalOrder.trackingNumber}</div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">
                  Package inspected and dispatched via Islandwide Express Hub.
                </div>
              </div>

              <div className="border-l-2 border-emerald-500 pl-4 space-y-3 pt-2">
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">Out for Delivery in Colombo 05</div>
                  <div className="text-[11px] text-zinc-400">Today at 08:45 AM • Domex Courier Rider Assigned</div>
                </div>
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">Departed Central Sorting Facility</div>
                  <div className="text-[11px] text-zinc-400">Yesterday at 09:12 PM • Orugodawatta Logistics Hub</div>
                </div>
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">Picked up from Participating Boutiques</div>
                  <div className="text-[11px] text-zinc-400">Yesterday at 03:30 PM • Colombo Threads & Ceylon Glow</div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setTrackingModalOrder(null)}
                className="w-full py-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold text-xs"
              >
                Close Tracking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
