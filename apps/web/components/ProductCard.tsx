'use client';

import React from 'react';
import Link from 'next/link';

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  brand?: string;
  basePrice: number;
  salePrice?: number | null;
  imageUrl?: string;
  shopName: string;
  shopSlug: string;
  categoryName?: string;
  rating?: number;
  reviewCount?: number;
}

export default function ProductCard({
  id,
  name,
  slug,
  brand,
  basePrice,
  salePrice,
  imageUrl,
  shopName,
  shopSlug,
  categoryName,
  rating = 4.8,
  reviewCount = 12,
}: ProductCardProps) {
  const hasDiscount = salePrice && salePrice < basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - salePrice!) / basePrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const current = parseInt(localStorage.getItem('online_cart_count') || '0', 10);
      localStorage.setItem('online_cart_count', (current + 1).toString());
      window.dispatchEvent(new Event('storage'));
    } catch (err) {}
  };

  return (
    <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden hover:shadow-xl hover:shadow-zinc-200/50 dark:hover:shadow-zinc-950/60 transition-all duration-300 flex flex-col">
      {/* Image container */}
      <Link href={`/products/${slug}`} className="relative aspect-[4/5] bg-zinc-100 dark:bg-zinc-800 overflow-hidden block">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-400">
            <svg className="w-12 h-12 stroke-[1.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-3 left-3 px-2 py-1 rounded-md bg-rose-500 text-white font-bold text-[11px] tracking-wider shadow-sm">
            {discountPercent}% OFF
          </span>
        )}

        {/* Quick Add overlay button */}
        <button
          onClick={handleAddToCart}
          className="absolute bottom-3 right-3 p-2.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white shadow-md hover:bg-emerald-600 hover:text-white transition-all transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
          title="Add to cart"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </Link>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Shop source */}
          <div className="flex items-center justify-between text-xs mb-1">
            <Link
              href={`/shops/${shopSlug}`}
              className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline flex items-center gap-1"
            >
              <span>{shopName}</span>
              <svg className="w-3 h-3 text-emerald-500 inline" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </Link>
            {categoryName && (
              <span className="text-zinc-400 text-[11px]">{categoryName}</span>
            )}
          </div>

          {/* Title */}
          <Link href={`/products/${slug}`} className="block">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
              {name}
            </h3>
          </Link>
        </div>

        {/* Price & Rating */}
        <div className="mt-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              Rs. {(hasDiscount ? salePrice! : basePrice).toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-xs text-zinc-400 line-through">
                Rs. {basePrice.toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex items-center text-xs text-amber-500 font-medium gap-0.5">
            <span>★</span>
            <span className="text-zinc-700 dark:text-zinc-300">{rating}</span>
            <span className="text-zinc-400 text-[10px]">({reviewCount})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
