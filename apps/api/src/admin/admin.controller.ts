import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { UpdatePlatformSettingDto, AuditLogQueryDto } from './dto/admin.dto';
import { AuthGuard, Roles } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('admin')
@Controller('api/v1/admin')
@UseGuards(AuthGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('analytics')
  @ApiOperation({ summary: 'Get marketplace financial and operational analytics' })
  async getAnalytics() {
    return this.adminService.getAnalytics();
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get all platform settings' })
  async getPlatformSettings() {
    return this.adminService.getPlatformSettings();
  }

  @Patch('settings/:key')
  @ApiOperation({ summary: 'Update a platform setting value' })
  async updatePlatformSetting(
    @Param('key') key: string,
    @Body() dto: UpdatePlatformSettingDto,
    @Req() req: Request & { user: { id: string } },
  ) {
    return this.adminService.updatePlatformSetting(
      key,
      dto.value,
      req.user.id,
    );
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Query platform audit logs' })
  async getAuditLogs(@Query() query: AuditLogQueryDto) {
    return this.adminService.getAuditLogs(query);
  }
}
