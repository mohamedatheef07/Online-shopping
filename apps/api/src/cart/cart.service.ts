import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/cart.dto';
import { ProductStatus, ShopStatus, Prisma } from '@prisma/client';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  private async getOrCreateCart(userId: string) {
    let profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
      include: { cart: true },
    });

    if (!profile) {
      profile = await this.prisma.customerProfile.create({
        data: {
          userId,
          firstName: 'Customer',
          lastName: '',
          cart: { create: {} },
        },
        include: { cart: true },
      });
    } else if (!profile.cart) {
      const cart = await this.prisma.cart.create({
        data: { customerProfileId: profile.id },
      });
      profile.cart = cart;
    }

    return profile.cart!;
  }

  async getCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);

    const items = await this.prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        product: {
          include: {
            images: { where: { isMain: true }, take: 1 },
            shop: {
              select: { id: true, name: true, slug: true, status: true },
            },
          },
        },
        productVariant: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Group items by shop
    const shopGroupsMap = new Map<string, {
      shop: { id: string; name: string; slug: string; status: ShopStatus };
      items: any[];
      subtotal: Prisma.Decimal;
      estimatedDelivery: Prisma.Decimal;
    }>();

    let grandSubtotal = new Prisma.Decimal(0);

    for (const item of items) {
      const shop = item.product.shop;
      const unitPrice =
        item.productVariant?.price ??
        item.product.salePrice ??
        item.product.basePrice;
      const lineTotal = unitPrice.mul(item.quantity);

      grandSubtotal = grandSubtotal.plus(lineTotal);

      if (!shopGroupsMap.has(shop.id)) {
        shopGroupsMap.set(shop.id, {
          shop,
          items: [],
          subtotal: new Prisma.Decimal(0),
          estimatedDelivery: new Prisma.Decimal(350), // Standard Sri Lanka per-shop delivery estimate
        });
      }

      const group = shopGroupsMap.get(shop.id)!;
      group.subtotal = group.subtotal.plus(lineTotal);
      group.items.push({
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        productSlug: item.product.slug,
        image: item.product.images[0]?.url ?? null,
        variantId: item.productVariantId,
        variantLabel: item.productVariant
          ? [item.productVariant.size, item.productVariant.color].filter(Boolean).join(' / ')
          : null,
        unitPrice: Number(unitPrice),
        quantity: item.quantity,
        lineTotal: Number(lineTotal),
        availableStock: item.productVariant?.stock ?? 10,
        isAvailable:
          item.product.status === ProductStatus.ACTIVE &&
          shop.status === ShopStatus.APPROVED &&
          (item.productVariant ? item.productVariant.stock >= item.quantity : true),
      });
    }

    const shopGroups = Array.from(shopGroupsMap.values()).map((g) => ({
      ...g,
      subtotal: Number(g.subtotal),
      estimatedDelivery: Number(g.estimatedDelivery),
    }));

    const totalDelivery = shopGroups.reduce(
      (sum, g) => sum + g.estimatedDelivery,
      0,
    );
    const estimatedTotal = Number(grandSubtotal) + totalDelivery;

    return {
      cartId: cart.id,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      shopGroups,
      summary: {
        subtotal: Number(grandSubtotal),
        deliveryTotal: totalDelivery,
        estimatedTotal,
        currency: 'LKR',
      },
    };
  }

  async addToCart(userId: string, dto: AddToCartDto) {
    const cart = await this.getOrCreateCart(userId);

    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
      include: { shop: true },
    });

    if (!product || product.status !== ProductStatus.ACTIVE) {
      throw new BadRequestException('Product is not available for purchase');
    }
    if (product.shop.status !== ShopStatus.APPROVED) {
      throw new BadRequestException('Shop is currently not accepting orders');
    }

    if (dto.productVariantId) {
      const variant = await this.prisma.productVariant.findFirst({
        where: { id: dto.productVariantId, productId: dto.productId },
      });
      if (!variant || !variant.isActive) {
        throw new BadRequestException('Selected product variant is invalid or inactive');
      }
      if (variant.stock < dto.quantity) {
        throw new BadRequestException(`Insufficient stock. Only ${variant.stock} available.`);
      }
    }

    // Check if item already exists in cart
    const existingItem = await this.prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: dto.productId,
        productVariantId: dto.productVariantId ?? null,
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + dto.quantity;
      if (dto.productVariantId) {
        const variant = await this.prisma.productVariant.findUnique({
          where: { id: dto.productVariantId },
        });
        if (variant && variant.stock < newQuantity) {
          throw new BadRequestException(`Cannot add more. Stock limit of ${variant.stock} reached.`);
        }
      }

      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: dto.productId,
          productVariantId: dto.productVariantId ?? null,
          quantity: dto.quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateCartItem(userId: string, cartItemId: string, dto: UpdateCartItemDto) {
    const cart = await this.getOrCreateCart(userId);

    const item = await this.prisma.cartItem.findFirst({
      where: { id: cartItemId, cartId: cart.id },
      include: { productVariant: true },
    });
    if (!item) throw new NotFoundException('Cart item not found');

    if (dto.quantity <= 0) {
      await this.prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
      if (item.productVariant && item.productVariant.stock < dto.quantity) {
        throw new BadRequestException(
          `Requested quantity exceeds available stock (${item.productVariant.stock})`,
        );
      }
      await this.prisma.cartItem.update({
        where: { id: cartItemId },
        data: { quantity: dto.quantity },
      });
    }

    return this.getCart(userId);
  }

  async removeCartItem(userId: string, cartItemId: string) {
    const cart = await this.getOrCreateCart(userId);

    const item = await this.prisma.cartItem.findFirst({
      where: { id: cartItemId, cartId: cart.id },
    });
    if (!item) throw new NotFoundException('Cart item not found');

    await this.prisma.cartItem.delete({ where: { id: cartItemId } });
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getOrCreateCart(userId);
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return { message: 'Cart cleared successfully' };
  }
}
