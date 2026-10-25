import React from 'react';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';

const FEATURED_CATEGORIES = [
  { name: 'Dresses & Clothing', slug: 'dresses-and-clothing', icon: '👗', count: '140+ items', color: 'from-pink-500/10 to-rose-500/20' },
  { name: 'Cosmetics & Makeup', slug: 'cosmetics', icon: '💄', count: '90+ items', color: 'from-purple-500/10 to-pink-500/20' },
  { name: 'Skincare Essentials', slug: 'skincare', icon: '✨', count: '75+ items', color: 'from-amber-500/10 to-orange-500/20' },
  { name: 'Shoes & Footwear', slug: 'shoes', icon: '👠', count: '60+ items', color: 'from-blue-500/10 to-indigo-500/20' },
  { name: 'Bags & Totes', slug: 'bags', icon: '👜', count: '50+ items', color: 'from-emerald-500/10 to-teal-500/20' },
  { name: 'Jewellery & Gems', slug: 'jewellery', icon: '💍', count: '85+ items', color: 'from-yellow-500/10 to-amber-500/20' },
  { name: "Men's Fashion", slug: 'mens-fashion', icon: '👔', count: '110+ items', color: 'from-cyan-500/10 to-sky-500/20' },
  { name: 'Fashion Accessories', slug: 'fashion-accessories', icon: '🕶️', count: '45+ items', color: 'from-violet-500/10 to-fuchsia-500/20' },
];

const FEATURED_SHOPS = [
  {
    name: 'Colombo Threads',
    slug: 'colombo-threads',
    city: 'Colombo 03',
    category: 'Clothing & Dresses',
    rating: 4.9,
    description: 'Bespoke handloom dresses, linen shirts, and modern Sri Lankan apparel.',
    productCount: 42,
  },
  {
    name: 'Ceylon Glow Organics',
    slug: 'ceylon-glow-organics',
    city: 'Kandy',
    category: 'Skincare & Botanicals',
    rating: 5.0,
    description: 'Pure Ayurvedic botanical serums, moisturizers, and natural cleansers.',
    productCount: 28,
  },
  {
    name: 'Galle Silk Studio',
    slug: 'galle-silk-studio',
    city: 'Galle Fort',
    category: 'Fashion & Silk',
    rating: 4.8,
    description: 'Artisan batiks, pure silk scarves, and tropical resort wear.',
    productCount: 35,
  },
  {
    name: 'Kandy Leather Works',
    slug: 'kandy-leather-works',
    city: 'Kandy',
    category: 'Bags & Shoes',
    rating: 4.7,
    description: 'Handmade genuine leather handbags, wallets, and durable footwear.',
    productCount: 19,
  },
];

