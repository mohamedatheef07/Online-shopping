import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CouponsService } from './coupons.service';
import {
  CreateCouponDto,
  UpdateCouponDto,
  ValidateCouponDto,
} from './dto/coupon.dto';
import { AuthGuard, Roles } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('coupons')
@Controller('api/v1/coupons')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Post('validate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate a coupon code against the current customer cart' })
  async validateCoupon(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: ValidateCouponDto,
  ) {
    return this.couponsService.validateCouponForCart(req.user.id, dto.code);
  }

  @Post('admin')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a promotional coupon (Admin only)' })
  async createCoupon(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CreateCouponDto,
  ) {
    return this.couponsService.createCoupon(req.user.id, dto);
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all coupons (Admin only)' })
  async listCoupons() {
    return this.couponsService.listCouponsForAdmin();
  }

  @Patch('admin/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a coupon (Admin only)' })
  async updateCoupon(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: UpdateCouponDto,
  ) {
    return this.couponsService.updateCoupon(id, req.user.id, dto);
  }

  @Delete('admin/:id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Deactivate a coupon (Admin only)' })
  async deactivateCoupon(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.couponsService.deactivateCoupon(id, req.user.id);
  }
}
