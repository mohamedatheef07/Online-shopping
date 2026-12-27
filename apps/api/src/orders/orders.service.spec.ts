import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';
import { CouponsService } from '../coupons/coupons.service';
import { OrderAlertsService } from '../notifications/order-alerts.service';
import { OrderStatus } from '@prisma/client';

describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: {
    shop: { findUnique: jest.Mock };
    sellerOrder: { findFirst: jest.Mock };
    customerProfile: { findUnique: jest.Mock };
    order: { findFirst: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      shop: { findUnique: jest.fn() },
      sellerOrder: { findFirst: jest.fn() },
      customerProfile: { findUnique: jest.fn() },
      order: { findFirst: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: prisma },
        { provide: CouponsService, useValue: { computeDiscount: jest.fn() } },
        { provide: OrderAlertsService, useValue: { dispatchNewOrderAlerts: jest.fn() } },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('rejects invalid seller order transition from PENDING_PAYMENT to DELIVERED', async () => {
    prisma.shop.findUnique.mockResolvedValue({ id: 'shop_1', name: 'Test Shop' });
    prisma.sellerOrder.findFirst.mockResolvedValue({
      id: 'so_1',
      shopId: 'shop_1',
      status: OrderStatus.PENDING_PAYMENT,
      items: [],
      order: { customerProfile: { userId: 'u_cust' } },
    });

    await expect(
      service.updateSellerOrderStatus('u_seller', 'so_1', {
        status: OrderStatus.DELIVERED,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects customer cancellation once order is DISPATCHED', async () => {
    prisma.customerProfile.findUnique.mockResolvedValue({ id: 'cp_1' });
    prisma.order.findFirst.mockResolvedValue({
      id: 'ord_1',
      customerProfileId: 'cp_1',
      status: OrderStatus.DISPATCHED,
      sellerOrders: [],
    });

    await expect(
      service.cancelCustomerOrder('u_cust', 'ord_1', { reason: 'Too late' }),
    ).rejects.toThrow(BadRequestException);
  });
});