const TRENDING_PRODUCTS = [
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
    id: 'prod_2',
    name: 'Ceylon King Coconut & Turmeric Glow Serum',
    slug: 'ceylon-king-coconut-turmeric-glow-serum',
    brand: 'Ceylon Glow',
    basePrice: 3800,
    salePrice: 3200,
    shopName: 'Ceylon Glow Organics',
    shopSlug: 'ceylon-glow-organics',
    categoryName: 'Skincare',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 42,
  },
  {
    id: 'prod_3',
    name: 'Handmade Leather Weekend Duffel Bag',
    slug: 'handmade-leather-weekend-duffel-bag',
    brand: 'Kandy Leather',
    basePrice: 14500,
    salePrice: null,
    shopName: 'Kandy Leather Works',
    shopSlug: 'kandy-leather-works',
    categoryName: 'Bags',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 15,
  },
  {
    id: 'prod_4',
    name: 'Matte Velour Ceylon Rose Lip Tint',
    slug: 'matte-velour-ceylon-rose-lip-tint',
    brand: 'Lanka Botanics',
    basePrice: 2400,
    salePrice: 1950,
    shopName: 'Ceylon Glow Organics',
    shopSlug: 'ceylon-glow-organics',
    categoryName: 'Cosmetics',
    imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviewCount: 19,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* ─── Hero Section ──────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 py-16 sm:py-24 border-b border-zinc-200/60 dark:border-zinc-800">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.07] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading & Value Prop */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold tracking-wide">
                <span>🇱🇰</span> The Premier Sri Lankan Multi-Vendor Marketplace
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 dark:text-white leading-[1.12]">
                Shop Distinctive Creations from <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Sri Lanka’s Finest Shops</span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
                Connect directly with verified independent boutiques, fashion designers, and artisans across the island. Discover authentic dresses, cosmetics, skincare, and handcrafted goods with a single, seamless checkout.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center lg:justify-start">
                <Link
                  href="/products"
                  className="px-7 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/30 transition-all text-center"
                >
                  Explore Marketplace
                </Link>
                <Link
                  href="/shops"
                  className="px-7 py-3.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-semibold text-sm transition-all text-center"
                >
                  Browse Verified Shops
                </Link>
              </div>

              {/* Platform trust indicators */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-zinc-200 dark:border-zinc-800 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">25 Districts</div>
                  <div className="text-xs text-zinc-500">Islandwide Doorstep Delivery</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">100% Curated</div>
                  <div className="text-xs text-zinc-500">Verified Lankan Boutiques</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">1 Cart</div>
                  <div className="text-xs text-zinc-500">Shop Multiple Sellers</div>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-zinc-200/80 dark:border-zinc-800 aspect-[4/5] bg-zinc-100 dark:bg-zinc-800">
                  <img
                    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80"
                    alt="Sri Lankan Fashion & Marketplace Collections"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                  <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold uppercase tracking-wider">
                      Featured Collection
                    </span>
                    <h3 className="text-xl font-bold">New Season Handloom & Resort Wear</h3>
                    <p className="text-xs text-zinc-200">
                      Directly from artisanal makers in Colombo, Kandy & Galle.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Categories Section ────────────────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                Browse By Department
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mt-1">
                Featured Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 flex items-center gap-1"
            >
              View all departments &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {FEATURED_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:bg-white dark:hover:bg-zinc-900 hover:shadow-lg hover:border-emerald-500/50 transition-all flex flex-col items-start"
              >
                <div className="text-3xl mb-3 p-3 rounded-xl bg-white dark:bg-zinc-800 shadow-sm border border-zinc-100 dark:border-zinc-700/60 group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs text-zinc-400 mt-1">{cat.count}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Trending Products Section ────────────────────────────────────────── */}
      <section className="py-16 bg-zinc-50/70 dark:bg-zinc-900/40 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                Handpicked For You
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mt-1">
                Trending on On•Line
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 flex items-center gap-1"
            >
              Browse all items &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRENDING_PRODUCTS.map((prod) => (
              <ProductCard key={prod.id} {...prod} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Shops Section ───────────────────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
                Independent Boutiques
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mt-1">
                Explore Verified Shops
              </h2>
            </div>
            <Link
              href="/shops"
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 flex items-center gap-1"
            >
              Meet all sellers &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_SHOPS.map((shop) => (
              <div
                key={shop.slug}
                className="p-6 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex flex-col justify-between hover:border-emerald-500 transition-all hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      {shop.category}
                    </span>
                    <span className="text-xs text-amber-500 font-bold">★ {shop.rating}</span>
                  </div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white mt-1">
                    {shop.name}
                  </h3>
                  <div className="text-xs text-zinc-500 mb-3 flex items-center gap-1">
                    <span>📍</span> {shop.city}
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed mb-4">
                    {shop.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">{shop.productCount} products</span>
                  <Link
                    href={`/shops/${shop.slug}`}
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    Visit Shop &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Seller CTA Banner ───────────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-r from-emerald-800 via-teal-800 to-zinc-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold uppercase tracking-wider">
            Become an On•Line Partner
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold max-w-2xl mx-auto tracking-tight">
            Ready to expand your boutique across Sri Lanka?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100 max-w-xl mx-auto leading-relaxed">
            Register your shop in under 5 minutes. Get access to thousands of shoppers, dedicated seller dashboard, integrated islandwide courier logistics, and transparent commission.
          </p>
          <div className="pt-2">
            <Link
              href="/seller/register"
              className="inline-block px-8 py-3.5 rounded-full bg-white text-emerald-900 hover:bg-emerald-50 font-bold text-sm shadow-xl transition-all"
            >
              Open Your Shop Today
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
