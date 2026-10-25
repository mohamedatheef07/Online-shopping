import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  RegisterShopDto,
  UpdateShopDto,
  ReviewShopDto,
  SuspendShopDto,
  ShopQueryDto,
} from './dto/shop.dto';
import { ShopStatus, UserRole, Prisma } from '@prisma/client';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ShopsService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Seller Shop Registration ────────────────────────────────────────────────

  async registerShop(userId: string, dto: RegisterShopDto) {
    const existingShop = await this.prisma.shop.findUnique({
      where: { userId },
    });
    if (existingShop) {
      throw new ConflictException('You have already registered a shop');
    }

    const category = await this.prisma.shopCategory.findUnique({
      where: { id: dto.primaryCategoryId },
    });
    if (!category || !category.isActive) {
      throw new BadRequestException('Invalid or inactive primary shop category');
    }

    let baseSlug = slugify(dto.name);
    let slug = baseSlug;
    let counter = 1;
    while (await this.prisma.shop.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const shop = await this.prisma.$transaction(async (tx) => {
      const created = await tx.shop.create({
        data: {
          userId,
          name: dto.name,
          slug,
          description: dto.description,
          phone: dto.phone,
          addressLine1: dto.addressLine1,
          addressLine2: dto.addressLine2,
          city: dto.city,
          district: dto.district,
          province: dto.province,
          status: ShopStatus.PENDING,
          categoryAssignments: {
            create: {
              shopCategoryId: dto.primaryCategoryId,
              isPrimary: true,
            },
          },
        },
        include: {
          categoryAssignments: {
            include: { shopCategory: true },
          },
        },
      });

      // Update user role to SELLER if currently CUSTOMER
      await tx.user.update({
        where: { id: userId },
        data: { role: UserRole.SELLER },
      });

      // Send initial in-app notification
      await tx.notification.create({
        data: {
          userId,
          title: 'Shop Application Submitted',
          body: `Your shop "${dto.name}" has been registered and is pending approval from our team.`,
        },
      });

      // Create audit log
      await tx.auditLog.create({
        data: {
          userId,
          action: 'SHOP_REGISTERED',
          entityType: 'SHOP',
          entityId: created.id,
          metadata: { shopName: dto.name, slug },
        },
      });

      return created;
    });

    return shop;
  }

  // ─── Current Seller Shop ─────────────────────────────────────────────────────

  async getMyShop(userId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { userId },
      include: {
        categoryAssignments: {
          include: { shopCategory: true },
        },
        _count: {
          select: {
            products: true,
            sellerOrders: true,
          },
        },
      },
    });

    if (!shop) {
      throw new NotFoundException('No shop found for current seller');
    }

    return shop;
  }

  async updateMyShop(userId: string, dto: UpdateShopDto) {
    const shop = await this.prisma.shop.findUnique({
      where: { userId },
    });
    if (!shop) {
      throw new NotFoundException('No shop found for current seller');
    }

    return this.prisma.shop.update({
      where: { id: shop.id },
      data: {
        description: dto.description ?? shop.description,
        phone: dto.phone ?? shop.phone,
        addressLine1: dto.addressLine1 ?? shop.addressLine1,
        addressLine2: dto.addressLine2 ?? shop.addressLine2,
        city: dto.city ?? shop.city,
        district: dto.district ?? shop.district,
        province: dto.province ?? shop.province,
      },
      include: {
        categoryAssignments: {
          include: { shopCategory: true },
        },
      },
    });
  }

  async getSellerDashboard(userId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { userId },
    });
    if (!shop) {
      throw new NotFoundException('No shop found for current seller');
    }

    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      productCount,
      allVariants,
      completedSellerOrders,
      settlementAggregate,
      recentOrders,
    ] = await Promise.all([
      this.prisma.sellerOrder.count({ where: { shopId: shop.id } }),
      this.prisma.sellerOrder.count({
        where: {
          shopId: shop.id,
          status: { in: ['PENDING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'PACKED', 'DISPATCHED'] },
        },
      }),
      this.prisma.sellerOrder.count({
        where: { shopId: shop.id, status: 'DELIVERED' },
      }),
      this.prisma.product.count({ where: { shopId: shop.id } }),
      this.prisma.productVariant.findMany({
        where: { product: { shopId: shop.id } },
        select: { id: true, stock: true },
      }),
      this.prisma.sellerOrder.findMany({
        where: { shopId: shop.id, status: 'DELIVERED' },
        select: {
          total: true,
          commissions: { select: { amount: true } },
        },
      }),
      this.prisma.sellerSettlement.aggregate({
        where: { shopId: shop.id, status: 'ELIGIBLE' },
        _sum: { amount: true },
      }),
      this.prisma.sellerOrder.findMany({
        where: { shopId: shop.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          items: true,
          order: {
            select: {
              customerProfile: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
      }),
    ]);

    const lowStockCount = allVariants.filter(
      (v) => v.stock > 0 && v.stock <= 5,
    ).length;
    const outOfStockCount = allVariants.filter((v) => v.stock <= 0).length;

    let grossSales = new Prisma.Decimal(0);
    let commissionCharged = new Prisma.Decimal(0);

    for (const order of completedSellerOrders) {
      grossSales = grossSales.plus(order.total);
      for (const comm of order.commissions) {
        commissionCharged = commissionCharged.plus(comm.amount);
      }
    }

    const eligibleSettlementBalance =
      settlementAggregate._sum.amount ?? new Prisma.Decimal(0);

    return {
      shop: {
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        status: shop.status,
      },
      metrics: {
        totalOrders,
        pendingOrders,
        completedOrders,
        productCount,
        lowStockCount,
        outOfStockCount,
        grossSales: Number(grossSales),
        commissionCharged: Number(commissionCharged),
        netSellerEarnings: Number(grossSales.minus(commissionCharged)),
        eligibleSettlementBalance: Number(eligibleSettlementBalance),
      },
      recentOrders,
    };
  }

  // ─── Public Shop Endpoints ───────────────────────────────────────────────────

  async getPublicShops(query: ShopQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ShopWhereInput = {
      status: ShopStatus.APPROVED,
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { description: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.city
        ? { city: { contains: query.city, mode: 'insensitive' } }
        : {}),
      ...(query.categoryId
        ? {
            categoryAssignments: {
              some: { shopCategoryId: query.categoryId },
            },
          }
        : {}),
    };

    const [shops, total] = await Promise.all([
      this.prisma.shop.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          categoryAssignments: {
            include: { shopCategory: true },
          },
          _count: {
            select: { products: true },
          },
        },
      }),
      this.prisma.shop.count({ where }),
    ]);

    return {
      shops,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getPublicShopBySlug(slug: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { slug },
      include: {
        categoryAssignments: {
          include: { shopCategory: true },
        },
        products: {
          where: { status: 'ACTIVE' },
          take: 24,
          orderBy: { createdAt: 'desc' },
          include: {
            images: { where: { isMain: true }, take: 1 },
            variants: { where: { isActive: true } },
          },
        },
        _count: {
          select: { products: true, reviews: true },
        },
      },
    });

    if (!shop || shop.status !== ShopStatus.APPROVED) {
      throw new NotFoundException('Shop not found or not currently active');
    }

    return shop;
  }

  // ─── Administrator Shop Management ──────────────────────────────────────────

  async getAllShopsForAdmin(query: ShopQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ShopWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { user: { email: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [shops, total] = await Promise.all([
      this.prisma.shop.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, email: true, createdAt: true },
          },
          categoryAssignments: {
            include: { shopCategory: true },
          },
          _count: {
            select: { products: true, sellerOrders: true },
          },
        },
      }),
      this.prisma.shop.count({ where }),
    ]);

    return {
      shops,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async reviewShop(shopId: string, adminUserId: string, dto: ReviewShopDto) {
    const shop = await this.prisma.shop.findUnique({
      where: { id: shopId },
      include: { user: true },
    });
    if (!shop) throw new NotFoundException('Shop not found');

    if (dto.decision === 'REJECTED' && !dto.reason) {
      throw new BadRequestException('A reason is required when rejecting a shop application');
    }

    const updated = await this.prisma.shop.update({
      where: { id: shopId },
      data: {
        status: dto.decision === 'APPROVED' ? ShopStatus.APPROVED : ShopStatus.REJECTED,
        rejectionReason: dto.decision === 'REJECTED' ? dto.reason : null,
        reviewedBy: adminUserId,
        reviewedAt: new Date(),
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: shop.userId,
        title: `Shop Application ${dto.decision}`,
        body:
          dto.decision === 'APPROVED'
            ? `Congratulations! Your shop "${shop.name}" has been approved. You can now add products and start selling.`
            : `Your shop application "${shop.name}" was rejected. Reason: ${dto.reason}`,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: `SHOP_${dto.decision}`,
        entityType: 'SHOP',
        entityId: shopId,
        metadata: { decision: dto.decision, reason: dto.reason },
      },
    });

    return updated;
  }

  async suspendShop(shopId: string, adminUserId: string, dto: SuspendShopDto) {
    const shop = await this.prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) throw new NotFoundException('Shop not found');

    const updated = await this.prisma.shop.update({
      where: { id: shopId },
      data: {
        status: ShopStatus.SUSPENDED,
        suspensionReason: dto.reason,
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: shop.userId,
        title: 'Shop Suspended',
        body: `Your shop "${shop.name}" has been suspended. Reason: ${dto.reason}. Contact support for assistance.`,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'SHOP_SUSPENDED',
        entityType: 'SHOP',
        entityId: shopId,
        metadata: { reason: dto.reason },
      },
    });

    return updated;
  }

  async unsuspendShop(shopId: string, adminUserId: string) {
    const shop = await this.prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) throw new NotFoundException('Shop not found');

    const updated = await this.prisma.shop.update({
      where: { id: shopId },
      data: {
        status: ShopStatus.APPROVED,
        suspensionReason: null,
      },
    });

    await this.prisma.notification.create({
      data: {
        userId: shop.userId,
        title: 'Shop Reactivated',
        body: `Your shop "${shop.name}" suspension has been lifted. You can resume operations.`,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'SHOP_UNSUSPENDED',
        entityType: 'SHOP',
        entityId: shopId,
      },
    });

    return updated;
  }

  async setCommissionOverride(shopId: string, adminUserId: string, rate: number) {
    const shop = await this.prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) throw new NotFoundException('Shop not found');

    const updated = await this.prisma.shop.update({
      where: { id: shopId },
      data: {
        commissionRateOverride: new Prisma.Decimal(rate),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'SHOP_COMMISSION_OVERRIDE_UPDATED',
        entityType: 'SHOP',
        entityId: shopId,
        metadata: { rate },
      },
    });

    return updated;
  }
}
