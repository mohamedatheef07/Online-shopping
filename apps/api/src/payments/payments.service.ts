import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { InitiatePaymentDto, SimulatePaymentDto } from './dto/payment.dto';
import { PaymentStatus, OrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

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
      throw new BadRequestException('Unauthorized order access');
    }
    if (order.paymentStatus === PaymentStatus.PAID) {
      throw new BadRequestException('This order has already been paid for');
    }

    const providerRef = `PAY-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    // Create payment entry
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
          customerEmail: order.customerProfile.userId,
        },
      },
    });

    // If COD, mark payment as confirmed pending delivery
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

    if (dto.success) {
      const updated = await this.prisma.$transaction(async (tx) => {
        const paidPayment = await tx.payment.update({
          where: { id: paymentId },
          data: { status: PaymentStatus.PAID },
        });

        // Record payment event
        await tx.paymentEvent.create({
          data: {
            paymentId,
            type: 'PAYMENT_SUCCESS',
            data: { simulated: true, reason: dto.reason },
          },
        });

        // Advance parent order
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.CONFIRMED,
            paymentStatus: PaymentStatus.PAID,
          },
        });

        // Advance seller suborders to CONFIRMED
        await tx.sellerOrder.updateMany({
          where: { orderId: payment.orderId, status: OrderStatus.PENDING_PAYMENT },
          data: { status: OrderStatus.CONFIRMED },
        });

        // Order history
        await tx.orderStatusHistory.create({
          data: {
            orderId: payment.orderId,
            fromStatus: OrderStatus.PENDING_PAYMENT,
            toStatus: OrderStatus.CONFIRMED,
            changedBy: userId,
            reason: 'Payment verified and authorized',
          },
        });

        // Notify customer
        await tx.notification.create({
          data: {
            userId: payment.order.customerProfile.userId,
            title: `Payment Received #${payment.orderId.slice(-6).toUpperCase()}`,
            body: `Your payment of LKR ${payment.amount} was confirmed successfully. The shops have been notified to fulfill your items.`,
          },
        });

        return paidPayment;
      });

      return {
        success: true,
        message: 'Payment simulated and processed successfully',
        payment: updated,
      };
    } else {
      await this.prisma.payment.update({
        where: { id: paymentId },
        data: { status: PaymentStatus.FAILED },
      });

      await this.prisma.paymentEvent.create({
        data: {
          paymentId,
          type: 'PAYMENT_FAILED',
          data: { reason: dto.reason ?? 'Declined by issuer' },
        },
      });

      return {
        success: false,
        message: 'Payment simulation declined',
      };
    }
  }

  async getPaymentByOrderId(orderId: string) {
    return this.prisma.payment.findMany({
      where: { orderId },
      orderBy: { createdAt: 'desc' },
      include: { events: true },
    });
  }
}
