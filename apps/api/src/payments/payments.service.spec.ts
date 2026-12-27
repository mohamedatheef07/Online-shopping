import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentStatus, OrderStatus, Prisma } from '@prisma/client';

describe('PaymentsService', () => {
  let service: PaymentsService;
  let prisma: {
    payment: { findUnique: jest.Mock; findFirst: jest.Mock; update: jest.Mock };
    paymentEvent: { findUnique: jest.Mock; create: jest.Mock };
    order: { update: jest.Mock };
    sellerOrder: { updateMany: jest.Mock };
    orderStatusHistory: { create: jest.Mock };
    commission: { updateMany: jest.Mock };
    auditLog: { create: jest.Mock };
    notification: { create: jest.Mock };
    $transaction: jest.Mock;
  };

  const webhookSecret = 'test-webhook-secret';

  beforeEach(async () => {
    prisma = {
      payment: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
      paymentEvent: { findUnique: jest.fn(), create: jest.fn() },
      order: { update: jest.fn() },
      sellerOrder: { updateMany: jest.fn() },
      orderStatusHistory: { create: jest.fn() },
      commission: { updateMany: jest.fn() },
      auditLog: { create: jest.fn() },
      notification: { create: jest.fn() },
      $transaction: jest.fn((cb) => cb(prisma)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        { provide: PrismaService, useValue: prisma },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) =>
              key === 'PAYMENT_WEBHOOK_SECRET' ? webhookSecret : 'test',
          },
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('rejects forged webhook signature', async () => {
    await expect(
      service.handleWebhook('forged-signature', {
        eventId: 'evt_1',
        providerReference: 'DEV-PAY-1',
        status: 'PAYMENT_SUCCESS',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('handles duplicate webhooks idempotently', async () => {
    const payload = {
      eventId: 'evt_dup_1',
      providerReference: 'DEV-PAY-1',
      status: 'PAYMENT_SUCCESS' as const,
    };
    const sig = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    prisma.paymentEvent.findUnique.mockResolvedValue({ id: 'pe_1' });

    const result = await service.handleWebhook(sig, payload);
    expect(result).toEqual({
      received: true,
      duplicate: true,
      message: 'Webhook event already processed',
    });
    expect(prisma.payment.findFirst).not.toHaveBeenCalled();
  });

  it('rejects refund exceeding remaining paid amount', async () => {
    prisma.payment.findUnique.mockResolvedValue({
      id: 'pay_1',
      orderId: 'ord_1',
      amount: new Prisma.Decimal(5000),
      refundedAmount: new Prisma.Decimal(3000),
      status: PaymentStatus.PARTIALLY_REFUNDED,
      order: {
        status: OrderStatus.PARTIALLY_REFUNDED,
        customerProfile: { userId: 'u_1' },
        sellerOrders: [],
      },
    });

    await expect(
      service.refundPayment('pay_1', 'admin_1', {
        amount: 2500,
        reason: 'Over refund attempt',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
