'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getCartItems, getCartCoupon, clearCart, CartItem } from '../../lib/cart';

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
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

  useEffect(() => {
    const syncCheckoutCart = () => {
      setCartItems(getCartItems());
      setCouponCode(getCartCoupon());
      setIsLoaded(true);
    };
    syncCheckoutCart();
    window.addEventListener('storage', syncCheckoutCart);
    window.addEventListener('cart_updated', syncCheckoutCart as EventListener);
    return () => {
      window.removeEventListener('storage', syncCheckoutCart);
      window.removeEventListener('cart_updated', syncCheckoutCart as EventListener);
    };
  }, []);

  // Group by shop
  const shopGroups = cartItems.reduce((acc, item) => {
    const key = item.shopId || item.shopSlug || 'default_shop';
    if (!acc[key]) {
      acc[key] = {
        shopName: item.shopName,
        shopSlug: item.shopSlug,
        items: [],
        deliveryFee: 350,
      };
    }
    acc[key].items.push(item);
    return acc;
  }, {} as Record<string, { shopName: string; shopSlug: string; items: CartItem[]; deliveryFee: number }>);

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shopsCount = Object.keys(shopGroups).length;
  const deliveryTotal = shopsCount * 350;
  const discount = couponCode ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = Math.max(0, subtotal + deliveryTotal - discount);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    setIsSubmitting(true);

    const snapshotItems = [...cartItems];
    const snapshotGroups = Object.values(shopGroups);
    const snapshotGrandTotal = grandTotal;

    setTimeout(() => {
      setIsSubmitting(false);

      const generatedSuborders = snapshotGroups.map((group) => ({
        shopName: group.shopName,
        itemsCount: group.items.reduce((s, i) => s + i.quantity, 0),
        itemsSummary: group.items.map((i) => `${i.productName} (x${i.quantity})`).join(', '),
        deliveryFee: group.deliveryFee,
        status: 'Processing (Pending Boutique Dispatch)',
      }));

      setOrderComplete({
        orderId: `ONL-LK-${Date.now().toString().slice(-6)}`,
        date: 'Today, 2026',
        grandTotal: snapshotGrandTotal,
        itemCount: snapshotItems.reduce((s, i) => s + i.quantity, 0),
        paymentMethod: formData.paymentMethod,
        recipient: formData.recipientName,
        address: `${formData.addressLine1}, ${formData.city}, ${formData.district}`,
        suborders: generatedSuborders,
      });

      clearCart();
      setCartItems([]);
      setCouponCode('');
    }, 1000);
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
                    {sub.itemsSummary && (
                      <div className="text-zinc-600 dark:text-zinc-300 mt-0.5">{sub.itemsSummary}</div>
                    )}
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

  if (!isLoaded) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-zinc-500">
        Loading checkout...
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 text-3xl flex items-center justify-center mx-auto">
            🛍️
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
            Your cart is empty
          </h1>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Add products to your shopping cart before proceeding to multi-seller checkout.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/products"
              className="px-7 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all"
            >
              Browse Products &rarr;
            </Link>
            <Link
              href="/cart"
              className="px-7 py-3 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold text-sm transition-all"
            >
              Back to Cart
            </Link>
          </div>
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
                <select
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 text-zinc-900 dark:text-zinc-100"
                >
                  <option value="Colombo">Colombo (Western)</option>
                  <option value="Gampaha">Gampaha (Western)</option>
                  <option value="Kalutara">Kalutara (Western)</option>
                  <option value="Kandy">Kandy (Central)</option>
                  <option value="Matale">Matale (Central)</option>
                  <option value="Nuwara Eliya">Nuwara Eliya (Central)</option>
                  <option value="Galle">Galle (Southern)</option>
                  <option value="Matara">Matara (Southern)</option>
                  <option value="Hambantota">Hambantota (Southern)</option>
                  <option value="Jaffna">Jaffna (Northern)</option>
                  <option value="Kilinochchi">Kilinochchi (Northern)</option>
                  <option value="Mannar">Mannar (Northern)</option>
                  <option value="Vavuniya">Vavuniya (Northern)</option>
                  <option value="Mullaitivu">Mullaitivu (Northern)</option>
                  <option value="Batticaloa">Batticaloa (Eastern)</option>
                  <option value="Ampara">Ampara (Eastern)</option>
                  <option value="Trincomalee">Trincomalee (Eastern)</option>
                  <option value="Kurunegala">Kurunegala (North Western)</option>
                  <option value="Puttalam">Puttalam (North Western)</option>
                  <option value="Anuradhapura">Anuradhapura (North Central)</option>
                  <option value="Polonnaruwa">Polonnaruwa (North Central)</option>
                  <option value="Badulla">Badulla (Uva)</option>
                  <option value="Monaragala">Monaragala (Uva)</option>
                  <option value="Ratnapura">Ratnapura (Sabaragamuwa)</option>
                  <option value="Kegalle">Kegalle (Sabaragamuwa)</option>
                </select>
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
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Order Breakdown
              </h2>
              <Link href="/cart" className="text-xs font-semibold text-emerald-600 hover:underline">
                Edit Cart
              </Link>
            </div>

            <div className="space-y-4 text-xs">
              {Object.entries(shopGroups).map(([shopId, group]) => (
                <div
                  key={shopId}
                  className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between font-bold text-zinc-900 dark:text-white pb-1.5 border-b border-zinc-200/70 dark:border-zinc-700/70">
                    <span>🏬 {group.shopName}</span>
                    <span className="text-[11px] font-medium text-zinc-500">
                      Courier: Rs. {group.deliveryFee.toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.items.map((item) => (
                      <div key={item.id} className="flex justify-between gap-3 items-start">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-10 h-10 rounded-lg object-cover bg-zinc-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-1">
                              {item.productName} (x{item.quantity})
                            </div>
                            {item.variantLabel && (
                              <div className="text-[11px] text-zinc-500 truncate">
                                {item.variantLabel}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="font-semibold text-zinc-900 dark:text-white shrink-0">
                          Rs. {(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-sm">
              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>Items Subtotal</span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. {subtotal.toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                <span>
                  Islandwide Delivery ({shopsCount} Shop{shopsCount === 1 ? '' : 's'} @ Rs. 350)
                </span>
                <span className="font-semibold text-zinc-900 dark:text-white">Rs. {deliveryTotal.toLocaleString()}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo ({couponCode} - 10%)</span>
                  <span className="font-semibold">- Rs. {discount.toLocaleString()}</span>
                </div>
              )}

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
