'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { addToCart } from '../lib/cart';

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
  isBespoke?: boolean;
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
  rating = 4.9,
  reviewCount = 18,
  isBespoke = false,
}: ProductCardProps) {
  const [added, setAdded] = useState(false);
  const hasDiscount = salePrice && salePrice < basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((basePrice - salePrice!) / basePrice) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      addToCart({
        productId: id,
        productName: name,
        productSlug: slug,
        price: hasDiscount ? salePrice! : basePrice,
        quantity: 1,
        image:
          imageUrl ||
          'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
        shopId: shopSlug,
        shopName: shopName,
        shopSlug: shopSlug,
        variantLabel: brand ? `Brand: ${brand}` : 'Standard',
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {}
  };

  return (
    <div className="group relative bg-white dark:bg-zinc-900/90 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/80 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-950/10 dark:hover:shadow-emerald-950/30 transition-all duration-300 flex flex-col card-hover-effect">
      {/* Image container */}
      <Link href={`/products/${slug}`} className="relative aspect-[4/5] bg-zinc-100 dark:bg-zinc-800/50 overflow-hidden block">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-400">
            <svg className="w-12 h-12 stroke-[1.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 text-white font-extrabold text-[10px] tracking-wider shadow-md uppercase">
              Save {discountPercent}%
            </span>
          )}
          {isBespoke && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/95 text-stone-950 font-bold text-[10px] tracking-wider shadow-md uppercase backdrop-blur-sm">
              ✨ Bespoke Ceylon
            </span>
          )}
        </div>

        {/* Quick Add overlay button */}
        <button
          onClick={handleAddToCart}
          className={`absolute bottom-3 right-3 px-3.5 py-2 rounded-full font-bold text-xs shadow-xl transition-all flex items-center gap-1.5 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 ${
            added
              ? 'bg-emerald-600 text-white translate-y-0 opacity-100 scale-105'
              : 'bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-white hover:bg-emerald-600 hover:text-white'
          }`}
          title="Add to cart"
        >
          {added ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
              <span>Added!</span>
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Quick Add</span>
            </>
          )}
        </button>
      </Link>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          {/* Shop source & category */}
          <div className="flex items-center justify-between text-xs">
            <Link
              href={`/shops/${shopSlug}`}
              className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline flex items-center gap-1.5 group/shop"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="truncate max-w-[130px]">{shopName}</span>
              <svg className="w-3 h-3 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </Link>
            {categoryName && (
              <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                {categoryName}
              </span>
            )}
          </div>

          {/* Title */}
          <Link href={`/products/${slug}`} className="block group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
              {name}
            </h3>
          </Link>
        </div>

        {/* Price & Rating */}
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Price (LKR)</span>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-black text-zinc-950 dark:text-white tracking-tight">
                Rs. {(hasDiscount ? salePrice! : basePrice).toLocaleString()}
              </span>
              {hasDiscount && (
                <span className="text-xs text-zinc-400 line-through">
                  Rs. {basePrice.toLocaleString()}
                </span>
              )}
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-800/60 text-xs font-bold text-amber-800 dark:text-amber-300">
            <span className="text-amber-500 text-sm">★</span>
            <span>{rating}</span>
            <span className="text-amber-600/70 dark:text-amber-400/60 text-[10px]">({reviewCount})</span>
          </div>
        </div>
      </div>
    </div>
  );
}
