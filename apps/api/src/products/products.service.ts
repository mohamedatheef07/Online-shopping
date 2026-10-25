import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateProductDto,
  UpdateProductDto,
  CreateProductVariantDto,
  UpdateVariantDto,
  CreateProductImageDto,
  ProductQueryDto,
} from './dto/product.dto';
import { ProductStatus, ShopStatus, Prisma } from '@prisma/client';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Helper: Get and Validate Approved Seller Shop ──────────────────────────

  private async getApprovedShopForSeller(userId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { userId },
    });
    if (!shop) {
      throw new ForbiddenException('You must have a registered shop to perform this action');
    }
    if (shop.status !== ShopStatus.APPROVED) {
      throw new ForbiddenException(
        `Your shop is currently in "${shop.status}" status and cannot manage products until approved`,
      );
    }
    return shop;
  }

  // ─── Seller Product Management ──────────────────────────────────────────────

  async createProduct(userId: string, dto: CreateProductDto) {
    const shop = await this.getApprovedShopForSeller(userId);

    if (dto.productCategoryId) {
      const category = await this.prisma.productCategory.findUnique({
        where: { id: dto.productCategoryId },
      });
      if (!category || !category.isActive) {
        throw new BadRequestException('Selected product category is invalid or inactive');
      }
    }

    let baseSlug = slugify(dto.name);
    let slug = baseSlug;
    let counter = 1;
    while (await this.prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const product = await this.prisma.product.create({
      data: {
        shopId: shop.id,
        name: dto.name,
        slug,
        description: dto.description,
        brand: dto.brand,
        productCategoryId: dto.productCategoryId,
        basePrice: new Prisma.Decimal(dto.basePrice),
        salePrice: dto.salePrice ? new Prisma.Decimal(dto.salePrice) : null,
        sku: dto.sku,
        status: dto.status ?? ProductStatus.ACTIVE,
        variants: dto.variants && dto.variants.length > 0
          ? {
              create: dto.variants.map((v) => ({
                size: v.size,
                color: v.color,
                sku: v.sku,
                price: v.price ? new Prisma.Decimal(v.price) : null,
                stock: v.stock,
              })),
            }
          : {
              // Default variant if none explicitly specified
              create: {
                sku: dto.sku ? `${dto.sku}-DEF` : undefined,
                stock: 10,
              },
            },
        images: dto.images && dto.images.length > 0
          ? {
              create: dto.images.map((img, idx) => ({
                url: img.url,
                publicId: img.publicId,
                altText: img.altText,
                isMain: img.isMain !== undefined ? img.isMain : idx === 0,
                sortOrder: img.sortOrder ?? idx,
              })),
            }
          : undefined,
      },
      include: {
        images: true,
        variants: true,
        productCategory: true,
      },
    });

    return product;
  }

  async getSellerProducts(userId: string, query: { status?: ProductStatus; page?: number; limit?: number }) {
    const shop = await this.getApprovedShopForSeller(userId);
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      shopId: shop.id,
      ...(query.status ? { status: query.status } : {}),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: { where: { isMain: true }, take: 1 },
          variants: true,
          productCategory: true,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSellerProductById(userId: string, productId: string) {
    const shop = await this.getApprovedShopForSeller(userId);
    const product = await this.prisma.product.findFirst({
      where: { id: productId, shopId: shop.id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: { createdAt: 'asc' } },
        productCategory: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found or does not belong to your shop');
    }

    return product;
  }

  async updateProduct(userId: string, productId: string, dto: UpdateProductDto) {
    const shop = await this.getApprovedShopForSeller(userId);
    const existing = await this.prisma.product.findFirst({
      where: { id: productId, shopId: shop.id },
    });
    if (!existing) {
      throw new NotFoundException('Product not found or does not belong to your shop');
    }

    if (dto.productCategoryId) {
      const category = await this.prisma.productCategory.findUnique({
        where: { id: dto.productCategoryId },
      });
      if (!category || !category.isActive) {
        throw new BadRequestException('Selected product category is invalid or inactive');
      }
    }

    return this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.brand !== undefined ? { brand: dto.brand } : {}),
        ...(dto.productCategoryId !== undefined ? { productCategoryId: dto.productCategoryId } : {}),
        ...(dto.basePrice !== undefined ? { basePrice: new Prisma.Decimal(dto.basePrice) } : {}),
        ...(dto.salePrice !== undefined
          ? { salePrice: dto.salePrice ? new Prisma.Decimal(dto.salePrice) : null }
          : {}),
        ...(dto.sku !== undefined ? { sku: dto.sku } : {}),
        ...(dto.status ? { status: dto.status } : {}),
      },
      include: {
        images: true,
        variants: true,
        productCategory: true,
      },
    });
  }

  async deleteProduct(userId: string, productId: string) {
    const shop = await this.getApprovedShopForSeller(userId);
    const existing = await this.prisma.product.findFirst({
      where: { id: productId, shopId: shop.id },
    });
    if (!existing) {
      throw new NotFoundException('Product not found or does not belong to your shop');
    }

    // Soft delete: set status to ARCHIVED
    return this.prisma.product.update({
      where: { id: productId },
      data: { status: ProductStatus.ARCHIVED },
    });
  }

  // ─── Variant Management ──────────────────────────────────────────────────────

  async addVariant(userId: string, productId: string, dto: CreateProductVariantDto) {
    const shop = await this.getApprovedShopForSeller(userId);
    const product = await this.prisma.product.findFirst({
      where: { id: productId, shopId: shop.id },
    });
    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.productVariant.create({
      data: {
        productId,
        size: dto.size,
        color: dto.color,
        sku: dto.sku,
        price: dto.price ? new Prisma.Decimal(dto.price) : null,
        stock: dto.stock,
      },
    });
  }

  async updateVariant(userId: string, productId: string, variantId: string, dto: UpdateVariantDto) {
    const shop = await this.getApprovedShopForSeller(userId);
    const variant = await this.prisma.productVariant.findFirst({
      where: { id: variantId, productId, product: { shopId: shop.id } },
    });
    if (!variant) throw new NotFoundException('Variant not found');

    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...(dto.size !== undefined ? { size: dto.size } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
        ...(dto.sku !== undefined ? { sku: dto.sku } : {}),
        ...(dto.price !== undefined
          ? { price: dto.price ? new Prisma.Decimal(dto.price) : null }
          : {}),
        ...(dto.stock !== undefined ? { stock: dto.stock } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async deleteVariant(userId: string, productId: string, variantId: string) {
    const shop = await this.getApprovedShopForSeller(userId);
    const variant = await this.prisma.productVariant.findFirst({
      where: { id: variantId, productId, product: { shopId: shop.id } },
    });
    if (!variant) throw new NotFoundException('Variant not found');

    return this.prisma.productVariant.update({
      where: { id: variantId },
      data: { isActive: false },
    });
  }

  // ─── Image Management ────────────────────────────────────────────────────────

  async addImage(userId: string, productId: string, dto: CreateProductImageDto) {
    const shop = await this.getApprovedShopForSeller(userId);
    const product = await this.prisma.product.findFirst({
      where: { id: productId, shopId: shop.id },
    });
    if (!product) throw new NotFoundException('Product not found');

    if (dto.isMain) {
      await this.prisma.productImage.updateMany({
        where: { productId },
        data: { isMain: false },
      });
    }

    return this.prisma.productImage.create({
      data: {
        productId,
        url: dto.url,
        publicId: dto.publicId,
        altText: dto.altText,
        isMain: dto.isMain ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async setMainImage(userId: string, productId: string, imageId: string) {
    const shop = await this.getApprovedShopForSeller(userId);
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId, product: { shopId: shop.id } },
    });
    if (!image) throw new NotFoundException('Image not found');

    await this.prisma.productImage.updateMany({
      where: { productId },
      data: { isMain: false },
    });

    return this.prisma.productImage.update({
      where: { id: imageId },
      data: { isMain: true },
    });
  }

  async deleteImage(userId: string, productId: string, imageId: string) {
    const shop = await this.getApprovedShopForSeller(userId);
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId, product: { shopId: shop.id } },
    });
    if (!image) throw new NotFoundException('Image not found');

    return this.prisma.productImage.delete({
      where: { id: imageId },
    });
  }

  // ─── Public Products Discovery ───────────────────────────────────────────────

  async getPublicProducts(query: ProductQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      status: ProductStatus.ACTIVE,
      shop: { status: ShopStatus.APPROVED },
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
              { brand: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.category
        ? {
            OR: [
              { productCategory: { slug: query.category } },
              { productCategory: { id: query.category } },
              { productCategory: { parent: { slug: query.category } } },
            ],
          }
        : {}),
      ...(query.shop
        ? {
            OR: [
              { shop: { slug: query.shop } },
              { shop: { id: query.shop } },
            ],
          }
        : {}),
      ...(query.minPrice !== undefined || query.maxPrice !== undefined
        ? {
            basePrice: {
              ...(query.minPrice !== undefined
                ? { gte: new Prisma.Decimal(query.minPrice) }
                : {}),
              ...(query.maxPrice !== undefined
                ? { lte: new Prisma.Decimal(query.maxPrice) }
                : {}),
            },
          }
        : {}),
    };

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (query.sortBy === 'price_asc') {
      orderBy = { basePrice: 'asc' };
    } else if (query.sortBy === 'price_desc') {
      orderBy = { basePrice: 'desc' };
    } else if (query.sortBy === 'name_asc') {
      orderBy = { name: 'asc' };
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          images: { orderBy: [{ isMain: 'desc' }, { sortOrder: 'asc' }] },
          variants: { where: { isActive: true } },
          shop: { select: { id: true, name: true, slug: true, city: true } },
          productCategory: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPublicProductBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        images: { orderBy: [{ isMain: 'desc' }, { sortOrder: 'asc' }] },
        variants: { where: { isActive: true } },
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            city: true,
            district: true,
            status: true,
          },
        },
        productCategory: {
          include: { parent: true },
        },
        reviews: {
          where: { isApproved: true },
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            customerProfile: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!product || product.status !== ProductStatus.ACTIVE || product.shop.status !== ShopStatus.APPROVED) {
      throw new NotFoundException('Product not found or not currently available');
    }

    return product;
  }

  // ─── Admin Moderation ────────────────────────────────────────────────────────

  async getAllProductsForAdmin(query: { status?: ProductStatus; search?: string; page?: number; limit?: number }) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { shop: { name: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          shop: { select: { id: true, name: true, slug: true } },
          productCategory: { select: { id: true, name: true } },
          images: { where: { isMain: true }, take: 1 },
          variants: true,
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async setProductFeatured(productId: string, isFeatured: boolean) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');

    return this.prisma.product.update({
      where: { id: productId },
      data: { isFeatured },
    });
  }

  async moderateProductStatus(productId: string, status: ProductStatus, reason?: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { shop: { select: { userId: true, name: true } } },
    });
    if (!product) throw new NotFoundException('Product not found');

    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: {
        status,
        rejectionReason: status === ProductStatus.REJECTED ? reason : null,
      },
    });

    if (status === ProductStatus.REJECTED) {
      await this.prisma.notification.create({
        data: {
          userId: product.shop.userId,
          title: `Product Rejected: "${product.name}"`,
          body: `Your product was rejected during moderation. Reason: ${reason ?? 'Does not comply with platform policy'}`,
        },
      });
    }

    return updated;
  }
}
