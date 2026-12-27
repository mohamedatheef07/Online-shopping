import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class InitiatePaymentDto {
  @ApiProperty({ example: 'order_123' })
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @ApiProperty({ example: 'DEVELOPMENT_SIMULATOR', enum: ['CASH_ON_DELIVERY', 'DEVELOPMENT_SIMULATOR', 'PAYHERE'] })
  @IsString()
  @IsNotEmpty()
  provider: string;
}

export class SimulatePaymentDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  success: boolean;

  @ApiPropertyOptional({ example: 'Simulated dev card payment authorization' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class PaymentWebhookDto {
  @ApiProperty({ example: 'evt_123456' })
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @ApiProperty({ example: 'DEV-PAY-123' })
  @IsString()
  @IsNotEmpty()
  providerReference: string;

  @ApiProperty({ enum: ['PAYMENT_SUCCESS', 'PAYMENT_FAILED'] })
  @IsString()
  @IsNotEmpty()
  status: 'PAYMENT_SUCCESS' | 'PAYMENT_FAILED';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class RefundPaymentDto {
  @ApiProperty({ example: 2500 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ example: 'Customer return approved' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason: string;
}
