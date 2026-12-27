import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateReviewDto,
  ModerateReviewDto,
  ReviewQueryDto,
} from './dto/review.dto';
import { OrderStatus, Prisma } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async createReview(userId: string, dto: CreateReviewDto) {
    if (!dto.productId && !dto.shopId) {
      throw new BadRequestException('Either productId or shopId must be provided');
    }

    const profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      throw new ForbiddenException('Customer profile is required to submit a review');
    }

    let resolvedShopId = dto.shopId;

    if (dto.productId) {
      const product = await this.prisma.product.findUnique({
        where: { id: dto.productId },
        select: { id: true, shopId: true },
      });
      if (!product) throw new NotFoundException('Product not found');
      resolvedShopId = product.shopId;

      // Prevent duplicate product review per customer
      const existingProductReview = await this.prisma.review.findFirst({
        where: { customerProfileId: profile.id, productId: dto.productId },
      });
      if (existingProductReview) {
        throw new ConflictException('You have already reviewed this product');
      }

      // Verify eligible delivered purchase of this product
      const deliveredOrderItem = await this.prisma.orderItem.findFirst({
        where: {
          productId: dto.productId,
          sellerOrder: {
            status: OrderStatus.DELIVERED,
            order: { customerProfileId: profile.id },
          },
        },
      });
      if (!deliveredOrderItem) {
        throw new ForbiddenException(
          'Only customers with a delivered purchase of this product may submit a review',
        );
      }
    } else if (dto.shopId) {
      const shop = await this.prisma.shop.findUnique({ where: { id: dto.shopId } });
      if (!shop) throw new NotFoundException('Shop not found');

      const existingShopReview = await this.prisma.review.findFirst({
        where: {
          customerProfileId: profile.id,
          shopId: dto.shopId,
          productId: null,
        },
      });
      if (existingShopReview) {
        throw new ConflictException('You have already reviewed this shop');
      }

      const deliveredSellerOrder = await this.prisma.sellerOrder.findFirst({
        where: {
          shopId: dto.shopId,
          status: OrderStatus.DELIVERED,
          order: { customerProfileId: profile.id },
        },
      });
      if (!deliveredSellerOrder) {
        throw new ForbiddenException(
          'Only customers with a delivered order from this shop may submit a review',
        );
      }
    }

    return this.prisma.review.create({
      data: {
        customerProfileId: profile.id,
        productId: dto.productId ?? null,
        shopId: resolvedShopId ?? null,
        rating: dto.rating,
        title: dto.title,
        body: dto.body,
        isVerifiedPurchase: true,
        isApproved: true,
      },
      include: {
        customerProfile: { select: { firstName: true, lastName: true } },
      },
    });
  }

  async getProductReviews(productId: string, query: ReviewQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      productId,
      isApproved: true,
    };

    const [reviews, total, aggregate] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customerProfile: { select: { firstName: true, lastName: true } },
        },
      }),
      this.prisma.review.count({ where }),
      this.prisma.review.aggregate({
        where,
        _avg: { rating: true },
      }),
    ]);

    return {
      reviews,
      summary: {
        averageRating: aggregate._avg.rating
          ? Number(aggregate._avg.rating.toFixed(2))
          : 0,
        totalReviews: total,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getShopReviews(shopId: string, query: ReviewQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      shopId,
      isApproved: true,
    };

    const [reviews, total, aggregate] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customerProfile: { select: { firstName: true, lastName: true } },
          product: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.prisma.review.count({ where }),
      this.prisma.review.aggregate({
        where,
        _avg: { rating: true },
      }),
    ]);

    return {
      reviews,
      summary: {
        averageRating: aggregate._avg.rating
          ? Number(aggregate._avg.rating.toFixed(2))
          : 0,
        totalReviews: total,
      },
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async reportReview(reviewId: string, reporterUserId: string) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: { isReported: true },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: reporterUserId,
        action: 'REVIEW_REPORTED',
        entityType: 'REVIEW',
        entityId: reviewId,
      },
    });

    return updated;
  }

  async getAdminReviews(query: ReviewQueryDto) {
    const page = Math.max(1, Number(query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
    const skip = (page - 1) * limit;

    const where: Prisma.ReviewWhereInput = {
      ...(query.isReported !== undefined
        ? { isReported: query.isReported === 'true' }
        : {}),
      ...(query.isApproved !== undefined
        ? { isApproved: query.isApproved === 'true' }
        : {}),
    };

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ isReported: 'desc' }, { createdAt: 'desc' }],
        include: {
          customerProfile: { select: { firstName: true, lastName: true } },
          product: { select: { id: true, name: true, slug: true } },
          shop: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.prisma.review.count({ where }),
    ]);

    return {
      reviews,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async moderateReview(
    reviewId: string,
    adminUserId: string,
    dto: ModerateReviewDto,
  ) {
    const review = await this.prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw new NotFoundException('Review not found');

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: {
        isApproved: dto.isApproved,
        isReported: false,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: dto.isApproved ? 'REVIEW_APPROVED' : 'REVIEW_REMOVED',
        entityType: 'REVIEW',
        entityId: reviewId,
        metadata: { reason: dto.reason },
      },
    });

    return updated;
  }
}
