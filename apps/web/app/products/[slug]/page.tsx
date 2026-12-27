'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { addToCart } from '../../../lib/cart';
import { findProductBySlug } from '../../../lib/catalog';

function ProductDetailContent() {
  const params = useParams();
  const slug = params?.slug as string;

  const matched = findProductBySlug(slug);
  const sizes = matched.sizes ?? ['Standard'];
  const colors = matched.colors ?? ['Default'];
  const images = matched.images ?? [matched.imageUrl];

  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);

  const product = {
    id: matched.id,
    slug: matched.slug,
    name: matched.name,
    brand: matched.brand,
    shopName: matched.shopName,
    shopSlug: matched.shopSlug,
    basePrice: matched.basePrice,
    salePrice: matched.salePrice,
    description:
      matched.description ||
      'Authentic Sri Lankan boutique item crafted with care and delivered islandwide.',
    rating: matched.rating,
    reviewCount: matched.reviewCount,
    sizes,
    colors,
    images,
    details: matched.details ?? [
      { label: 'Brand', value: matched.brand },
      { label: 'Boutique', value: matched.shopName },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
  };

  const [selectedImage, setSelectedImage] = useState(product.images[0]);

  const effectivePrice = product.salePrice ?? product.basePrice;
  const hasDiscount = product.salePrice !== null && product.salePrice < product.basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.basePrice - product.salePrice!) / product.basePrice) * 100)
    : 0;

  const handleAddToCart = () => {
    try {
      addToCart({
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        price: effectivePrice,
        quantity: quantity,
        image: selectedImage,
        shopId: product.shopSlug,
        shopName: product.shopName,
        shopSlug: product.shopSlug,
        variantLabel: `Size: ${selectedSize} • Color: ${selectedColor}`,
      });
      setAddedNotice(true);
      setTimeout(() => setAddedNotice(false), 3000);
    } catch (e) {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      {/* Breadcrumb */}
      <nav className="flex text-xs text-zinc-500 mb-8 gap-2 items-center">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-emerald-600">Products</Link>
        <span>/</span>
        <span className="text-zinc-900 dark:text-zinc-200 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 shadow-md">
            <img
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-24 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                  selectedImage === img
                    ? 'border-emerald-600 shadow-md scale-95'
                    : 'border-zinc-200 dark:border-zinc-800 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Shop and brand tag */}
          <div className="flex items-center justify-between">
            <Link
              href={`/shops/${product.shopSlug}`}
              className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5"
            >
              <span>🏬</span> Sold by {product.shopName}
            </Link>
            <div className="flex items-center text-xs text-amber-500 font-bold gap-1">
              <span>★</span>
              <span className="text-zinc-800 dark:text-zinc-200">{product.rating}</span>
              <span className="text-zinc-400 font-normal">({product.reviewCount} reviews)</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            {product.name}
          </h1>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
              Rs. {effectivePrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-zinc-400 line-through">
                  Rs. {product.basePrice.toLocaleString()}
                </span>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded-md">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {product.description}
          </p>

          {/* Color selector */}
          <div className="space-y-2 pt-2">
            <label className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider block">
              Color: <span className="font-normal text-zinc-500">{selectedColor}</span>
            </label>
            <div className="flex gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    selectedColor === color
                      ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider block">
              Size: <span className="font-normal text-zinc-500">{selectedSize}</span>
            </label>
            <div className="flex gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-10 h-10 rounded-xl text-xs font-bold border transition-all flex items-center justify-center ${
                    selectedSize === size
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="space-y-3 pt-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center justify-between border border-zinc-300 dark:border-zinc-700 rounded-full bg-zinc-50 dark:bg-zinc-800 p-1 shrink-0">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center font-bold text-zinc-600 hover:text-black dark:text-zinc-300"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 flex items-center justify-center font-bold text-zinc-600 hover:text-black dark:text-zinc-300"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 py-3.5 px-6 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
              >
                <span>Add to Cart</span>
              </button>

              <Link
                href="/checkout"
                onClick={handleAddToCart}
                className="py-3.5 px-6 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 font-bold text-sm shadow-md transition-all text-center"
              >
                Buy Now
              </Link>
            </div>

            {addedNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between">
                <span>✓ Added to shopping cart!</span>
                <Link href="/cart" className="underline font-bold">
                  View Cart &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Sri Lanka Shipping & Trust Note */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2 text-zinc-600 dark:text-zinc-400">
            <div className="flex items-center gap-2 text-zinc-900 dark:text-white font-medium">
              <span>🚚</span> Islandwide Delivery (Rs. 350 standard courier)
            </div>
            <div>Dispatched within 24-48 hours directly by <strong>{product.shopName}</strong>.</div>
            <div className="flex items-center gap-2 pt-1">
              <span>💵</span> Cash on Delivery & Card Payments Accepted
            </div>
          </div>

          {/* Specifications */}
          <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Product Specifications
            </h3>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 text-xs">
              {product.details.map((item, idx) => (
                <div key={idx} className="py-2 flex justify-between">
                  <span className="text-zinc-500">{item.label}</span>
                  <span className="font-medium text-zinc-800 dark:text-zinc-200">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-zinc-500">Loading product details...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
