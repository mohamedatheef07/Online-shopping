import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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
