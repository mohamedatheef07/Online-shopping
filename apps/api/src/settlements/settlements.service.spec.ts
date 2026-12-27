import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { SettlementsService } from './settlements.service';
import { PrismaService } from '../prisma/prisma.service';
import { SettlementStatus, Prisma } from '@prisma/client';

describe('SettlementsService', () => {
  let service: SettlementsService;
  let prisma: {
    sellerSettlement: { findUnique: jest.Mock; update: jest.Mock };
    commission: { updateMany: jest.Mock };
    auditLog: { create: jest.Mock };
    notification: { create: jest.Mock };
    $transaction: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      sellerSettlement: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      commission: { updateMany: jest.fn() },
      auditLog: { create: jest.fn() },
      notification: { create: jest.fn() },
      $transaction: jest.fn((cb) => cb(prisma)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SettlementsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<SettlementsService>(SettlementsService);
  });

  it('rejects marking a settlement PAID without a paymentReference', async () => {
    prisma.sellerSettlement.findUnique.mockResolvedValue({
      id: 'stl_1',
      status: SettlementStatus.PROCESSING,
      amount: new Prisma.Decimal(4500),
      shop: { userId: 'u_seller' },
      items: [{ sellerOrderId: 'so_1' }],
    });

    await expect(
      service.updateSettlementStatus('stl_1', 'u_admin', {
        status: SettlementStatus.PAID,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects invalid transition from ELIGIBLE directly to PAID', async () => {
    prisma.sellerSettlement.findUnique.mockResolvedValue({
      id: 'stl_1',
      status: SettlementStatus.ELIGIBLE,
      amount: new Prisma.Decimal(4500),
      shop: { userId: 'u_seller' },
      items: [],
    });

    await expect(
      service.updateSettlementStatus('stl_1', 'u_admin', {
        status: SettlementStatus.PAID,
        paymentReference: 'BANK-REF-123',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('marks PROCESSING settlement PAID with valid reference and settles commissions', async () => {
    prisma.sellerSettlement.findUnique.mockResolvedValue({
      id: 'stl_1',
      status: SettlementStatus.PROCESSING,
      amount: new Prisma.Decimal(4500),
      shop: { userId: 'u_seller' },
      items: [{ sellerOrderId: 'so_1' }],
    });
    prisma.sellerSettlement.update.mockResolvedValue({
      id: 'stl_1',
      status: SettlementStatus.PAID,
      paymentReference: 'BANK-TXN-9988',
    });

    const res = await service.updateSettlementStatus('stl_1', 'u_admin', {
      status: SettlementStatus.PAID,
      paymentReference: 'BANK-TXN-9988',
    });

    expect(res.status).toBe(SettlementStatus.PAID);
    expect(prisma.commission.updateMany).toHaveBeenCalledWith({
      where: { sellerOrderId: { in: ['so_1'] } },
      data: { status: 'SETTLED' },
    });
  });
});
