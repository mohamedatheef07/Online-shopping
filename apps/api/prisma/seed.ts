import { PrismaClient, UserRole, ShopStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding development data...');

  // ─── Shop Categories ────────────────────────────────────────────────────────
  const shopCategoriesData = [
    { name: 'Dresses and Clothing', slug: 'dresses-and-clothing', sortOrder: 1 },
    { name: 'Cosmetics', slug: 'cosmetics', sortOrder: 2 },
    { name: 'Skincare', slug: 'skincare', sortOrder: 3 },
    { name: 'Shoes', slug: 'shoes', sortOrder: 4 },
    { name: 'Bags', slug: 'bags', sortOrder: 5 },
    { name: 'Fashion Accessories', slug: 'fashion-accessories', sortOrder: 6 },
    { name: 'Jewellery', slug: 'jewellery', sortOrder: 7 },
    { name: "Men's Fashion", slug: 'mens-fashion', sortOrder: 8 },
    { name: "Women's Fashion", slug: 'womens-fashion', sortOrder: 9 },
    { name: 'Other', slug: 'other', sortOrder: 10 },
  ];

  for (const cat of shopCategoriesData) {
    await prisma.shopCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log('✅ Shop categories seeded');

  // ─── Product Categories ─────────────────────────────────────────────────────
  const parentCategories = [
    { name: 'Clothing', slug: 'clothing', sortOrder: 1 },
    { name: 'Cosmetics', slug: 'product-cosmetics', sortOrder: 2 },
    { name: 'Skincare', slug: 'product-skincare', sortOrder: 3 },
    { name: 'Shoes', slug: 'product-shoes', sortOrder: 4 },
    { name: 'Bags', slug: 'product-bags', sortOrder: 5 },
    { name: 'Accessories', slug: 'product-accessories', sortOrder: 6 },
    { name: 'Jewellery', slug: 'product-jewellery', sortOrder: 7 },
  ];

  const createdParents: Record<string, string> = {};
  for (const cat of parentCategories) {
    const created = await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    createdParents[cat.slug] = created.id;
  }

  const childCategories = [
    { name: 'Dresses', slug: 'dresses', parentSlug: 'clothing', sortOrder: 1 },
    { name: 'Shirts', slug: 'shirts', parentSlug: 'clothing', sortOrder: 2 },
    { name: 'T-Shirts', slug: 't-shirts', parentSlug: 'clothing', sortOrder: 3 },
    { name: 'Trousers', slug: 'trousers', parentSlug: 'clothing', sortOrder: 4 },
    { name: 'Skirts', slug: 'skirts', parentSlug: 'clothing', sortOrder: 5 },
    { name: 'Traditional Clothing', slug: 'traditional-clothing', parentSlug: 'clothing', sortOrder: 6 },
    { name: 'Lipstick', slug: 'lipstick', parentSlug: 'product-cosmetics', sortOrder: 1 },
    { name: 'Foundation', slug: 'foundation', parentSlug: 'product-cosmetics', sortOrder: 2 },
    { name: 'Mascara', slug: 'mascara', parentSlug: 'product-cosmetics', sortOrder: 3 },
    { name: 'Face Powder', slug: 'face-powder', parentSlug: 'product-cosmetics', sortOrder: 4 },
    { name: 'Makeup Accessories', slug: 'makeup-accessories', parentSlug: 'product-cosmetics', sortOrder: 5 },
    { name: 'Cleanser', slug: 'cleanser', parentSlug: 'product-skincare', sortOrder: 1 },
    { name: 'Moisturizer', slug: 'moisturizer', parentSlug: 'product-skincare', sortOrder: 2 },
    { name: 'Sunscreen', slug: 'sunscreen', parentSlug: 'product-skincare', sortOrder: 3 },
    { name: 'Serum', slug: 'serum', parentSlug: 'product-skincare', sortOrder: 4 },
    { name: 'Sports Shoes', slug: 'sports-shoes', parentSlug: 'product-shoes', sortOrder: 1 },
    { name: 'Sandals', slug: 'sandals', parentSlug: 'product-shoes', sortOrder: 2 },
    { name: 'Formal Shoes', slug: 'formal-shoes', parentSlug: 'product-shoes', sortOrder: 3 },
    { name: 'Heels', slug: 'heels', parentSlug: 'product-shoes', sortOrder: 4 },
  ];

  for (const child of childCategories) {
    const parentId = createdParents[child.parentSlug];
    await prisma.productCategory.upsert({
      where: { slug: child.slug },
      update: {},
      create: {
        name: child.name,
        slug: child.slug,
        parentId,
        sortOrder: child.sortOrder,
      },
    });
  }
  console.log('✅ Product categories seeded');

  // ─── Platform Settings ──────────────────────────────────────────────────────
  const settings = [
    { key: 'PLATFORM_NAME', value: 'On?Line' },
    { key: 'DEFAULT_COMMISSION_RATE', value: '10.00' },
    { key: 'CURRENCY', value: 'LKR' },
    { key: 'ENABLE_PRODUCT_MODERATION', value: 'false' },
    { key: 'ALLOW_CASH_ON_DELIVERY', value: 'true' },
    { key: 'SUPPORT_EMAIL', value: 'support@online.lk' },
    { key: 'ADMIN_ALERT_PHONE', value: '' },
  ];

  for (const setting of settings) {
    await prisma.platformSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
  console.log('✅ Platform settings seeded');

  // ─── Sample Customer (DEV ONLY) ─────────────────────────────────────────────
  const existingCustomer = await prisma.user.findUnique({
    where: { email: 'customer@dev.local' },
  });
  if (!existingCustomer) {
    await prisma.user.create({
      data: {
        email: 'customer@dev.local',
        passwordHash: await argon2.hash('Customer123!'),
        role: 'CUSTOMER',
        emailVerified: true,
        customerProfile: {
          create: {
            firstName: 'Demo',
            lastName: 'Customer',
            phone: '0771234567',
          },
        },
      },
    });
    console.log('✅ Dev customer created: customer@dev.local / Customer123!');
  }

  // ─── Sample Seller User (DEV ONLY) ─────────────────────────────────────────
  const existingSeller = await prisma.user.findUnique({
    where: { email: 'seller@dev.local' },
  });
  if (!existingSeller) {
    const clothingCategory = await prisma.shopCategory.findUnique({
      where: { slug: 'dresses-and-clothing' },
    });

    await prisma.user.create({
      data: {
        email: 'seller@dev.local',
        passwordHash: await argon2.hash('Seller123!'),
        role: 'SELLER',
        emailVerified: true,
        shop: {
          create: {
            name: 'Colombo Threads',
            slug: 'colombo-threads',
            description: 'Premium Sri Lankan fashion and clothing',
            phone: '0112345678',
            city: 'Colombo',
            district: 'Colombo',
            province: 'Western',
            status: ShopStatus.APPROVED,
            categoryAssignments: clothingCategory
              ? {
                  create: {
                    shopCategoryId: clothingCategory.id,
                    isPrimary: true,
                  },
                }
              : undefined,
          },
        },
      },
    });
    console.log('✅ Dev seller created: seller@dev.local / Seller123!');
    console.log('   Shop: Colombo Threads (APPROVED)');
  }

  console.log('\n🎉 Seed complete!');
  console.log('\n⚠️  DEV DATA ONLY — Do not use in production');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
