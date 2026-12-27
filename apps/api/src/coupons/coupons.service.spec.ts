import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { PrismaService } from '../prisma/prisma.service';
import { Coupon, CouponType, Prisma } from '@prisma/client';

describe('CouponsService', () => {
  let service: CouponsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CouponsService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<CouponsService>(CouponsService);
  });

  const makeCoupon = (overrides: Partial<Coupon> = {}): Coupon => ({
    id: 'cpn_1',
    code: 'CEYLON10',
    type: CouponType.PERCENTAGE,
    value: new Prisma.Decimal(10),
    maxDiscount: null,
    minOrderValue: null,
    shopId: null,
    maxUsage: null,
    usageCount: 0,
    isActive: true,
    startsAt: null,
    expiresAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  it('computes decimal-safe percentage discount', () => {
    const coupon = makeCoupon({ type: CouponType.PERCENTAGE, value: new Prisma.Decimal(10) });
    const discount = service.computeDiscount(coupon, new Prisma.Decimal('5000.00'));
    expect(discount.toNumber()).toBe(500);
  });

  it('caps percentage discount at maxDiscount', () => {
    const coupon = makeCoupon({
      type: CouponType.PERCENTAGE,
      value: new Prisma.Decimal(20),
      maxDiscount: new Prisma.Decimal(1500),
    });
    const discount = service.computeDiscount(coupon, new Prisma.Decimal('10000.00'));
    expect(discount.toNumber()).toBe(1500);
  });

  it('never allows fixed discount to exceed eligible subtotal', () => {
    const coupon = makeCoupon({
      type: CouponType.FIXED_AMOUNT,
      value: new Prisma.Decimal(3000),
    });
    const discount = service.computeDiscount(coupon, new Prisma.Decimal('2200.00'));
    expect(discount.toNumber()).toBe(2200);
  });

  it('rejects expired coupon', () => {
    const coupon = makeCoupon({ expiresAt: new Date(Date.now() - 10000) });
    expect(() =>
      service.computeDiscount(coupon, new Prisma.Decimal('5000.00')),
    ).toThrow(BadRequestException);
  });

  it('rejects coupon below minimum order value', () => {
    const coupon = makeCoupon({ minOrderValue: new Prisma.Decimal(5000) });
    expect(() =>
      service.computeDiscount(coupon, new Prisma.Decimal('4999.99')),
    ).toThrow(BadRequestException);
  });

  it('rejects coupon at max usage limit', () => {
    const coupon = makeCoupon({ maxUsage: 5, usageCount: 5 });
    expect(() =>
      service.computeDiscount(coupon, new Prisma.Decimal('6000.00')),
    ).toThrow(BadRequestException);
  });
});
