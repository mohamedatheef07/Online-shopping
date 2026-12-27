export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  brand: string;
  basePrice: number;
  salePrice: number | null;
  shopName: string;
  shopSlug: string;
  categoryName: string;
  categorySlug: string;
  imageUrl: string;
  images?: string[];
  rating: number;
  reviewCount: number;
  description?: string;
  sizes?: string[];
  colors?: string[];
  details?: { label: string; value: string }[];
}

export const ALL_PRODUCTS: CatalogProduct[] = [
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
    categorySlug: 'dresses-and-clothing',
    imageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    ],
    rating: 4.9,
    reviewCount: 28,
    description:
      'Individually hand-dyed by master batik artisans in Sri Lanka using 100% breathable natural cotton. Designed for tropical elegance, this maxi dress features a flattering silhouette, side pockets, and timeless floral motifs.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Indigo', 'Emerald Green', 'Terracotta'],
    details: [
      { label: 'Fabric', value: '100% Breathable Cotton Handloom' },
      { label: 'Origin', value: 'Handmade in Colombo, Sri Lanka' },
      { label: 'Care', value: 'Gentle hand wash in cold water' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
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
    categorySlug: 'skincare',
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 42,
    description:
      'Cold-pressed Ceylon king coconut oil infused with organic wild turmeric and vitamin E to deeply hydrate, brighten, and restore natural radiance.',
    sizes: ['30ml', '50ml'],
    colors: ['Standard'],
    details: [
      { label: 'Key Ingredients', value: 'King Coconut Oil, Wild Turmeric, Vitamin E' },
      { label: 'Origin', value: 'Small-batch crafted in Kandy, Sri Lanka' },
      { label: 'Skin Type', value: 'All skin types' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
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
    categorySlug: 'bags',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 15,
    description:
      'Full-grain handcrafted leather weekender bag with solid brass buckles, padded shoulder strap, and spacious cotton-lined interior.',
    sizes: ['Standard (45L)'],
    colors: ['Chestnut Brown', 'Espresso'],
    details: [
      { label: 'Material', value: '100% Genuine Full-Grain Leather' },
      { label: 'Origin', value: 'Handcrafted in Kandy, Sri Lanka' },
      { label: 'Hardware', value: 'Solid antique brass fittings' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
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
    categorySlug: 'cosmetics',
    imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
    rating: 4.7,
    reviewCount: 19,
    description:
      'Featherlight, long-wearing matte velour lip tint enriched with natural Ceylon rose extract and moisturizing shea butter.',
    sizes: ['5ml'],
    colors: ['Ceylon Rose', 'Spiced Berry', 'Coral Nude'],
    details: [
      { label: 'Finish', value: 'Soft Matte Velour' },
      { label: 'Origin', value: 'Formulated in Sri Lanka' },
      { label: 'Formula', value: 'Paraben-free & cruelty-free' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
  },
  {
    id: 'prod_5',
    name: 'Pure Silk Hand-Dyed Coastal Sarong',
    slug: 'pure-silk-hand-dyed-coastal-sarong',
    brand: 'Galle Silk',
    basePrice: 4800,
    salePrice: 4100,
    shopName: 'Galle Silk Studio',
    shopSlug: 'galle-silk-studio',
    categoryName: 'Dresses',
    categorySlug: 'dresses-and-clothing',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 31,
    description:
      'Fluid, hand-dyed pure silk resort sarong inspired by southern Sri Lankan coastlines. Effortlessly drapes for beachwear or evening styling.',
    sizes: ['One Size'],
    colors: ['Ocean Teal', 'Sunset Coral'],
    details: [
      { label: 'Fabric', value: '100% Pure Mulberry Silk' },
      { label: 'Origin', value: 'Hand-dyed in Galle Fort, Sri Lanka' },
      { label: 'Care', value: 'Dry clean or delicate cold wash' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
  },
  {
    id: 'prod_6',
    name: 'Woven Bohemian Espadrille Wedges',
    slug: 'woven-bohemian-espadrille-wedges',
    brand: 'Tropical Soles',
    basePrice: 5600,
    salePrice: 4900,
    shopName: 'Tropical Soles Lanka',
    shopSlug: 'tropical-soles-lanka',
    categoryName: 'Shoes',
    categorySlug: 'shoes',
    imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80',
    rating: 4.6,
    reviewCount: 12,
    description:
      'Cushioned jute-wrapped espadrille wedges with hand-woven straps built for all-day comfort in warm tropical weather.',
    sizes: ['EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40'],
    colors: ['Natural Tan', 'Ivory'],
    details: [
      { label: 'Upper', value: 'Hand-woven natural cotton canvas' },
      { label: 'Sole', value: 'Jute-wrapped with non-slip rubber base' },
      { label: 'Heel Height', value: '6.5 cm comfortable wedge' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
  },
  {
    id: 'prod_7',
    name: 'Ceylon Blue Sapphire Sterling Silver Ring',
    slug: 'ceylon-blue-sapphire-silver-ring',
    brand: 'Lanka Gems',
    basePrice: 18500,
    salePrice: 16500,
    shopName: 'Lanka Gem & Jewels',
    shopSlug: 'lanka-gem-jewels',
    categoryName: 'Jewellery',
    categorySlug: 'jewellery',
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 24,
    description:
      'Ethically sourced Ratnapura Ceylon blue sapphire set in hallmark 925 sterling silver by master Sri Lankan jewellers.',
    sizes: ['US 6', 'US 7', 'US 8'],
    colors: ['925 Sterling Silver'],
    details: [
      { label: 'Gemstone', value: 'Natural Ceylon Blue Sapphire (Ratnapura)' },
      { label: 'Metal', value: 'Hallmarked 925 Sterling Silver' },
      { label: 'Certification', value: 'Includes boutique authenticity card' },
      { label: 'Delivery', value: 'Insured 2-3 business days courier' },
    ],
  },
  {
    id: 'prod_8',
    name: 'Pure Organic Sandalwood Face Cleanser',
    slug: 'pure-organic-sandalwood-face-cleanser',
    brand: 'Ceylon Glow',
    basePrice: 2200,
    salePrice: null,
    shopName: 'Ceylon Glow Organics',
    shopSlug: 'ceylon-glow-organics',
    categoryName: 'Skincare',
    categorySlug: 'skincare',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 37,
    description:
      'Gentle Ayurvedic facial cleanser formulated with pure sandalwood, aloe vera, and gotukola extract to purify without stripping moisture.',
    sizes: ['100ml', '200ml'],
    colors: ['Standard'],
    details: [
      { label: 'Key Ingredients', value: 'Sandalwood, Aloe Vera, Gotukola' },
      { label: 'Origin', value: 'Crafted in Kandy, Sri Lanka' },
      { label: 'Formula', value: 'Sulfate-free gentle botanical wash' },
      { label: 'Delivery', value: '2-4 business days islandwide courier' },
    ],
  },
];

export function findProductBySlug(slug: string): CatalogProduct {
  return ALL_PRODUCTS.find((p) => p.slug === slug) ?? ALL_PRODUCTS[0];
}
