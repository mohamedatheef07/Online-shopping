import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CheckoutDto,
  UpdateOrderStatusDto,
  UpdateDeliveryDto,
  OrderQueryDto,
  CancelOrderDto,
} from './dto/order.dto';
import { CouponsService } from '../coupons/coupons.service';
import {
  OrderAlertsService,
  ShopOrderAlertPayload,
} from '../notifications/order-alerts.service';
import {
  OrderStatus,
  PaymentStatus,
  ShopStatus,
  ProductStatus,
  DeliveryStatus,
  Prisma,
} from '@prisma/client';

const VALID_SELLER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING_PAYMENT]: [OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSING]: [OrderStatus.PACKED, OrderStatus.CANCELLED],
  [OrderStatus.PACKED]: [OrderStatus.DISPATCHED],
  [OrderStatus.DISPATCHED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [OrderStatus.RETURN_REQUESTED],
  [OrderStatus.CANCELLATION_REQUESTED]: [OrderStatus.CANCELLED, OrderStatus.PROCESSING],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.RETURN_REQUESTED]: [OrderStatus.RETURNED],
  [OrderStatus.RETURNED]: [OrderStatus.REFUND_PENDING],
  [OrderStatus.REFUND_PENDING]: [OrderStatus.REFUNDED],
  [OrderStatus.PARTIALLY_REFUNDED]: [OrderStatus.REFUNDED],
  [OrderStatus.REFUNDED]: [],
};

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly couponsService: CouponsService,
    private readonly orderAlertsService: OrderAlertsService,
  ) {}

  // ─── Multi-Seller Checkout ───────────────────────────────────────────────────

  async checkout(userId: string, dto: CheckoutDto) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
      include: {
        cart: {
          include: {
            items: {
              include: {
                product: {
                  include: {
                    shop: true,
                    images: { where: { isMain: true }, take: 1 },
                  },
                },
                productVariant: true,
              },
            },
          },
        },
      },
    });

    if (!profile) throw new NotFoundException('Customer profile not found');
    if (!profile.cart || profile.cart.items.length === 0) {
      throw new BadRequestException('Your shopping cart is empty');
    }

    // Verify address belongs to customer
    const address = await this.prisma.address.findFirst({
      where: { id: dto.addressId, customerProfileId: profile.id },
    });
    if (!address) {
      throw new BadRequestException('Invalid shipping address selected');
    }

    // Validate products and stock
    for (const item of profile.cart.items) {
      if (item.product.status !== ProductStatus.ACTIVE) {
        throw new BadRequestException(`Product "${item.product.name}" is no longer available.`);
      }
      if (item.product.shop.status !== ShopStatus.APPROVED) {
        throw new BadRequestException(`Shop "${item.product.shop.name}" is not accepting orders.`);
      }
      if (item.productVariant && item.productVariant.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${item.product.name}". Only ${item.productVariant.stock} available.`,
        );
      }
    }

    // Get default platform commission rate
    const defaultCommSetting = await this.prisma.platformSetting.findUnique({
      where: { key: 'DEFAULT_COMMISSION_RATE' },
    });
    const defaultRate = defaultCommSetting
      ? new Prisma.Decimal(defaultCommSetting.value)
      : new Prisma.Decimal(10.0);

    // Group items by shop
    const shopItemsMap = new Map<string, typeof profile.cart.items>();
    for (const item of profile.cart.items) {
      const shopId = item.product.shopId;
      if (!shopItemsMap.has(shopId)) {
        shopItemsMap.set(shopId, []);
      }
      shopItemsMap.get(shopId)!.push(item);
    }

    const isCod = dto.paymentMethod === 'CASH_ON_DELIVERY';
    const initialStatus = isCod ? OrderStatus.CONFIRMED : OrderStatus.PENDING_PAYMENT;
    const initialPaymentStatus = isCod ? PaymentStatus.PENDING : PaymentStatus.PENDING;

    const cartItems = profile.cart!.items;

    // Execute multi-seller order creation in single transaction
    const checkoutResult = await this.prisma.$transaction(async (tx) => {
      let overallSubtotal = new Prisma.Decimal(0);
      let overallDelivery = new Prisma.Decimal(0);

      // Atomically decrement stock with oversell protection (stock >= quantity)
      for (const item of cartItems) {
        if (item.productVariantId) {
          const updated = await tx.productVariant.updateMany({
            where: {
              id: item.productVariantId,
              isActive: true,
              stock: { gte: item.quantity },
            },
            data: { stock: { decrement: item.quantity } },
          });
          if (updated.count === 0) {
            throw new BadRequestException(
              `Insufficient stock for "${item.product.name}". Please review your cart.`,
            );
          }
        }
      }

      // First calculate totals
      for (const [, items] of shopItemsMap.entries()) {
        const deliveryFee = new Prisma.Decimal(350); // Flat standard per-shop delivery fee
        overallDelivery = overallDelivery.plus(deliveryFee);

        for (const item of items) {
          const unitPrice =
            item.productVariant?.price ??
            item.product.salePrice ??
            item.product.basePrice;
          const lineTotal = unitPrice.mul(item.quantity);
          overallSubtotal = overallSubtotal.plus(lineTotal);
        }
      }

      // Validate and apply optional coupon atomically
      let discountTotal = new Prisma.Decimal(0);
      let appliedCouponId: string | null = null;

      if (dto.couponCode?.trim()) {
        const normalizedCode = dto.couponCode.trim().toUpperCase();
        const coupon = await tx.coupon.findUnique({ where: { code: normalizedCode } });
        if (!coupon) {
          throw new BadRequestException('Invalid coupon code');
        }

        let eligibleSubtotal = new Prisma.Decimal(0);
        for (const item of cartItems) {
          if (coupon.shopId && item.product.shopId !== coupon.shopId) {
            continue;
          }
          const unitPrice =
            item.productVariant?.price ??
            item.product.salePrice ??
            item.product.basePrice;
          eligibleSubtotal = eligibleSubtotal.plus(unitPrice.mul(item.quantity));
        }

        discountTotal = this.couponsService.computeDiscount(coupon, eligibleSubtotal);

        if (coupon.maxUsage !== null) {
          const redeemed = await tx.coupon.updateMany({
            where: { id: coupon.id, usageCount: { lt: coupon.maxUsage } },
            data: { usageCount: { increment: 1 } },
          });
          if (redeemed.count === 0) {
            throw new BadRequestException('This coupon code has reached its usage limit');
          }
        } else {
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usageCount: { increment: 1 } },
          });
        }

        appliedCouponId = coupon.id;
      }

      const grandTotal = Prisma.Decimal.max(
        new Prisma.Decimal(0),
        overallSubtotal.plus(overallDelivery).minus(discountTotal),
      );

      // Create parent Order
      const parentOrder = await tx.order.create({
        data: {
          customerProfileId: profile.id,
          addressId: address.id,
          status: initialStatus,
          paymentStatus: initialPaymentStatus,
          currency: 'LKR',
          subtotal: overallSubtotal,
          discountTotal,
          deliveryTotal: overallDelivery,
          grandTotal,
          couponId: appliedCouponId,
          notes: dto.notes,
        },
      });

      if (appliedCouponId && discountTotal.gt(0)) {
        await tx.couponRedemption.create({
          data: {
            couponId: appliedCouponId,
            orderId: parentOrder.id,
            discount: discountTotal,
          },
        });
      }

      // Log inventory movements
      for (const item of cartItems) {
        if (item.productVariantId) {
          await tx.inventoryMovement.create({
            data: {
              productVariantId: item.productVariantId,
              delta: -item.quantity,
              reason: 'ORDER_CHECKOUT',
              referenceId: parentOrder.id,
              createdBy: userId,
            },
          });
        }
      }

      // Record OrderStatusHistory
      await tx.orderStatusHistory.create({
        data: {
          orderId: parentOrder.id,
          fromStatus: null,
          toStatus: initialStatus,
          changedBy: userId,
          reason: isCod ? 'Order placed via Cash on Delivery' : 'Order placed, awaiting payment',
        },
      });

      const shopAlerts: ShopOrderAlertPayload[] = [];

      // Create Seller Suborders
      for (const [shopId, items] of shopItemsMap.entries()) {
        const shop = items[0].product.shop;
        const commRate = shop.commissionRateOverride ?? defaultRate;
        const deliveryFee = new Prisma.Decimal(350);

        let sellerSubtotal = new Prisma.Decimal(0);
        let sellerTotalCommission = new Prisma.Decimal(0);

        for (const item of items) {
          const unitPrice =
            item.productVariant?.price ??
            item.product.salePrice ??
            item.product.basePrice;
          sellerSubtotal = sellerSubtotal.plus(unitPrice.mul(item.quantity));
        }

        const sellerTotal = sellerSubtotal.plus(deliveryFee);

        const sellerOrder = await tx.sellerOrder.create({
          data: {
            orderId: parentOrder.id,
            shopId,
            status: initialStatus,
            subtotal: sellerSubtotal,
            deliveryFee,
            total: sellerTotal,
          },
        });

        // Create OrderItems
        for (const item of items) {
          const unitPrice =
            item.productVariant?.price ??
            item.product.salePrice ??
            item.product.basePrice;
          const lineTotal = unitPrice.mul(item.quantity);
          const commissionAmount = lineTotal.mul(commRate).div(100);
          const sellerAmount = lineTotal.minus(commissionAmount);
          sellerTotalCommission = sellerTotalCommission.plus(commissionAmount);

          const variantLabel = item.productVariant
            ? [item.productVariant.size, item.productVariant.color].filter(Boolean).join(' / ')
            : null;

          await tx.orderItem.create({
            data: {
              sellerOrderId: sellerOrder.id,
              productId: item.productId,
              productVariantId: item.productVariantId,
              productName: item.product.name,
              variantLabel,
              unitPrice,
              quantity: item.quantity,
              lineTotal,
              commissionRate: commRate,
              commissionAmount,
              sellerAmount,
            },
          });
        }

        // Create Commission record
        await tx.commission.create({
          data: {
            sellerOrderId: sellerOrder.id,
            shopId,
            amount: sellerTotalCommission,
            rate: commRate,
            status: 'PENDING',
          },
        });

        // Create Delivery record
        await tx.delivery.create({
          data: {
            sellerOrderId: sellerOrder.id,
            fee: deliveryFee,
            status: DeliveryStatus.PENDING,
          },
        });

        // Notify seller
        await tx.notification.create({
          data: {
            userId: shop.userId,
            title: `New Order Received #${sellerOrder.id.slice(-6).toUpperCase()}`,
            body: `You have received a new order for ${items.length} item(s) from shop "${shop.name}". Total: LKR ${sellerTotal}`,
          },
        });

        shopAlerts.push({
          sellerOrderId: sellerOrder.id,
          shopId,
          shopName: shop.name,
          shopUserId: shop.userId,
          shopPhone: shop.phone,
          itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
          sellerTotalLKR: sellerTotal.toFixed(2),
        });
      }

      // Clear customer's cart
      await tx.cartItem.deleteMany({
        where: { cartId: profile.cart!.id },
      });

      // Notify customer
      await tx.notification.create({
        data: {
          userId,
          title: `Order Placed Successfully #${parentOrder.id.slice(-6).toUpperCase()}`,
          body: `Thank you for your order! Grand total: LKR ${grandTotal}. Your items will be dispatched by their respective shops.`,
        },
      });

      return { parentOrder, shopAlerts };
    });

    // Dispatch external WhatsApp & SMS alerts to Admin and participating Shop Owners
    try {
      await this.orderAlertsService.dispatchNewOrderAlerts({
        orderId: checkoutResult.parentOrder.id,
        grandTotalLKR: checkoutResult.parentOrder.grandTotal.toFixed(2),
        paymentMethod: dto.paymentMethod ?? 'CASH_ON_DELIVERY',
        customerName: `${profile.firstName} ${profile.lastName}`.trim() || 'Customer',
        deliveryDistrict: address.district,
        deliveryCity: address.city,
        shopOrders: checkoutResult.shopAlerts,
      });
    } catch (err) {
      this.logger.warn(
        `Failed to dispatch external order alerts for order ${checkoutResult.parentOrder.id}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    return this.getCustomerOrderById(userId, checkoutResult.parentOrder.id);
  }

  // ─── Customer Orders ─────────────────────────────────────────────────────────

  async getCustomerOrders(userId: string, query: OrderQueryDto) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Customer profile not found');

    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      customerProfileId: profile.id,
      ...(query.status ? { status: query.status } : {}),
      ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
    };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sellerOrders: {
            include: {
              shop: { select: { id: true, name: true, slug: true } },
              items: true,
              delivery: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getCustomerOrderById(userId: string, orderId: string) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Customer profile not found');

    const order = await this.prisma.order.findFirst({
      where: { id: orderId, customerProfileId: profile.id },
      include: {
        address: true,
        sellerOrders: {
          include: {
            shop: { select: { id: true, name: true, slug: true, phone: true } },
            items: true,
            delivery: true,
            statusHistory: { orderBy: { createdAt: 'asc' } },
          },
        },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  // ─── Seller Orders ───────────────────────────────────────────────────────────

  async getSellerOrders(userId: string, query: OrderQueryDto) {
    const shop = await this.prisma.shop.findUnique({ where: { userId } });
    if (!shop) throw new ForbiddenException('Shop not found for seller');

    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.SellerOrderWhereInput = {
      shopId: shop.id,
      ...(query.status ? { status: query.status } : {}),
    };

    const [sellerOrders, total] = await Promise.all([
      this.prisma.sellerOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          delivery: true,
          order: {
            include: {
              address: true,
              customerProfile: {
                select: { firstName: true, lastName: true, phone: true },
              },
            },
          },
        },
      }),
      this.prisma.sellerOrder.count({ where }),
    ]);

    return {
      sellerOrders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getSellerOrderById(userId: string, sellerOrderId: string) {
    const shop = await this.prisma.shop.findUnique({ where: { userId } });
    if (!shop) throw new ForbiddenException('Shop not found for seller');

    const sellerOrder = await this.prisma.sellerOrder.findFirst({
      where: { id: sellerOrderId, shopId: shop.id },
      include: {
        items: true,
        delivery: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        order: {
          include: {
            address: true,
            customerProfile: {
              select: { firstName: true, lastName: true, phone: true },
            },
          },
        },
      },
    });

    if (!sellerOrder) throw new NotFoundException('Seller order not found');
    return sellerOrder;
  }

  async updateSellerOrderStatus(
    userId: string,
    sellerOrderId: string,
    dto: UpdateOrderStatusDto,
  ) {
    const shop = await this.prisma.shop.findUnique({ where: { userId } });
    if (!shop) throw new ForbiddenException('Shop not found for seller');

    const sellerOrder = await this.prisma.sellerOrder.findFirst({
      where: { id: sellerOrderId, shopId: shop.id },
      include: {
        items: true,
        order: { include: { customerProfile: true } },
      },
    });
    if (!sellerOrder) throw new NotFoundException('Seller order not found');

    const allowed = VALID_SELLER_TRANSITIONS[sellerOrder.status] || [];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid status transition from "${sellerOrder.status}" to "${dto.status}". Allowed: ${allowed.join(', ') || 'None'}`,
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.sellerOrder.update({
        where: { id: sellerOrderId },
        data: { status: dto.status },
      });

      await tx.orderStatusHistory.create({
        data: {
          sellerOrderId,
          fromStatus: sellerOrder.status,
          toStatus: dto.status,
          changedBy: userId,
          reason: dto.reason,
        },
      });

      // If delivered, update delivery record
      if (dto.status === OrderStatus.DELIVERED) {
        await tx.delivery.updateMany({
          where: { sellerOrderId },
          data: { status: DeliveryStatus.DELIVERED, deliveredAt: new Date() },
        });

        // Set commission status to ELIGIBLE
        await tx.commission.updateMany({
          where: { sellerOrderId },
          data: { status: 'ELIGIBLE' },
        });
      } else if (dto.status === OrderStatus.DISPATCHED) {
        await tx.delivery.updateMany({
          where: { sellerOrderId },
          data: { status: DeliveryStatus.DISPATCHED, dispatchedAt: new Date() },
        });
      } else if (
        dto.status === OrderStatus.CANCELLED &&
        sellerOrder.status !== OrderStatus.CANCELLED
      ) {
        // Release reserved stock back into inventory
        for (const item of sellerOrder.items) {
          if (item.productVariantId) {
            await tx.productVariant.update({
              where: { id: item.productVariantId },
              data: { stock: { increment: item.quantity } },
            });
            await tx.inventoryMovement.create({
              data: {
                productVariantId: item.productVariantId,
                delta: item.quantity,
                reason: 'SELLER_ORDER_CANCELLED',
                referenceId: sellerOrderId,
                createdBy: userId,
              },
            });
          }
        }

        // Reverse pending commission
        await tx.commission.updateMany({
          where: { sellerOrderId },
          data: { status: 'REVERSED' },
        });
      }

      // Sync parent order status when all suborders are DELIVERED or CANCELLED
      const allSuborders = await tx.sellerOrder.findMany({
        where: { orderId: sellerOrder.orderId },
      });
      if (allSuborders.every((so) => so.status === OrderStatus.DELIVERED)) {
        await tx.order.update({
          where: { id: sellerOrder.orderId },
          data: { status: OrderStatus.DELIVERED },
        });
      } else if (allSuborders.every((so) => so.status === OrderStatus.CANCELLED)) {
        await tx.order.update({
          where: { id: sellerOrder.orderId },
          data: { status: OrderStatus.CANCELLED },
        });
      }

      // Send notification to customer
      await tx.notification.create({
        data: {
          userId: sellerOrder.order.customerProfile.userId,
          title: `Order Update #${sellerOrderId.slice(-6).toUpperCase()}`,
          body: `Your items from "${shop.name}" are now ${dto.status}. ${dto.reason ?? ''}`,
        },
      });

      return order;
    });

    return updated;
  }

  async updateDelivery(
    userId: string,
    sellerOrderId: string,
    dto: UpdateDeliveryDto,
  ) {
    const shop = await this.prisma.shop.findUnique({ where: { userId } });
    if (!shop) throw new ForbiddenException('Shop not found for seller');

    const sellerOrder = await this.prisma.sellerOrder.findFirst({
      where: { id: sellerOrderId, shopId: shop.id },
    });
    if (!sellerOrder) throw new NotFoundException('Seller order not found');

    const updated = await this.prisma.delivery.upsert({
      where: { sellerOrderId },
      create: {
        sellerOrderId,
        provider: dto.provider,
        trackingNumber: dto.trackingNumber,
        notes: dto.notes,
        status: DeliveryStatus.DISPATCHED,
        dispatchedAt: new Date(),
      },
      update: {
        provider: dto.provider,
        trackingNumber: dto.trackingNumber,
        notes: dto.notes,
      },
    });

    return updated;
  }

  // ─── Customer Cancellation & Return Requests ─────────────────────────────────

  async cancelCustomerOrder(userId: string, orderId: string, dto: CancelOrderDto) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Customer profile not found');

    const order = await this.prisma.order.findFirst({
      where: { id: orderId, customerProfileId: profile.id },
      include: {
        sellerOrders: {
          include: {
            items: true,
            shop: { select: { userId: true, name: true } },
          },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');

    if (order.status === OrderStatus.PENDING_PAYMENT) {
      return this.prisma.$transaction(async (tx) => {
        const cancelledOrder = await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.CANCELLED },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: OrderStatus.CANCELLED,
            changedBy: userId,
            reason: dto.reason ?? 'Cancelled by customer before payment',
          },
        });

        for (const so of order.sellerOrders) {
          if (so.status !== OrderStatus.CANCELLED) {
            await tx.sellerOrder.update({
              where: { id: so.id },
              data: { status: OrderStatus.CANCELLED },
            });
            await tx.orderStatusHistory.create({
              data: {
                sellerOrderId: so.id,
                fromStatus: so.status,
                toStatus: OrderStatus.CANCELLED,
                changedBy: userId,
                reason: dto.reason ?? 'Parent order cancelled by customer',
              },
            });

            for (const item of so.items) {
              if (item.productVariantId) {
                await tx.productVariant.update({
                  where: { id: item.productVariantId },
                  data: { stock: { increment: item.quantity } },
                });
                await tx.inventoryMovement.create({
                  data: {
                    productVariantId: item.productVariantId,
                    delta: item.quantity,
                    reason: 'CUSTOMER_ORDER_CANCELLED',
                    referenceId: order.id,
                    createdBy: userId,
                  },
                });
              }
            }

            await tx.commission.updateMany({
              where: { sellerOrderId: so.id },
              data: { status: 'REVERSED' },
            });

            await tx.notification.create({
              data: {
                userId: so.shop.userId,
                title: `Order Cancelled #${so.id.slice(-6).toUpperCase()}`,
                body: `Customer cancelled order before payment. Stock has been restored.`,
              },
            });
          }
        }

        return cancelledOrder;
      });
    }

    if (
      order.status === OrderStatus.CONFIRMED ||
      order.status === OrderStatus.PROCESSING
    ) {
      return this.prisma.$transaction(async (tx) => {
        const updated = await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.CANCELLATION_REQUESTED },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: OrderStatus.CANCELLATION_REQUESTED,
            changedBy: userId,
            reason: dto.reason ?? 'Cancellation requested by customer',
          },
        });

        for (const so of order.sellerOrders) {
          if (
            so.status === OrderStatus.CONFIRMED ||
            so.status === OrderStatus.PROCESSING
          ) {
            await tx.sellerOrder.update({
              where: { id: so.id },
              data: { status: OrderStatus.CANCELLATION_REQUESTED },
            });
            await tx.notification.create({
              data: {
                userId: so.shop.userId,
                title: `Cancellation Requested #${so.id.slice(-6).toUpperCase()}`,
                body: `Customer requested cancellation. Reason: ${dto.reason ?? 'Not specified'}`,
              },
            });
          }
        }

        return updated;
      });
    }

    throw new BadRequestException(
      `Order cannot be cancelled in its current status "${order.status}"`,
    );
  }

  async requestSellerOrderReturn(
    userId: string,
    sellerOrderId: string,
    dto: CancelOrderDto,
  ) {
    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) throw new NotFoundException('Customer profile not found');

    const sellerOrder = await this.prisma.sellerOrder.findFirst({
      where: {
        id: sellerOrderId,
        order: { customerProfileId: profile.id },
      },
      include: { shop: { select: { userId: true, name: true } } },
    });
    if (!sellerOrder) throw new NotFoundException('Order item group not found');

    if (sellerOrder.status !== OrderStatus.DELIVERED) {
      throw new BadRequestException(
        'Returns can only be requested for delivered suborders',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.sellerOrder.update({
        where: { id: sellerOrderId },
        data: { status: OrderStatus.RETURN_REQUESTED },
      });

      await tx.orderStatusHistory.create({
        data: {
          sellerOrderId,
          fromStatus: sellerOrder.status,
          toStatus: OrderStatus.RETURN_REQUESTED,
          changedBy: userId,
          reason: dto.reason ?? 'Return requested by customer',
        },
      });

      await tx.notification.create({
        data: {
          userId: sellerOrder.shop.userId,
          title: `Return Requested #${sellerOrderId.slice(-6).toUpperCase()}`,
          body: `A customer requested a return for "${sellerOrder.shop.name}". Reason: ${dto.reason ?? 'Not specified'}`,
        },
      });

      return updated;
    });
  }

  // ─── Administrator Orders ────────────────────────────────────────────────────

  async getAllOrdersForAdmin(query: OrderQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.paymentStatus ? { paymentStatus: query.paymentStatus } : {}),
    };

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          address: true,
          customerProfile: {
            select: { firstName: true, lastName: true, phone: true },
          },
          sellerOrders: {
            include: {
              shop: { select: { id: true, name: true, slug: true } },
              items: true,
              commissions: true,
              delivery: true,
            },
          },
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
