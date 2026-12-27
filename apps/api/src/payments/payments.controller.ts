import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Req,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import {
  InitiatePaymentDto,
  SimulatePaymentDto,
  PaymentWebhookDto,
  RefundPaymentDto,
} from './dto/payment.dto';
import { AuthGuard, Roles, Public } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('payments')
@Controller('api/v1/payments')
@UseGuards(AuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate payment for an order' })
  async initiatePayment(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiatePayment(req.user.id, dto);
  }

  @Post('simulate/:paymentId')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Simulate development payment authorization / decline' })
  async simulatePayment(
    @Req() req: Request & { user: { id: string } },
    @Param('paymentId') paymentId: string,
    @Body() dto: SimulatePaymentDto,
  ) {
    return this.paymentsService.simulatePayment(req.user.id, paymentId, dto);
  }

  @Post('webhook')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify HMAC signature and idempotently process payment webhook' })
  async handleWebhook(
    @Headers('x-webhook-signature') signature: string | undefined,
    @Body() dto: PaymentWebhookDto,
  ) {
    return this.paymentsService.handleWebhook(signature, dto);
  }

  @Post('admin/:paymentId/refund')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Issue a full or partial refund for a paid payment (Admin only)' })
  async refundPayment(
    @Param('paymentId') paymentId: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: RefundPaymentDto,
  ) {
    return this.paymentsService.refundPayment(paymentId, req.user.id, dto);
  }

  @Get('order/:orderId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment records and events for an order (owner or admin)' })
  async getPaymentByOrderId(
    @Param('orderId') orderId: string,
    @Req() req: Request & { user: { id: string; role: UserRole } },
  ) {
    return this.paymentsService.getPaymentByOrderId(
      orderId,
      req.user.id,
      req.user.role,
    );
  }
}
