'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProductCard from '../../../components/ProductCard';

function ShopProfileContent() {
  const params = useParams();
  const slug = params?.slug as string;

  // Mock shop details
  const shop = {
    name: slug === 'colombo-threads' ? 'Colombo Threads' : 'Boutique Store',
    slug,
    category: 'Dresses and Clothing',
    city: 'Colombo 03',
    district: 'Colombo',
    province: 'Western',
    rating: 4.9,
    reviewCount: 56,
    description:
      'Colombo Threads is an independent Sri Lankan apparel label dedicated to contemporary handloom fashion, breathable linen garments, and bespoke resort dresses inspired by the colors of the island.',
    phone: '+94 11 234 5678',
    joinedDate: 'Joined March 2025',
    products: [
      {
        id: 'prod_1',
        name: 'Handcrafted Batik Floral Maxi Dress',
        slug: 'handcrafted-batik-floral-maxi-dress',
        brand: 'Colombo Threads',
        basePrice: 6500,
        salePrice: 5200,
        shopName: 'Colombo Threads',
        shopSlug: 'colombo-threads',
        categoryName: 'Dresses',
        imageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
        rating: 4.9,
        reviewCount: 28,
      },
      {
        id: 'prod_5',
        name: 'Pure Silk Hand-Dyed Coastal Sarong',
        slug: 'pure-silk-hand-dyed-coastal-sarong',
        brand: 'Colombo Threads',
        basePrice: 4800,
        salePrice: 4100,
        shopName: 'Colombo Threads',
        shopSlug: 'colombo-threads',
        categoryName: 'Dresses',
        imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
        rating: 4.8,
        reviewCount: 31,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Shop Profile Banner */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-sm mb-12">
        <div className="h-40 sm:h-52 bg-gradient-to-r from-emerald-600 via-teal-700 to-zinc-900 p-6 flex items-end"></div>

        <div className="px-6 sm:px-10 pb-8 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-16 mb-6">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white dark:bg-zinc-800 border-4 border-white dark:border-zinc-900 shadow-xl flex items-center justify-center text-3xl font-black text-emerald-600 font-serif">
                {shop.name.charAt(0)}
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white">
                    {shop.name}
                  </h1>
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center font-bold" title="Verified Sri Lankan Boutique">
                    ✓
                  </span>
                </div>
                <div className="text-xs text-zinc-500 flex items-center gap-2 mt-1">
                  <span>📍 {shop.city}, {shop.district}</span>
                  <span>•</span>
                  <span>{shop.category}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs text-center">
                <div className="font-bold text-amber-500">★ {shop.rating}</div>
                <div className="text-[10px] text-zinc-400">{shop.reviewCount} customer reviews</div>
              </div>
            </div>
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
            {shop.description}
          </p>
        </div>
      </div>

      {/* Shop Products Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
              Boutique Collection
            </h2>
            <p className="text-xs text-zinc-500">
              {shop.products.length} products crafted by {shop.name}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shop.products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ShopProfilePage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-zinc-500">Loading boutique details...</div>}>
      <ShopProfileContent />
    </Suspense>
  );
}
