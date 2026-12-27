'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '../../components/ProductCard';
import { ALL_PRODUCTS } from '../../lib/catalog';

const CATEGORIES = [
  { label: 'All Products', value: 'all' },
  { label: 'Dresses & Clothing', value: 'dresses-and-clothing' },
  { label: 'Cosmetics', value: 'cosmetics' },
  { label: 'Skincare', value: 'skincare' },
  { label: 'Shoes', value: 'shoes' },
  { label: 'Bags', value: 'bags' },
  { label: 'Jewellery', value: 'jewellery' },
];

function ProductCatalogContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [maxPrice, setMaxPrice] = useState<number>(20000);

  const filtered = ALL_PRODUCTS.filter((p) => {
    const matchCat =
      selectedCategory === 'all' || p.categorySlug === selectedCategory;
    const effectivePrice = p.salePrice ?? p.basePrice;
    const matchPrice = effectivePrice <= maxPrice;
    const matchSearch =
      !searchTerm ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.shopName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchPrice && matchSearch;
  }).sort((a, b) => {
    const priceA = a.salePrice ?? a.basePrice;
    const priceB = b.salePrice ?? b.basePrice;
    if (sortBy === 'price_asc') return priceA - priceB;
    if (sortBy === 'price_desc') return priceB - priceA;
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="mb-8 space-y-2">
        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tracking-wider uppercase px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
          Curated Ceylon Catalog
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950 dark:text-white font-display">
          Marketplace <span className="font-serif-luxury italic font-normal text-gradient-emerald">Collections</span>
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Explore handcrafted garments, organic skincare, natural gems, and essentials from verified Sri Lankan boutiques. Showing {filtered.length} curated item{filtered.length === 1 ? '' : 's'}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-6">
            {/* Search */}
            <div>
              <label className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider block mb-2">
                Search Products
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name, brand, boutique..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            {/* Department / Category */}
            <div>
              <label className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider block mb-2">
                Department
              </label>
              <div className="space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedCategory === cat.value
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                  Max Price
                </label>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Rs. {maxPrice.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="25000"
                step="500"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
                <span>Rs. 1,000</span>
                <span>Rs. 25,000</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Sorting and Results count header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-4">
            <span className="text-xs text-zinc-500 font-medium">
              Showing <strong>{filtered.length}</strong> items in Sri Lanka
            </span>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs text-zinc-900 dark:text-white focus:outline-none"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 bg-zinc-50 dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
              <p className="text-sm text-zinc-500">No items match your filter criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchTerm('');
                  setMaxPrice(20000);
                }}
                className="mt-3 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-zinc-500">Loading catalog...</div>}>
      <ProductCatalogContent />
    </Suspense>
  );
}
