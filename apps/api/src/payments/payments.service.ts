import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import {
  InitiatePaymentDto,
  SimulatePaymentDto,
  PaymentWebhookDto,
  RefundPaymentDto,
} from './dto/payment.dto';
import { MockDevPaymentAdapter } from './mock-dev.adapter';
import { PaymentStatus, OrderStatus, UserRole, Prisma } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private readonly devAdapter: MockDevPaymentAdapter;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const webhookSecret =
      this.configService.get<string>('PAYMENT_WEBHOOK_SECRET') || '';
    this.devAdapter = new MockDevPaymentAdapter(webhookSecret);
  }

  async initiatePayment(userId: string, dto: InitiatePaymentDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: {
        customerProfile: true,
        sellerOrders: { include: { shop: true } },
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    if (order.customerProfile.userId !== userId) {
      throw new ForbiddenException('Unauthorized order access');
    }
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Cannot pay for a cancelled order');
    }
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('This order has already been paid for');
    }

    if (dto.provider === 'PAYHERE') {
      const publicKey = this.configService.get<string>('PAYMENT_PROVIDER_PUBLIC_KEY');
      const secretKey = this.configService.get<string>('PAYMENT_PROVIDER_SECRET_KEY');
      if (!publicKey || !secretKey || publicKey.startsWith('demo')) {
        throw new BadRequestException(
          'Live payment gateway credentials are not configured. Use CASH_ON_DELIVERY or DEVELOPMENT_SIMULATOR.',
        );
      }
    }

    const intent = await this.devAdapter.createPaymentIntent({
      orderId: order.id,
      amount: Number(order.grandTotal),
      currency: order.currency,
      method: dto.provider,
    });

    const providerRef =
      dto.provider === 'CASH_ON_DELIVERY'
        ? `COD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
        : intent.providerReference;

    const payment = await this.prisma.payment.create({
      data: {
        orderId: order.id,
        provider: dto.provider,
        providerReference: providerRef,
        amount: order.grandTotal,
        currency: order.currency,
        status: PaymentStatus.PENDING,
        metadata: {
          initiatedAt: new Date().toISOString(),
          nonProduction: dto.provider === 'DEVELOPMENT_SIMULATOR',
        },
      },
    });

    if (dto.provider === 'CASH_ON_DELIVERY') {
      return {
        paymentId: payment.id,
        providerReference: providerRef,
        status: 'PENDING_CASH_ON_DELIVERY',
        instructions: 'Please pay cash to courier upon package delivery.',
      };
    }

    return {
      paymentId: payment.id,
      providerReference: providerRef,
      amount: Number(order.grandTotal),
      currency: order.currency,
      status: 'PENDING',
      simulationAvailable: process.env.NODE_ENV !== 'production',
    };
  }

  async simulatePayment(userId: string, paymentId: string, dto: SimulatePaymentDto) {
    if (this.configService.get<string>('NODE_ENV') === 'production') {
      throw new ForbiddenException(
        'Development payment simulation is disabled in production',
      );
    }

    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: {
          include: {
            customerProfile: true,
            sellerOrders: { include: { shop: true } },
          },
        },
      },
    });

    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.order.customerProfile.userId !== userId) {
      throw new ForbiddenException('Unauthorized payment access');
    }
    if (payment.status === PaymentStatus.PAID) {
      throw new BadRequestException('Payment has already been confirmed');
    }

    if (dto.success) {
      const updated = await this.markPaymentPaid(
        payment,
        userId,
        `DEV-SIM-${paymentId}-${Date.now()}`,
        { simulated: true, reason: dto.reason },
      );

      return {
        success: true,
        message: 'Payment simulated and processed successfully (NON-PRODUCTION)',
        payment: updated,
      };
    }

    await this.markPaymentFailed(
      payment,
      `DEV-FAIL-${paymentId}-${Date.now()}`,
      dto.reason ?? 'Declined by issuer',
      userId,
    );

    return {
      success: false,
      message: 'Payment simulation declined',
    };
  }

  async handleWebhook(signature: string | undefined, dto: PaymentWebhookDto) {
    const isValid = await this.devAdapter.verifyWebhook(dto, signature);
    if (!isValid) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const existingEvent = await this.prisma.paymentEvent.findUnique({
      where: { providerEventId: dto.eventId },
    });
    if (existingEvent) {
      return {
        received: true,
        duplicate: true,
        message: 'Webhook event already processed',
      };
    }

    const payment = await this.prisma.payment.findFirst({
      where: { providerReference: dto.providerReference },
      include: {
        order: {
          include: {
            customerProfile: true,
            sellerOrders: { include: { shop: true, items: true } },
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Referenced payment not found');
    }

    if (dto.status === 'PAYMENT_SUCCESS') {
      if (payment.status === PaymentStatus.PAID) {
        return { received: true, duplicate: true };
      }
      await this.markPaymentPaid(payment, undefined, dto.eventId, {
        webhook: true,
        providerEventId: dto.eventId,
      });
      return { received: true, status: 'PAID' };
    }

    await this.markPaymentFailed(
      payment,
      dto.eventId,
      dto.reason ?? 'Webhook payment failed',
    );
    return { received: true, status: 'FAILED' };
  }

  async refundPayment(
    paymentId: string,
    adminUserId: string,
    dto: RefundPaymentDto,
  ) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: {
          include: {
            customerProfile: true,
            sellerOrders: true,
          },
        },
      },
    });

    if (!payment) throw new NotFoundException('Payment not found');
    if (
      payment.status !== PaymentStatus.PAID &&
      payment.status !== PaymentStatus.PARTIALLY_REFUNDED
    ) {
      throw new BadRequestException(
        `Cannot refund a payment in "${payment.status}" status`,
      );
    }

    const refundAmount = new Prisma.Decimal(dto.amount).toDecimalPlaces(
      2,
      Prisma.Decimal.ROUND_HALF_UP,
    );
    const newRefundedTotal = payment.refundedAmount.plus(refundAmount);

    if (newRefundedTotal.gt(payment.amount)) {
      throw new BadRequestException(
        `Refund exceeds remaining paid balance. Paid: ${payment.amount.toFixed(2)}, Already refunded: ${payment.refundedAmount.toFixed(2)}`,
      );
    }

    const isFullRefund = newRefundedTotal.eq(payment.amount);
    const nextPaymentStatus = isFullRefund
      ? PaymentStatus.REFUNDED
      : PaymentStatus.PARTIALLY_REFUNDED;
    const nextOrderStatus = isFullRefund
      ? OrderStatus.REFUNDED
      : OrderStatus.PARTIALLY_REFUNDED;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id: paymentId },
        data: {
          refundedAmount: newRefundedTotal,
          status: nextPaymentStatus,
        },
      });

      await tx.paymentEvent.create({
        data: {
          paymentId,
          type: isFullRefund ? 'FULL_REFUND' : 'PARTIAL_REFUND',
          data: {
            refundAmount: Number(refundAmount),
            totalRefunded: Number(newRefundedTotal),
            reason: dto.reason,
            adminUserId,
          },
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: nextPaymentStatus,
          status: nextOrderStatus,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          fromStatus: payment.order.status,
          toStatus: nextOrderStatus,
          changedBy: adminUserId,
          reason: `Refund of LKR ${refundAmount.toFixed(2)}: ${dto.reason}`,
        },
      });

      if (isFullRefund) {
        await tx.sellerOrder.updateMany({
          where: { orderId: payment.orderId },
          data: { status: OrderStatus.REFUNDED },
        });
        await tx.commission.updateMany({
          where: {
            sellerOrderId: {
              in: payment.order.sellerOrders.map((so) => so.id),
            },
          },
          data: { status: 'REVERSED' },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: isFullRefund ? 'PAYMENT_REFUNDED' : 'PAYMENT_PARTIALLY_REFUNDED',
          entityType: 'PAYMENT',
          entityId: paymentId,
          metadata: {
            orderId: payment.orderId,
            refundAmount: Number(refundAmount),
            reason: dto.reason,
          },
        },
      });

      await tx.notification.create({
        data: {
          userId: payment.order.customerProfile.userId,
          title: `Refund Processed #${payment.orderId.slice(-6).toUpperCase()}`,
          body: `A refund of LKR ${refundAmount.toFixed(2)} has been recorded. Reason: ${dto.reason}`,
        },
      });

      return updated;
    });
  }

  async getPaymentByOrderId(orderId: string, userId: string, userRole: UserRole) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { customerProfile: true },
    });
    if (!order) throw new NotFoundException('Order not found');

    if (
      userRole !== UserRole.ADMIN &&
      order.customerProfile.userId !== userId
    ) {
      throw new ForbiddenException('You do not have access to this order payment');
    }

    return this.prisma.payment.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
      include: { events: true },
    });
  }

  private async markPaymentPaid(
    payment: any,
    actorUserId: string | undefined,
    providerEventId: string,
    eventData: Record<string, any>,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const paidPayment = await tx.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.PAID },
      });

      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          type: 'PAYMENT_SUCCESS',
          providerEventId,
          data: eventData,
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: OrderStatus.CONFIRMED,
          paymentStatus: PaymentStatus.PAID,
        },
      });

      await tx.sellerOrder.updateMany({
        where: { orderId: payment.orderId, status: OrderStatus.PENDING_PAYMENT },
        data: { status: OrderStatus.CONFIRMED },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          fromStatus: OrderStatus.PENDING_PAYMENT,
          toStatus: OrderStatus.CONFIRMED,
          changedBy: actorUserId ?? 'SYSTEM_WEBHOOK',
          reason: 'Payment verified and authorized',
        },
      });

      await tx.notification.create({
        data: {
          userId: payment.order.customerProfile.userId,
          title: `Payment Received #${payment.orderId.slice(-6).toUpperCase()}`,
          body: `Your payment of LKR ${payment.amount} was confirmed successfully. The shops have been notified to fulfill your items.`,
        },
      });

      return paidPayment;
    });
  }

  private async markPaymentFailed(
    payment: any,
    providerEventId: string,
    reason: string,
    actorUserId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED },
      });

      await tx.paymentEvent.create({
        data: {
          paymentId: payment.id,
          type: 'PAYMENT_FAILED',
          providerEventId,
          data: { reason },
        },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: { paymentStatus: PaymentStatus.FAILED },
      });

      await tx.notification.create({
        data: {
          userId: payment.order.customerProfile.userId,
          title: `Payment Failed #${payment.orderId.slice(-6).toUpperCase()}`,
          body: `Payment could not be completed (${reason}). Please retry payment.`,
        },
      });

      if (actorUserId) {
        await tx.auditLog.create({
          data: {
            userId: actorUserId,
            action: 'PAYMENT_FAILED',
            entityType: 'PAYMENT',
            entityId: payment.id,
            metadata: { reason },
          },
        });
      }
    });
  }
}
