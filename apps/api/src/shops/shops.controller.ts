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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ShopsService } from './shops.service';
import {
  RegisterShopDto,
  UpdateShopDto,
  ReviewShopDto,
  SuspendShopDto,
  SetCommissionOverrideDto,
  ShopQueryDto,
} from './dto/shop.dto';
import { AuthGuard, Roles, Public } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('shops')
@Controller('api/v1/shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  // ─── Seller Endpoints ────────────────────────────────────────────────────────

  @Post('register')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new shop (submits application for review)' })
  @ApiResponse({ status: 201, description: 'Shop registered successfully' })
  @ApiResponse({ status: 409, description: 'User already has a registered shop' })
  async registerShop(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: RegisterShopDto,
  ) {
    return this.shopsService.registerShop(req.user.id, dto);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated seller shop profile' })
  async getMyShop(@Req() req: Request & { user: { id: string } }) {
    return this.shopsService.getMyShop(req.user.id);
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current seller shop profile' })
  async updateMyShop(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: UpdateShopDto,
  ) {
    return this.shopsService.updateMyShop(req.user.id, dto);
  }

  @Get('me/dashboard')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get real seller dashboard metrics and recent orders' })
  async getSellerDashboard(@Req() req: Request & { user: { id: string } }) {
    return this.shopsService.getSellerDashboard(req.user.id);
  }

  // ─── Public Endpoints ────────────────────────────────────────────────────────

  @Get()
  @Public()
  @ApiOperation({ summary: 'List approved shops with filtering and pagination' })
  async getPublicShops(@Query() query: ShopQueryDto) {
    return this.shopsService.getPublicShops(query);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get public shop details by slug' })
  async getPublicShopBySlug(@Param('slug') slug: string) {
    return this.shopsService.getPublicShopBySlug(slug);
  }

  // ─── Administrator Endpoints ─────────────────────────────────────────────────

  @Get('admin/all')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all shops for administrator with status filter' })
  async getAllShopsForAdmin(@Query() query: ShopQueryDto) {
    return this.shopsService.getAllShopsForAdmin(query);
  }

  @Patch('admin/:id/review')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve or reject a pending shop application' })
  async reviewShop(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: ReviewShopDto,
  ) {
    return this.shopsService.reviewShop(id, req.user.id, dto);
  }

  @Patch('admin/:id/suspend')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Suspend an approved shop' })
  async suspendShop(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: SuspendShopDto,
  ) {
    return this.shopsService.suspendShop(id, req.user.id, dto);
  }

  @Patch('admin/:id/unsuspend')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lift suspension from a suspended shop' })
  async unsuspendShop(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.shopsService.unsuspendShop(id, req.user.id);
  }

  @Patch('admin/:id/commission')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set custom commission rate override for a shop' })
  async setCommissionOverride(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: SetCommissionOverrideDto,
  ) {
    return this.shopsService.setCommissionOverride(id, req.user.id, dto.rate);
  }
}
