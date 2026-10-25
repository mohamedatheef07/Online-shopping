import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400 text-sm border-t border-zinc-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-2xl font-black text-white">
              <span className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-serif text-lg">
                O
              </span>
              <span>On<span className="text-emerald-400">•</span>Line</span>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-400">
              Sri Lanka&apos;s premier multi-vendor marketplace connecting passionate local boutiques, designers, and artisans with customers islandwide.
            </p>
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              All transactions processed in LKR (Rs.)
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-xs tracking-wider uppercase">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/products?category=dresses" className="hover:text-emerald-400 transition-colors">Dresses & Clothing</Link></li>
              <li><Link href="/products?category=cosmetics" className="hover:text-emerald-400 transition-colors">Cosmetics & Makeup</Link></li>
              <li><Link href="/products?category=skincare" className="hover:text-emerald-400 transition-colors">Skincare & Wellness</Link></li>
              <li><Link href="/products?category=shoes" className="hover:text-emerald-400 transition-colors">Shoes & Footwear</Link></li>
              <li><Link href="/products?category=bags" className="hover:text-emerald-400 transition-colors">Bags & Accessories</Link></li>
              <li><Link href="/shops" className="hover:text-emerald-400 transition-colors">All Registered Shops</Link></li>
            </ul>
          </div>

          {/* For Sellers */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-xs tracking-wider uppercase">
              For Vendors
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/seller/register" className="hover:text-emerald-400 transition-colors">Open a Shop on On•Line</Link></li>
              <li><Link href="/seller/login" className="hover:text-emerald-400 transition-colors">Seller Dashboard Login</Link></li>
              <li><span className="text-zinc-500">Transparent 10% Commission</span></li>
              <li><span className="text-zinc-500">Bi-weekly Bank Payouts</span></li>
              <li><span className="text-zinc-500">Seller Policy & Guidelines</span></li>
            </ul>
          </div>

          {/* Customer Care & Islandwide Coverage */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-xs tracking-wider uppercase">
              Islandwide Delivery
            </h4>
            <p className="text-xs text-zinc-400 mb-3">
              Reliable door-to-door courier delivery across all 25 districts of Sri Lanka including Colombo, Gampaha, Kandy, Galle, Matara, Kurunegala, and Jaffna.
            </p>
            <div className="rounded-lg bg-zinc-900 p-3 border border-zinc-800 text-xs">
              <div className="font-medium text-white mb-1">Customer Support</div>
              <div className="text-zinc-400">support@online.lk</div>
              <div className="text-zinc-500 text-[11px] mt-0.5">Mon - Sat: 9:00 AM - 6:00 PM</div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <div>
            &copy; {new Date().getFullYear()} On•Line Marketplace (Pvt) Ltd. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-zinc-300">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-zinc-300">Terms of Service</Link>
            <Link href="/delivery" className="hover:text-zinc-300">Delivery Information</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
