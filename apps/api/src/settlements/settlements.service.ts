import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  GenerateSettlementDto,
  UpdateSettlementStatusDto,
  SettlementQueryDto,
} from './dto/settlement.dto';
import { OrderStatus, SettlementStatus, Prisma } from '@prisma/client';

const VALID_SETTLEMENT_TRANSITIONS: Record<SettlementStatus, SettlementStatus[]> = {
  [SettlementStatus.PENDING]: [SettlementStatus.ELIGIBLE, SettlementStatus.FAILED],
  [SettlementStatus.ELIGIBLE]: [SettlementStatus.PROCESSING, SettlementStatus.FAILED],
  [SettlementStatus.PROCESSING]: [SettlementStatus.PAID, SettlementStatus.FAILED],
  [SettlementStatus.PAID]: [SettlementStatus.REVERSED],
  [SettlementStatus.FAILED]: [SettlementStatus.ELIGIBLE],
  [SettlementStatus.REVERSED]: [],
};

@Injectable()
export class SettlementsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSellerSettlements(userId: string) {
    const shop = await this.prisma.shop.findUnique({ where: { userId } });
    if (!shop) {
      throw new ForbiddenException('Shop not found for seller');
    }

    const [settlements, eligibleSellerOrders] = await Promise.all([
      this.prisma.sellerSettlement.findMany({
        where: { shopId: shop.id },
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
      this.prisma.sellerOrder.findMany({
        where: {
          shopId: shop.id,
          status: OrderStatus.DELIVERED,
          commissions: { some: { status: 'ELIGIBLE' } },
        },
        include: { items: true },
      }),
    ]);

    let unsettledEligibleBalance = new Prisma.Decimal(0);
    for (const so of eligibleSellerOrders) {
      for (const item of so.items) {
        unsettledEligibleBalance = unsettledEligibleBalance.plus(item.sellerAmount);
      }
    }

    return {
      shopId: shop.id,
      unsettledEligibleBalance: Number(unsettledEligibleBalance),
      currency: 'LKR',
      settlements,
    };
  }

  async getAllSettlementsForAdmin(query: SettlementQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.SellerSettlementWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.shopId ? { shopId: query.shopId } : {}),
    };

