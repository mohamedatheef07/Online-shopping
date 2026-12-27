import {
  IsString,
  IsOptional,
  IsInt,
  Min,
  Max,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @ApiPropertyOptional({ description: 'Product ID being reviewed' })
  @IsOptional()
  @IsString()
  productId?: string;

  @ApiPropertyOptional({ description: 'Shop ID being reviewed' })
  @IsOptional()
  @IsString()
  shopId?: string;

  @ApiProperty({ example: 5, minimum: 1, maximum: 5 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({ example: 'Beautiful craftsmanship' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional({ example: 'Fabric quality is great and delivery was quick.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  body?: string;
}

export class ModerateReviewDto {
  @ApiProperty()
  @IsBoolean()
  isApproved: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class ReviewQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  isReported?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  isApproved?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}
