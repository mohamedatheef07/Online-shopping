import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogQueryDto } from './dto/admin.dto';
import { Prisma, ShopStatus, UserRole } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getAnalytics() {
    const [
      totalOrders,
      completedOrders,
      cancelledOrders,
      totalUsers,
      sellersCount,
      customersCount,
      shopsPending,
      shopsApproved,
      shopsSuspended,
      totalProducts,
      activeProducts,
      completedSellerOrders,
      pendingCommissionsAgg,
      realizedCommissionsAgg,
      refundsAgg,
      outstandingSettlementsAgg,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.order.count(),
      this.prisma.order.count({ where: { status: 'DELIVERED' } }),
      this.prisma.order.count({ where: { status: 'CANCELLED' } }),
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: UserRole.SELLER } }),
      this.prisma.user.count({ where: { role: UserRole.CUSTOMER } }),
      this.prisma.shop.count({ where: { status: ShopStatus.PENDING } }),
      this.prisma.shop.count({ where: { status: ShopStatus.APPROVED } }),
      this.prisma.shop.count({ where: { status: ShopStatus.SUSPENDED } }),
      this.prisma.product.count(),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.sellerOrder.findMany({
        where: { status: 'DELIVERED' },
        select: { total: true },
      }),
      this.prisma.commission.aggregate({
        where: { status: 'PENDING' },
        _sum: { amount: true },
      }),
      this.prisma.commission.aggregate({
        where: { status: { in: ['ELIGIBLE', 'SETTLEMENT_PENDING', 'SETTLED'] } },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        _sum: { refundedAmount: true },
      }),
      this.prisma.sellerSettlement.aggregate({
        where: { status: { in: ['PENDING', 'ELIGIBLE', 'PROCESSING'] } },
        _sum: { amount: true },
      }),
      this.prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { email: true, role: true } } },
      }),
    ]);

    let gmv = new Prisma.Decimal(0);
    for (const order of completedSellerOrders) {
      gmv = gmv.plus(order.total);
    }

    const pendingCommissions =
      pendingCommissionsAgg._sum.amount ?? new Prisma.Decimal(0);
    const realizedCommissionRevenue =
      realizedCommissionsAgg._sum.amount ?? new Prisma.Decimal(0);
    const totalRefunds = refundsAgg._sum.refundedAmount ?? new Prisma.Decimal(0);
    const outstandingSettlements =
      outstandingSettlementsAgg._sum.amount ?? new Prisma.Decimal(0);

    return {
      financials: {
        grossMerchandiseValueLKR: Number(gmv),
        pendingCommissionsLKR: Number(pendingCommissions),
        realizedCommissionRevenueLKR: Number(realizedCommissionRevenue),
        totalCommissionsCollectedLKR: Number(
          pendingCommissions.plus(realizedCommissionRevenue),
        ),
        refundAmountLKR: Number(totalRefunds),
        outstandingSellerSettlementsLKR: Number(outstandingSettlements),
        currency: 'LKR',
      },
      counts: {
        totalOrders,
        completedOrders,
        cancelledOrders,
        totalUsers,
        sellersCount,
        customersCount,
        shopsPendingReview: shopsPending,
        activeApprovedShops: shopsApproved,
        suspendedShops: shopsSuspended,
        totalProducts,
        activeProducts,
      },
      recentActivity: recentAuditLogs,
    };
  }

  async getPlatformSettings() {
    return this.prisma.platformSetting.findMany({
      orderBy: { key: 'asc' },
    });
  }

  async updatePlatformSetting(key: string, value: string, adminUserId: string) {
    const updated = await this.prisma.platformSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'PLATFORM_SETTING_UPDATED',
        entityType: 'PLATFORM_SETTING',
        entityId: key,
        metadata: { key, value },
      },
    });

    return updated;
  }

  async getAuditLogs(query: AuditLogQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.AuditLogWhereInput = {
      ...(query.entityType ? { entityType: query.entityType } : {}),
      ...(query.action ? { action: query.action } : {}),
    };

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, email: true, role: true } },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