    const [settlements, total] = await Promise.all([
      this.prisma.sellerSettlement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          shop: { select: { id: true, name: true, slug: true } },
          items: true,
        },
      }),
      this.prisma.sellerSettlement.count({ where }),
    ]);

    return {
      settlements,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async generateSettlementForShop(adminUserId: string, dto: GenerateSettlementDto) {
    const shop = await this.prisma.shop.findUnique({ where: { id: dto.shopId } });
    if (!shop) throw new NotFoundException('Shop not found');

    return this.prisma.$transaction(async (tx) => {
      // Find delivered seller orders with ELIGIBLE commissions not already settled
      const existingSettledItems = await tx.settlementItem.findMany({
        select: { sellerOrderId: true },
      });
      const alreadySettledIds = new Set(existingSettledItems.map((i) => i.sellerOrderId));

      const candidateOrders = await tx.sellerOrder.findMany({
        where: {
          shopId: shop.id,
          status: OrderStatus.DELIVERED,
          commissions: { some: { status: 'ELIGIBLE' } },
        },
        include: { items: true },
      });

      const eligibleOrders = candidateOrders.filter(
        (so) => !alreadySettledIds.has(so.id),
      );

      if (eligibleOrders.length === 0) {
        throw new BadRequestException(
          'No eligible delivered orders available for settlement for this shop',
        );
      }

      let totalPayable = new Prisma.Decimal(0);
      const settlementItemInputs: { sellerOrderId: string; amount: Prisma.Decimal }[] = [];

      for (const so of eligibleOrders) {
        let orderSellerAmount = new Prisma.Decimal(0);
        for (const item of so.items) {
          orderSellerAmount = orderSellerAmount.plus(item.sellerAmount);
        }
        if (orderSellerAmount.gt(0)) {
          totalPayable = totalPayable.plus(orderSellerAmount);
          settlementItemInputs.push({
            sellerOrderId: so.id,
            amount: orderSellerAmount,
          });
        }
      }

      if (totalPayable.lte(0)) {
        throw new BadRequestException('Calculated settlement payable amount is zero');
      }

      const settlement = await tx.sellerSettlement.create({
        data: {
          shopId: shop.id,
          amount: totalPayable,
          currency: 'LKR',
          status: SettlementStatus.ELIGIBLE,
          notes: dto.notes,
          items: {
            create: settlementItemInputs,
          },
        },
        include: { items: true },
      });

      await tx.commission.updateMany({
        where: {
          sellerOrderId: { in: settlementItemInputs.map((i) => i.sellerOrderId) },
        },
        data: { status: 'SETTLEMENT_PENDING' },
      });

      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'SETTLEMENT_GENERATED',
          entityType: 'SELLER_SETTLEMENT',
          entityId: settlement.id,
          metadata: {
            shopId: shop.id,
            amount: Number(totalPayable),
            ordersCount: settlementItemInputs.length,
          },
        },
      });

      await tx.notification.create({
        data: {
          userId: shop.userId,
          title: `Settlement Created #${settlement.id.slice(-6).toUpperCase()}`,
          body: `A new settlement of LKR ${totalPayable.toFixed(2)} for ${settlementItemInputs.length} delivered order(s) is ready for payout processing.`,
        },
      });

      return settlement;
    });
  }

  async updateSettlementStatus(
    settlementId: string,
    adminUserId: string,
    dto: UpdateSettlementStatusDto,
  ) {
    const settlement = await this.prisma.sellerSettlement.findUnique({
      where: { id: settlementId },
      include: { shop: true, items: true },
    });
    if (!settlement) throw new NotFoundException('Settlement not found');

    const allowed = VALID_SETTLEMENT_TRANSITIONS[settlement.status] || [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid settlement transition from "${settlement.status}" to "${dto.status}". Allowed: ${allowed.join(', ') || 'None'}`,
      );
    }

    if (
      dto.status === SettlementStatus.PAID &&
      (!dto.paymentReference || !dto.paymentReference.trim())
    ) {
      throw new BadRequestException(
        'A valid paymentReference is required before marking a settlement as PAID',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.sellerSettlement.update({
        where: { id: settlementId },
        data: {
          status: dto.status,
          ...(dto.paymentReference ? { paymentReference: dto.paymentReference.trim() } : {}),
          ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
          ...(dto.status === SettlementStatus.PAID
            ? { processedBy: adminUserId, processedAt: new Date() }
            : {}),
        },
        include: { items: true },
      });

      if (dto.status === SettlementStatus.PAID) {
        await tx.commission.updateMany({
          where: {
            sellerOrderId: { in: settlement.items.map((i) => i.sellerOrderId) },
          },
          data: { status: 'SETTLED' },
        });
      } else if (dto.status === SettlementStatus.REVERSED) {
        await tx.commission.updateMany({
          where: {
            sellerOrderId: { in: settlement.items.map((i) => i.sellerOrderId) },
          },
          data: { status: 'REVERSED' },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: `SETTLEMENT_${dto.status}`,
          entityType: 'SELLER_SETTLEMENT',
          entityId: settlementId,
          metadata: {
            paymentReference: dto.paymentReference,
            amount: Number(settlement.amount),
          },
        },
      });

      await tx.notification.create({
        data: {
          userId: settlement.shop.userId,
          title: `Settlement ${dto.status} #${settlementId.slice(-6).toUpperCase()}`,
          body:
            dto.status === SettlementStatus.PAID
              ? `Your payout of LKR ${settlement.amount.toFixed(2)} has been marked PAID (Ref: ${dto.paymentReference}).`
              : `Your settlement status was updated to ${dto.status}.`,
        },
      });

      return updated;
    });
  }
}
