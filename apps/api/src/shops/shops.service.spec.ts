import { Test, TestingModule } from '@nestjs/testing';
import { ShopsService } from './shops.service';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictException, BadRequestException } from '@nestjs/common';

describe('ShopsService', () => {
  let service: ShopsService;
  let prisma: PrismaService;

  const mockPrismaService = {
    shop: {
      findUnique: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn(),
      update: jest.fn(),
    },
    shopCategory: {
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShopsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ShopsService>(ShopsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should prevent registration if user already has a shop', async () => {
    mockPrismaService.shop.findUnique.mockResolvedValueOnce({ id: 'existing_shop' });

    await expect(
      service.registerShop('user_123', {
        name: 'My Shop',
        description: 'Quality goods',
        primaryCategoryId: 'cat_1',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should prevent registration if category is invalid', async () => {
    mockPrismaService.shop.findUnique.mockResolvedValueOnce(null);
    mockPrismaService.shopCategory.findUnique.mockResolvedValueOnce(null);

    await expect(
      service.registerShop('user_123', {
        name: 'My Shop',
        description: 'Quality goods',
        primaryCategoryId: 'non_existent_cat',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
