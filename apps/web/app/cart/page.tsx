'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface MockCartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel?: string;
  price: number;
  quantity: number;
  image: string;
  shopId: string;
  shopName: string;
  shopSlug: string;
}

const INITIAL_CART_ITEMS: MockCartItem[] = [
  {
    id: 'ci_1',
    productId: 'prod_1',
    productName: 'Handcrafted Batik Floral Maxi Dress',
    productSlug: 'handcrafted-batik-floral-maxi-dress',
    variantLabel: 'Size: M / Color: Indigo',
    price: 5200,
    quantity: 1,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
    shopId: 'shop_1',
    shopName: 'Colombo Threads',
    shopSlug: 'colombo-threads',
  },
  {
    id: 'ci_2',
    productId: 'prod_2',
    productName: 'Ceylon King Coconut & Turmeric Glow Serum (50ml)',
    productSlug: 'ceylon-king-coconut-turmeric-glow-serum',
    variantLabel: 'Standard 50ml dropper bottle',
    price: 3200,
    quantity: 2,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    shopId: 'shop_2',
    shopName: 'Ceylon Glow Organics',
    shopSlug: 'ceylon-glow-organics',
  },
];

export default function CartPage() {
  const [items, setItems] = useState<MockCartItem[]>(INITIAL_CART_ITEMS);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const next = item.quantity + delta;
            return next > 0 ? { ...item, quantity: next } : null;
          }
          return item;
        })
        .filter(Boolean) as MockCartItem[],
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Group by shop
  const shopGroups = items.reduce((acc, item) => {
    if (!acc[item.shopId]) {
      acc[item.shopId] = {
        shopName: item.shopName,
        shopSlug: item.shopSlug,
        items: [],
        deliveryFee: 350,
      };
    }
    acc[item.shopId].items.push(item);
    return acc;
  }, {} as Record<string, { shopName: string; shopSlug: string; items: MockCartItem[]; deliveryFee: number }>);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalDelivery = Object.keys(shopGroups).length * 350;
  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const grandTotal = subtotal + totalDelivery - discount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Your Shopping Cart
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          {items.length} unique item{items.length === 1 ? '' : 's'} across {Object.keys(shopGroups).length} independent Sri Lankan boutique{Object.keys(shopGroups).length === 1 ? '' : 's'}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-zinc-50 dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
          <div className="text-5xl mb-4">🛍️</div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
            Your cart is currently empty
          </h2>
          <p className="text-sm text-zinc-500 mb-6 max-w-sm mx-auto">
            Discover unique clothing, skincare, cosmetics, and accessories from Lankan artisans.
          </p>
          <Link
            href="/products"
            className="px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart items grouped by shop */}
          <div className="lg:col-span-8 space-y-8">
            {Object.entries(shopGroups).map(([shopId, group]) => {
              const shopSubtotal = group.items.reduce((s, i) => s + i.price * i.quantity, 0);

              return (
                <div
                  key={shopId}
                  className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm"
                >
                  {/* Shop header */}
                  <div className="p-4 sm:px-6 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🏬</span>
                      <div>
                        <Link
                          href={`/shops/${group.shopSlug}`}
                          className="font-bold text-sm text-zinc-900 dark:text-white hover:text-emerald-600 transition-colors"
                        >
                          {group.shopName}
                        </Link>
                        <span className="text-[11px] text-zinc-500 block">
                          Dispatched directly by seller • Courier fee Rs. {group.deliveryFee}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Subtotal: Rs. {shopSubtotal.toLocaleString()}
                    </span>
                  </div>

                  {/* Items in this shop */}
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {group.items.map((item) => (
                      <div key={item.id} className="p-4 sm:p-6 flex gap-4 items-center">
                        <img
                          src={item.image}
                          alt={item.productName}
                          className="w-20 h-24 object-cover rounded-xl bg-zinc-100 dark:bg-zinc-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.productSlug}`}
                            className="font-semibold text-sm text-zinc-900 dark:text-white hover:text-emerald-600 line-clamp-1"
                          >
                            {item.productName}
                          </Link>
                          {item.variantLabel && (
                            <div className="text-xs text-zinc-400 mt-0.5">{item.variantLabel}</div>
                          )}
                          <div className="text-sm font-bold text-zinc-900 dark:text-white mt-2">
                            Rs. {item.price.toLocaleString()}
                          </div>
                        </div>

                        {/* Quantity controls */}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center border border-zinc-300 dark:border-zinc-700 rounded-full bg-zinc-50 dark:bg-zinc-800">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 font-bold"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-bold text-zinc-900 dark:text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 font-bold"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-zinc-400 hover:text-rose-500 transition-colors"
                            title="Remove item"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-6 shadow-sm sticky top-24 space-y-6">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                Order Summary
              </h2>

              {/* Coupon input */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Promo / Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter code"
                    className="flex-1 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 uppercase"
                  />
                  <button
                    onClick={() => {
                      if (couponCode.trim()) setCouponApplied(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800"
                  >
                    Apply
                  </button>
                </div>
                {couponApplied && (
                  <div className="text-xs text-emerald-600 font-medium">
                    ✓ 10% discount applied!
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-sm">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    Rs. {subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>
                    Islandwide Delivery ({Object.keys(shopGroups).length} shop{Object.keys(shopGroups).length === 1 ? '' : 's'})
                  </span>
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    Rs. {totalDelivery.toLocaleString()}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-semibold">- Rs. {discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-baseline">
                  <span className="text-base font-bold text-zinc-900 dark:text-white">
                    Grand Total
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    Rs. {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full py-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center block shadow-lg shadow-emerald-600/30 transition-all text-sm"
              >
                Proceed to Multi-Seller Checkout
              </Link>

              <div className="flex items-center justify-center gap-4 text-xs text-zinc-400 pt-2">
                <span>🛡️ Bank Level Security</span>
                <span>•</span>
                <span>💵 Cash on Delivery Available</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
