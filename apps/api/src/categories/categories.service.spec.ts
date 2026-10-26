import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let prisma: PrismaService;

  const mockPrismaService = {
    shopCategory: {
      findMany: jest.fn().mockResolvedValue([
        { id: 'cat_1', name: 'Dresses and Clothing', slug: 'dresses-and-clothing', isActive: true },
      ]),
      findUnique: jest.fn().mockResolvedValue({
        id: 'cat_1',
        name: 'Dresses and Clothing',
        slug: 'dresses-and-clothing',
        isActive: true,
      }),
      create: jest.fn(),
      update: jest.fn(),
    },
    productCategory: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return active shop categories', async () => {
    const categories = await service.getShopCategories();
    expect(categories).toHaveLength(1);
    expect(categories[0].name).toBe('Dresses and Clothing');
    expect(mockPrismaService.shopCategory.findMany).toHaveBeenCalled();
  });
});
