'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CartItem,
  getCartItems,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartCoupon,
  setCartCoupon,
} from '../../lib/cart';

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadCart = () => {
    const current = getCartItems();
    const savedCoupon = getCartCoupon();
    setItems(current);
    if (savedCoupon) {
      setCouponCode(savedCoupon);
      setCouponApplied(true);
    } else {
      setCouponApplied(false);
    }
    setIsLoaded(true);
  };

  useEffect(() => {
    loadCart();
    window.addEventListener('storage', loadCart);
    window.addEventListener('cart_updated', loadCart as EventListener);

    return () => {
      window.removeEventListener('storage', loadCart);
      window.removeEventListener('cart_updated', loadCart as EventListener);
    };
  }, []);

  const handleUpdateQuantity = (id: string, delta: number) => {
    const updated = updateCartQuantity(id, delta);
    setItems(updated);
  };

  const handleRemoveItem = (id: string) => {
    const updated = removeFromCart(id);
    setItems(updated);
  };

  const handleClearCart = () => {
    clearCart();
    setItems([]);
    setCouponCode('');
    setCouponApplied(false);
  };

  // Group by shop
  const shopGroups = items.reduce((acc, item) => {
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

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalDelivery = Object.keys(shopGroups).length * 350;
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = Math.max(0, subtotal + totalDelivery - discount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wider uppercase px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
            Multi-Vendor Basket
          </span>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-white font-display mt-2">
            Your Shopping Cart
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {items.length} item{items.length === 1 ? '' : 's'} across{' '}
            {Object.keys(shopGroups).length} independent Sri Lankan boutique
            {Object.keys(shopGroups).length === 1 ? '' : 's'}
          </p>
        </div>

        {items.length > 0 && (
          <button
            onClick={handleClearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>🗑️</span> Clear All Items
          </button>
        )}
      </div>

      {!isLoaded ? (
        <div className="p-16 text-center text-sm text-zinc-400">Loading your cart...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 text-3xl flex items-center justify-center mx-auto">
            🛍️
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
            Your shopping cart is empty
          </h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Explore authentic dresses, organic Ceylon skincare, shoes, and handcrafted goods from independent Sri Lankan boutiques.
          </p>
          <div className="pt-2">
            <Link
              href="/products"
              className="px-7 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all inline-block"
            >
              Explore Products Catalog &rarr;
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart items grouped by shop */}
          <div className="lg:col-span-8 space-y-6">
            {Object.entries(shopGroups).map(([shopId, group]) => {
              const shopSubtotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0);

              return (
                <div
                  key={shopId}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 overflow-hidden shadow-sm"
                >
                  {/* Shop header */}
                  <div className="p-4 sm:px-6 bg-zinc-50/80 dark:bg-zinc-800/50 border-b border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-sm font-bold">
                        🏬
                      </span>
                      <div>
                        <Link
                          href={`/shops/${group.shopSlug}`}
                          className="font-bold text-sm text-zinc-900 dark:text-white hover:text-emerald-600 transition-colors flex items-center gap-1.5"
                        >
                          <span>{group.shopName}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                            Verified Boutique
                          </span>
                        </Link>
                        <span className="text-[11px] text-zinc-500 block">
                          Dispatched directly by boutique • Courier fee Rs. {group.deliveryFee}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Subtotal: Rs. {shopSubtotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Items in this shop */}
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {group.items.map((item) => (
                      <div key={item.id} className="p-4 sm:p-6 flex gap-4 items-center">
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-20 h-24 object-cover rounded-2xl bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200/60 dark:border-zinc-700"
                        />
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="font-bold text-sm text-zinc-900 dark:text-white hover:text-emerald-600 line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          {item.variantLabel && (
                            <div className="text-xs text-zinc-500 mt-0.5 font-medium">
                              {item.variantLabel}
                            </div>
                          )}
                          <div className="text-base font-extrabold text-zinc-950 dark:text-white mt-2">
                            Rs. {item.price.toLocaleString()}
                          </div>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-full bg-zinc-50 dark:bg-zinc-800 p-0.5">
                            <button
                              onClick={() => handleUpdateQuantity(item.id, -1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 font-bold"
                              title="Decrease quantity"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-zinc-900 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleUpdateQuantity(item.id, 1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 font-bold"
                              title="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-2 text-zinc-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40"
                            title="Remove item"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 p-6 shadow-sm sticky top-24 space-y-6">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-display">
                Order Summary
              </h2>

              {/* Coupon input */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
                  Promo / Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. CEYLON10"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase"
                  />
                  <button
                    onClick={() => {
                      if (couponCode.trim()) {
                        setCartCoupon(couponCode);
                        setCouponApplied(true);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponApplied && (
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    ✓ 10% Discount applied!
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-sm">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400 text-xs">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-zinc-600 dark:text-zinc-400 text-xs">
                  <span>
                    Islandwide Delivery ({Object.keys(shopGroups).length} shop
                    {Object.keys(shopGroups).length === 1 ? '' : 's'})
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    Rs. {totalDelivery.toLocaleString()}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 text-xs">
                    <span>Promo Discount (10%)</span>
                    <span className="font-bold">- Rs. {discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-baseline">
                  <span className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Grand Total
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-display">
                    Rs. {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full py-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center block shadow-lg shadow-emerald-600/30 transition-all text-sm hover:scale-[1.01]"
              >
                Proceed to Multi-Seller Checkout &rarr;
              </Link>

              <div className="flex items-center justify-center gap-3 text-[11px] text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                <span>🛡️ 100% Curated Lankan Boutiques</span>
                <span>•</span>
                <span>💵 Cash on Delivery</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
