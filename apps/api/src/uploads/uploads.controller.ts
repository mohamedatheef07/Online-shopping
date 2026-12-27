import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UploadsService, RequestUploadSignatureDto } from './uploads.service';
import { AuthGuard, Roles } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';
import { Request } from 'express';

@ApiTags('uploads')
@Controller('api/v1/uploads')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('sign')
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Validate image metadata and generate signed Cloudinary upload parameters' })
  createSignedUpload(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: RequestUploadSignatureDto,
  ) {
    return this.uploadsService.createSignedUploadParams(req.user.id, dto);
  }
}
