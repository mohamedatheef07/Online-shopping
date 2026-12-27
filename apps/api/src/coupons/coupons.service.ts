import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto, UpdateCouponDto } from './dto/coupon.dto';
import { Coupon, CouponType, Prisma } from '@prisma/client';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Validates coupon eligibility and computes decimal-safe discount amount.
   * Never trusts frontend calculations or allows discount to exceed eligible subtotal / cap.
   */
  computeDiscount(
    coupon: Coupon,
    eligibleSubtotal: Prisma.Decimal,
    now: Date = new Date(),
  ): Prisma.Decimal {
    if (!coupon.isActive) {
      throw new BadRequestException('This coupon code is inactive');
    }
    if (coupon.startsAt && coupon.startsAt > now) {
      throw new BadRequestException('This coupon code is not active yet');
    }
    if (coupon.expiresAt && coupon.expiresAt < now) {
      throw new BadRequestException('This coupon code has expired');
    }
    if (coupon.maxUsage !== null && coupon.usageCount >= coupon.maxUsage) {
      throw new BadRequestException('This coupon code has reached its usage limit');
    }
    if (
      coupon.minOrderValue !== null &&
      eligibleSubtotal.lt(coupon.minOrderValue)
    ) {
      throw new BadRequestException(
        `Minimum order value of LKR ${coupon.minOrderValue.toFixed(2)} is required for this coupon`,
      );
    }
    if (eligibleSubtotal.lte(0)) {
      throw new BadRequestException('No eligible items in cart for this coupon');
    }

    let discount: Prisma.Decimal;
    if (coupon.type === CouponType.PERCENTAGE) {
      discount = eligibleSubtotal
        .mul(coupon.value)
        .div(100)
        .toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    } else {
      discount = coupon.value.toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
    }

    if (coupon.maxDiscount !== null && discount.gt(coupon.maxDiscount)) {
      discount = coupon.maxDiscount;
    }

    if (discount.gt(eligibleSubtotal)) {
      discount = eligibleSubtotal;
    }

    return discount;
  }

  async validateCouponForCart(userId: string, rawCode: string) {
    const code = rawCode.trim().toUpperCase();
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon) {
      throw new NotFoundException('Invalid coupon code');
    }

    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
      include: {
        cart: {
          include: {
            items: {
              include: {
                product: true,
                productVariant: true,
              },
            },
          },
        },
      },
    });

    if (!profile?.cart || profile.cart.items.length === 0) {
      throw new BadRequestException('Your shopping cart is empty');
    }

    let eligibleSubtotal = new Prisma.Decimal(0);
    for (const item of profile.cart.items) {
      if (coupon.shopId && item.product.shopId !== coupon.shopId) {
        continue;
      }
      const unitPrice =
        item.productVariant?.price ??
        item.product.salePrice ??
        item.product.basePrice;
      eligibleSubtotal = eligibleSubtotal.plus(unitPrice.mul(item.quantity));
    }

    const discount = this.computeDiscount(coupon, eligibleSubtotal);

    return {
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      type: coupon.type,
      eligibleSubtotal: Number(eligibleSubtotal),
      discountAmount: Number(discount),
      currency: 'LKR',
    };
  }

  // ─── Admin CRUD ─────────────────────────────────────────────────────────────

  async createCoupon(adminUserId: string, dto: CreateCouponDto) {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.prisma.coupon.findUnique({ where: { code } });
    if (existing) {
      throw new ConflictException(`Coupon code "${code}" already exists`);
    }

    if (dto.type === CouponType.PERCENTAGE && dto.value > 100) {
      throw new BadRequestException('Percentage coupon value cannot exceed 100');
    }

    if (dto.shopId) {
      const shop = await this.prisma.shop.findUnique({ where: { id: dto.shopId } });
      if (!shop) throw new BadRequestException('Target shop not found');
    }

    const coupon = await this.prisma.coupon.create({
      data: {
        code,
        type: dto.type,
        value: new Prisma.Decimal(dto.value),
        maxDiscount:
          dto.maxDiscount !== undefined ? new Prisma.Decimal(dto.maxDiscount) : null,
        minOrderValue:
          dto.minOrderValue !== undefined ? new Prisma.Decimal(dto.minOrderValue) : null,
        shopId: dto.shopId ?? null,
        maxUsage: dto.maxUsage ?? null,
        isActive: dto.isActive ?? true,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : null,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'COUPON_CREATED',
        entityType: 'COUPON',
        entityId: coupon.id,
        metadata: { code: coupon.code, type: coupon.type, value: dto.value },
      },
    });

    return coupon;
  }

  async listCouponsForAdmin() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { redemptions: true } } },
    });
  }

  async updateCoupon(id: string, adminUserId: string, dto: UpdateCouponDto) {
    const existing = await this.prisma.coupon.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Coupon not found');

    if (
      existing.type === CouponType.PERCENTAGE &&
      dto.value !== undefined &&
      dto.value > 100
    ) {
      throw new BadRequestException('Percentage coupon value cannot exceed 100');
    }

    const updated = await this.prisma.coupon.update({
      where: { id },
      data: {
        ...(dto.value !== undefined ? { value: new Prisma.Decimal(dto.value) } : {}),
        ...(dto.maxDiscount !== undefined
          ? { maxDiscount: new Prisma.Decimal(dto.maxDiscount) }
          : {}),
        ...(dto.minOrderValue !== undefined
          ? { minOrderValue: new Prisma.Decimal(dto.minOrderValue) }
          : {}),
        ...(dto.maxUsage !== undefined ? { maxUsage: dto.maxUsage } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.startsAt !== undefined ? { startsAt: new Date(dto.startsAt) } : {}),
        ...(dto.expiresAt !== undefined ? { expiresAt: new Date(dto.expiresAt) } : {}),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'COUPON_UPDATED',
        entityType: 'COUPON',
        entityId: id,
        metadata: { code: updated.code },
      },
    });

    return updated;
  }

  async deactivateCoupon(id: string, adminUserId: string) {
    const existing = await this.prisma.coupon.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Coupon not found');

    const updated = await this.prisma.coupon.update({
      where: { id },
      data: { isActive: false },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'COUPON_DEACTIVATED',
        entityType: 'COUPON',
        entityId: id,
        metadata: { code: updated.code },
      },
    });

    return updated;
  }
}
