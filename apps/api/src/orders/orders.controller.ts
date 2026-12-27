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
import { OrdersService } from './orders.service';
import {
  CheckoutDto,
  UpdateOrderStatusDto,
  UpdateDeliveryDto,
  OrderQueryDto,
  CancelOrderDto,
} from './dto/order.dto';
import { AuthGuard, Roles } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('orders')
@Controller('api/v1/orders')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // ─── Customer Endpoints ──────────────────────────────────────────────────────

  @Post('checkout')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Checkout multi-seller cart to create parent and seller orders' })
  @ApiResponse({ status: 201, description: 'Order created successfully' })
  async checkout(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CheckoutDto,
  ) {
    return this.ordersService.checkout(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get current customer order history' })
  async getCustomerOrders(
    @Req() req: Request & { user: { id: string } },
    @Query() query: OrderQueryDto,
  ) {
    return this.ordersService.getCustomerOrders(req.user.id, query);
  }

  @Get('detail/:id')
  @ApiOperation({ summary: 'Get customer order detail by ID' })
  async getCustomerOrderById(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.ordersService.getCustomerOrderById(req.user.id, id);
  }

  @Post('detail/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel or request cancellation of a customer order' })
  async cancelCustomerOrder(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.cancelCustomerOrder(req.user.id, id, dto);
  }

  @Post('seller/:sellerOrderId/return')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request return for a delivered seller suborder' })
  async requestReturn(
    @Req() req: Request & { user: { id: string } },
    @Param('sellerOrderId') sellerOrderId: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.requestSellerOrderReturn(
      req.user.id,
      sellerOrderId,
      dto,
    );
  }

  // ─── Seller Endpoints ────────────────────────────────────────────────────────

  @Get('seller/all')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiOperation({ summary: 'List all seller suborders for current seller shop' })
  async getSellerOrders(
    @Req() req: Request & { user: { id: string } },
    @Query() query: OrderQueryDto,
  ) {
    return this.ordersService.getSellerOrders(req.user.id, query);
  }

  @Get('seller/:sellerOrderId')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get seller suborder details' })
  async getSellerOrderById(
    @Req() req: Request & { user: { id: string } },
    @Param('sellerOrderId') sellerOrderId: string,
  ) {
    return this.ordersService.getSellerOrderById(req.user.id, sellerOrderId);
  }

  @Patch('seller/:sellerOrderId/status')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Advance seller order lifecycle status' })
  async updateSellerOrderStatus(
    @Req() req: Request & { user: { id: string } },
    @Param('sellerOrderId') sellerOrderId: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateSellerOrderStatus(
      req.user.id,
      sellerOrderId,
      dto,
    );
  }

  @Patch('seller/:sellerOrderId/delivery')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Update delivery tracking details for seller order' })
  async updateDelivery(
    @Req() req: Request & { user: { id: string } },
    @Param('sellerOrderId') sellerOrderId: string,
    @Body() dto: UpdateDeliveryDto,
  ) {
    return this.ordersService.updateDelivery(req.user.id, sellerOrderId, dto);
  }

  // ─── Administrator Endpoints ─────────────────────────────────────────────────

  @Get('admin/all')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all orders across all shops for administrator' })
  async getAllOrdersForAdmin(@Query() query: OrderQueryDto) {
    return this.ordersService.getAllOrdersForAdmin(query);
  }
}
