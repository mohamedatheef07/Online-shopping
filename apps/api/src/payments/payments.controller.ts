import {
  Controller,
  Post,
  Get,
  Body,
  Param,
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
import { PaymentsService } from './payments.service';
import { InitiatePaymentDto, SimulatePaymentDto } from './dto/payment.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { Request } from 'express';

@ApiTags('payments')
@Controller('api/v1/payments')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('initiate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Initiate payment for an order' })
  async initiatePayment(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: InitiatePaymentDto,
  ) {
    return this.paymentsService.initiatePayment(req.user.id, dto);
  }

  @Post('simulate/:paymentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Simulate development payment authorization / decline' })
  async simulatePayment(
    @Req() req: Request & { user: { id: string } },
    @Param('paymentId') paymentId: string,
    @Body() dto: SimulatePaymentDto,
  ) {
    return this.paymentsService.simulatePayment(req.user.id, paymentId, dto);
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Get payment records and events for an order' })
  async getPaymentByOrderId(@Param('orderId') orderId: string) {
    return this.paymentsService.getPaymentByOrderId(orderId);
  }
}
