import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import {
  CreateReviewDto,
  ModerateReviewDto,
  ReviewQueryDto,
} from './dto/review.dto';
import { AuthGuard, Roles, Public } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('reviews')
@Controller('api/v1/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit a verified-purchase product or shop review' })
  async createReview(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.createReview(req.user.id, dto);
  }

  @Get('product/:productId')
  @Public()
  @ApiOperation({ summary: 'Get approved reviews for a product' })
  async getProductReviews(
    @Param('productId') productId: string,
    @Query() query: ReviewQueryDto,
  ) {
    return this.reviewsService.getProductReviews(productId, query);
  }

  @Get('shop/:shopId')
  @Public()
  @ApiOperation({ summary: 'Get approved reviews for a shop' })
  async getShopReviews(
    @Param('shopId') shopId: string,
    @Query() query: ReviewQueryDto,
  ) {
    return this.reviewsService.getShopReviews(shopId, query);
  }

  @Post(':id/report')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Report an abusive or fraudulent review' })
  async reportReview(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.reviewsService.reportReview(id, req.user.id);
  }

  @Get('admin')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List reviews for admin moderation' })
  async getAdminReviews(@Query() query: ReviewQueryDto) {
    return this.reviewsService.getAdminReviews(query);
  }

  @Patch('admin/:id/moderate')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or hide a reported review (Admin only)' })
  async moderateReview(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: ModerateReviewDto,
  ) {
    return this.reviewsService.moderateReview(id, req.user.id, dto);
  }
}
