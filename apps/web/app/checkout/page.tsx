'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function CheckoutPage() {
  const [formData, setFormData] = useState({
    recipientName: 'Kavinda Perera',
    phone: '077 123 4567',
    addressLine1: '45 Havelock Road',
    addressLine2: 'Apt 4B',
    city: 'Colombo 05',
    district: 'Colombo',
    province: 'Western',
    postalCode: '00500',
    notes: 'Please call before delivery',
    paymentMethod: 'CASH_ON_DELIVERY',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState<any>(null);

  const subtotal = 11600;
  const shopsCount = 2;
  const deliveryTotal = shopsCount * 350;
  const grandTotal = subtotal + deliveryTotal;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setOrderComplete({
        orderId: `ONL-${Date.now().toString().slice(-6)}`,
        date: 'October 25, 2026',
        grandTotal,
        paymentMethod: formData.paymentMethod,
        recipient: formData.recipientName,
        address: `${formData.addressLine1}, ${formData.city}`,
        suborders: [
          {
            shopName: 'Colombo Threads',
            itemsCount: 1,
            deliveryFee: 350,
            status: 'Processing (Pending Dispatch)',
          },
          {
            shopName: 'Ceylon Glow Organics',
            itemsCount: 2,
            deliveryFee: 350,
            status: 'Processing (Pending Dispatch)',
          },
        ],
      });
      try {
        localStorage.setItem('online_cart_count', '0');
        window.dispatchEvent(new Event('storage'));
      } catch (err) {}
    }, 1200);
  };

  if (orderComplete) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-4xl flex items-center justify-center mx-auto shadow-inner">
          ✓
        </div>

        <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white">
          Order Confirmed!
        </h1>

        <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
          Thank you for your order, <strong>{orderComplete.recipient}</strong>. Your multi-seller order has been successfully placed.
        </p>

        {/* Order Details Receipt Box */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 text-left shadow-md space-y-6 max-w-xl mx-auto">
          <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="text-xs text-zinc-400 uppercase font-bold">Order Reference</div>
              <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                #{orderComplete.orderId}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-zinc-400 uppercase font-bold">Total Amount</div>
              <div className="text-lg font-black text-zinc-900 dark:text-white">
                Rs. {orderComplete.grandTotal.toLocaleString()}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider mb-2">
              Fulfilment Breakdown ({orderComplete.suborders.length} Participating Shops)
            </h3>
            <div className="space-y-3">
              {orderComplete.suborders.map((sub: any, i: number) => (
                <div key={i} className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-zinc-900 dark:text-white">🏬 {sub.shopName}</div>
                    <div className="text-zinc-500 mt-0.5">{sub.itemsCount} item(s) • Courier fee: Rs. {sub.deliveryFee}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-semibold text-[11px]">
                    {sub.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-xs text-zinc-500 space-y-1">
            <div><strong>Shipping to:</strong> {orderComplete.address}</div>
            <div><strong>Payment:</strong> {orderComplete.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on Delivery (Pay upon arrival)' : 'Card Payment Confirmed'}</div>
          </div>
        </div>

        <div className="pt-4 flex justify-center gap-4">
          <Link
            href="/"
            className="px-8 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Multi-Seller Checkout
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Complete your purchase. Items will be dispatched directly by each registered shop.
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment Details */}
        <div className="lg:col-span-7 space-y-8">
          {/* Shipping Address */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>📍</span> 1. Delivery Address (Sri Lanka)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Recipient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.recipientName}
                  onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phone Number (for courier) *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={formData.addressLine1}
                onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  City / Town *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  District *
                </label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Province *
                </label>
                <input
                  type="text"
                  required
                  value={formData.province}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <span>💳</span> 2. Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  formData.paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 ring-1 ring-emerald-600'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CASH_ON_DELIVERY"
                    checked={formData.paymentMethod === 'CASH_ON_DELIVERY'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="accent-emerald-600"
                  />
                  <div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-white">
                      Cash on Delivery (COD)
                    </div>
                    <div className="text-xs text-zinc-500">
                      Pay cash directly to the courier upon delivery at your doorstep
                    </div>
                  </div>
                </div>
                <span className="text-xl">💵</span>
              </label>

              <label
                className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                  formData.paymentMethod === 'CARD_PAYMENT'
                    ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30 ring-1 ring-emerald-600'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD_PAYMENT"
                    checked={formData.paymentMethod === 'CARD_PAYMENT'}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="accent-emerald-600"
                  />
                  <div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-white">
                      Debit / Credit Card (Simulated)
                    </div>
                    <div className="text-xs text-zinc-500">
                      Visa, MasterCard, or LankaPay via secure gateway simulation
                    </div>
                  </div>
                </div>
                <span className="text-xl">💳</span>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-6 sm:p-8 shadow-sm space-y-6 sticky top-24">
            <h2 className="text-base font-bold text-zinc-900 dark:text-white">
              Order Breakdown
            </h2>

            <div className="space-y-3 text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
              <div className="pt-2 flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Handcrafted Batik Floral Maxi Dress (x1)</span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. 5,200</span>
              </div>
              <div className="pt-2 flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Ceylon Glow Serum 50ml (x2)</span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. 6,400</span>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Items Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. {subtotal.toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Islandwide Delivery (2 Shops @ Rs. 350)</span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. {deliveryTotal.toLocaleString()}</span>
              </div>

              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-baseline">
                <span className="text-base font-bold text-zinc-900 dark:text-white">Total Amount</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  Rs. {grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Placing Multi-Seller Order...' : 'Confirm & Place Order'}
            </button>

            <div className="text-center text-[11px] text-zinc-400">
              🔒 256-bit SSL encrypted & authorized directly under platform terms.
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
