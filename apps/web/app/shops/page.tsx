'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ShopItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  city: string;
  district: string;
  rating: number;
  description: string;
  productCount: number;
  logoBg: string;
}

const ALL_SHOPS: ShopItem[] = [
  {
    id: 's_1',
    name: 'Colombo Threads',
    slug: 'colombo-threads',
    category: 'Dresses and Clothing',
    city: 'Colombo 03',
    district: 'Colombo',
    rating: 4.9,
    description: 'Bespoke handloom dresses, linen shirts, resort wear, and contemporary Sri Lankan fashion apparel.',
    productCount: 42,
    logoBg: 'from-emerald-500 to-teal-700',
  },
  {
    id: 's_2',
    name: 'Ceylon Glow Organics',
    slug: 'ceylon-glow-organics',
    category: 'Skincare',
    city: 'Kandy',
    district: 'Kandy',
    rating: 5.0,
    description: 'Artisanal Ayurvedic skincare formulated with king coconut, sandalwood, turmeric, and local botanicals.',
    productCount: 28,
    logoBg: 'from-amber-500 to-orange-600',
  },
  {
    id: 's_3',
    name: 'Galle Silk Studio',
    slug: 'galle-silk-studio',
    category: 'Dresses and Clothing',
    city: 'Galle Fort',
    district: 'Galle',
    rating: 4.8,
    description: 'Authentic Southern batik silk wraps, hand-dyed sarongs, and elegant coastal vacation dresses.',
    productCount: 35,
    logoBg: 'from-indigo-500 to-purple-700',
  },
  {
    id: 's_4',
    name: 'Kandy Leather Works',
    slug: 'kandy-leather-works',
    category: 'Bags',
    city: 'Kandy',
    district: 'Kandy',
    rating: 4.7,
    description: 'Masterfully crafted genuine full-grain leather handbags, backpacks, travel duffels, and belts.',
    productCount: 19,
    logoBg: 'from-stone-600 to-stone-900',
  },
  {
    id: 's_5',
    name: 'Lanka Gem & Jewels',
    slug: 'lanka-gem-jewels',
    category: 'Jewellery',
    city: 'Ratnapura',
    district: 'Ratnapura',
    rating: 4.9,
    description: 'Natural Ceylon blue sapphires, moonstone rings, and handcrafted 18k gold and silver jewellery.',
    productCount: 54,
    logoBg: 'from-blue-600 to-sky-700',
  },
  {
    id: 's_6',
    name: 'Tropical Soles Lanka',
    slug: 'tropical-soles-lanka',
    category: 'Shoes',
    city: 'Negombo',
    district: 'Gampaha',
    rating: 4.6,
    description: 'Handcrafted leather sandals, comfortable woven espadrilles, and premium casual footwear.',
    productCount: 22,
    logoBg: 'from-rose-500 to-pink-700',
  },
];

const CATEGORIES = [
  'All Categories',
  'Dresses and Clothing',
  'Skincare',
  'Cosmetics',
  'Bags',
  'Shoes',
  'Jewellery',
];

const DISTRICTS = [
  'All Districts',
  'Colombo',
  'Gampaha',
  'Kandy',
  'Galle',
  'Ratnapura',
];

export default function ShopsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedDistrict, setSelectedDistrict] = useState('All Districts');
  const [search, setSearch] = useState('');

  const filteredShops = ALL_SHOPS.filter((shop) => {
    const matchCat =
      selectedCategory === 'All Categories' || shop.category === selectedCategory;
    const matchDist =
      selectedDistrict === 'All Districts' || shop.district === selectedDistrict;
    const matchSearch =
      !search ||
      shop.name.toLowerCase().includes(search.toLowerCase()) ||
      shop.city.toLowerCase().includes(search.toLowerCase()) ||
      shop.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchDist && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Page Header */}
      <div className="mb-10 text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wider uppercase px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
          Curated Lankan Boutiques & Artisans
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-950 dark:text-white tracking-tight font-display">
          Explore Sri Lankan <span className="font-serif-luxury italic font-normal text-gradient-emerald">Independent Shops</span>
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Discover verified independent stores, fashion houses, and organic skincare creators from Colombo, Kandy, Galle, and Jaffna. Every purchase directly empowers local entrepreneurs.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-10 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="w-full md:w-72 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by shop name, city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
          />
          <span className="absolute left-3 top-2.5 text-zinc-400 text-xs">🔍</span>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* District Filter */}
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none"
          >
            {DISTRICTS.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Shops Grid */}
      {filteredShops.length === 0 ? (
        <div className="text-center py-16 text-zinc-500">
          No shops found matching your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredShops.map((shop) => (
            <div
              key={shop.id}
              className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden hover:shadow-xl hover:border-emerald-500/50 transition-all flex flex-col justify-between"
            >
              <div>
                {/* Banner header */}
                <div className={`h-24 bg-gradient-to-r ${shop.logoBg} p-4 flex items-end justify-between relative`}>
                  <div className="w-14 h-14 rounded-2xl bg-white dark:bg-zinc-900 shadow-md border-2 border-white dark:border-zinc-800 flex items-center justify-center font-bold text-xl text-zinc-900 dark:text-white transform translate-y-6">
                    {shop.name.charAt(0)}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-white font-semibold text-[11px]">
                    ★ {shop.rating}
                  </span>
                </div>

                {/* Content */}
                <div className="pt-8 px-6 pb-4">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
                    <span>{shop.category}</span>
                    <span className="text-zinc-300 dark:text-zinc-700">•</span>
                    <span className="text-zinc-500 font-normal">📍 {shop.city}</span>
                  </div>

                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                    {shop.name}
                  </h3>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {shop.description}
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                <span className="text-zinc-500 font-medium">
                  {shop.productCount} active products
                </span>
                <Link
                  href={`/shops/${shop.slug}`}
                  className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-all shadow-sm"
                >
                  Visit Shop &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
