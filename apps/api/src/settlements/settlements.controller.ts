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
import { SettlementsService } from './settlements.service';
import {
  GenerateSettlementDto,
  UpdateSettlementStatusDto,
  SettlementQueryDto,
} from './dto/settlement.dto';
import { AuthGuard, Roles } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('settlements')
@Controller('api/v1/settlements')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class SettlementsController {
  constructor(private readonly settlementsService: SettlementsService) {}

  @Get('seller')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Get current seller settlements and unsettled balance' })
  async getSellerSettlements(@Req() req: Request & { user: { id: string } }) {
    return this.settlementsService.getSellerSettlements(req.user.id);
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'List all seller settlements (Admin only)' })
  async getAllSettlementsForAdmin(@Query() query: SettlementQueryDto) {
    return this.settlementsService.getAllSettlementsForAdmin(query);
  }

  @Post('admin/generate')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Generate settlement batch for eligible delivered shop orders (Admin only)' })
  async generateSettlement(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: GenerateSettlementDto,
  ) {
    return this.settlementsService.generateSettlementForShop(req.user.id, dto);
  }

  @Patch('admin/:id/status')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update settlement workflow status (Admin only)' })
  async updateStatus(
    @Param('id') id: string,
    @Req() req: Request & { user: { id: string } },
    @Body() dto: UpdateSettlementStatusDto,
  ) {
    return this.settlementsService.updateSettlementStatus(id, req.user.id, dto);
  }
}
