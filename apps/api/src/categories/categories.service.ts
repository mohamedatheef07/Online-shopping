import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateShopCategoryDto,
  UpdateShopCategoryDto,
  CreateProductCategoryDto,
  UpdateProductCategoryDto,
} from './dto/category.dto';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Shop Categories ─────────────────────────────────────────────────────────

  async getShopCategories(includeInactive = false) {
    return this.prisma.shopCategory.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: {
          select: { shopAssignments: true },
        },
      },
    });
  }

  async getShopCategoryById(id: string) {
    const category = await this.prisma.shopCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { shopAssignments: true },
        },
      },
    });
    if (!category) throw new NotFoundException('Shop category not found');
    return category;
  }

  async createShopCategory(dto: CreateShopCategoryDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    const existing = await this.prisma.shopCategory.findFirst({
      where: { OR: [{ slug }, { name: dto.name }] },
    });
    if (existing) {
      throw new ConflictException('Shop category name or slug already exists');
    }

    return this.prisma.shopCategory.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async updateShopCategory(id: string, dto: UpdateShopCategoryDto) {
    await this.getShopCategoryById(id);

    return this.prisma.shopCategory.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });
  }

  async deleteShopCategory(id: string) {
    await this.getShopCategoryById(id);
    // Soft-deactivate to avoid breaking existing shop assignments
    return this.prisma.shopCategory.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // ─── Product Categories ─────────────────────────────────────────────────────

  async getProductCategories(includeInactive = false) {
    return this.prisma.productCategory.findMany({
      where: {
        parentId: null,
        ...(includeInactive ? {} : { isActive: true }),
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        children: {
          where: includeInactive ? {} : { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          include: {
            _count: {
              select: { products: true },
            },
          },
        },
        _count: {
          select: { products: true },
        },
      },
    });
  }

  async getProductCategoryById(id: string) {
    const category = await this.prisma.productCategory.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
        _count: {
          select: { products: true },
        },
      },
    });
    if (!category) throw new NotFoundException('Product category not found');
    return category;
  }

  async createProductCategory(dto: CreateProductCategoryDto) {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    const existing = await this.prisma.productCategory.findUnique({
      where: { slug },
    });
    if (existing) {
      throw new ConflictException('Product category slug already exists');
    }

    if (dto.parentId) {
      const parent = await this.prisma.productCategory.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent product category not found');
      }
    }

    return this.prisma.productCategory.create({
      data: {
        name: dto.name,
        slug,
        parentId: dto.parentId,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async updateProductCategory(id: string, dto: UpdateProductCategoryDto) {
    await this.getProductCategoryById(id);

    if (dto.parentId) {
      if (dto.parentId === id) {
        throw new ConflictException('A category cannot be its own parent');
      }
      const parent = await this.prisma.productCategory.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent product category not found');
      }
    }

    return this.prisma.productCategory.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        ...(dto.parentId !== undefined ? { parentId: dto.parentId } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });
  }

  async deleteProductCategory(id: string) {
    await this.getProductCategoryById(id);
    return this.prisma.productCategory.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
