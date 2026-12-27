import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { IsString, IsNotEmpty, IsInt, Min, Max, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export class RequestUploadSignatureDto {
  @ApiProperty({ example: 'dress-photo.jpg' })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({ example: 'image/jpeg' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: 1024000 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_IMAGE_BYTES)
  fileSizeBytes: number;

  @ApiPropertyOptional({ example: 'products', default: 'products' })
  @IsOptional()
  @IsString()
  folder?: string = 'products';
}

@Injectable()
export class UploadsService {
  constructor(private readonly configService: ConfigService) {}

  validateImageMetadata(dto: RequestUploadSignatureDto) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(dto.mimeType.toLowerCase())) {
      throw new BadRequestException(
        'Unsupported file type. Only JPEG, PNG, and WebP images are permitted.',
      );
    }

    const lowerName = dto.fileName.toLowerCase();
    const validExtensions = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!validExtensions.some((ext) => lowerName.endsWith(ext))) {
      throw new BadRequestException(
        'Invalid file extension. Only .jpg, .jpeg, .png, and .webp are permitted.',
      );
    }

    if (dto.fileSizeBytes > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Image file size must not exceed 5 MB');
    }
  }

  createSignedUploadParams(userId: string, dto: RequestUploadSignatureDto) {
    this.validateImageMetadata(dto);

    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    const safeFolder =
      dto.folder && ['products', 'shops', 'avatars'].includes(dto.folder)
        ? `online/${dto.folder}`
        : 'online/products';
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = `${safeFolder}/${userId}_${timestamp}_${crypto.randomBytes(4).toString('hex')}`;

    const isConfigured =
      cloudName &&
      apiKey &&
      apiSecret &&
      !cloudName.startsWith('your-') &&
      cloudName !== 'demo';

    if (!isConfigured) {
      return {
        configured: false,
        provider: 'cloudinary',
        publicId,
        folder: safeFolder,
        maxBytes: MAX_IMAGE_BYTES,
        allowedMimeTypes: Array.from(ALLOWED_IMAGE_MIME_TYPES),
        message:
          'Cloudinary credentials are not configured in environment variables; configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET for signed cloud uploads.',
      };
    }

    const paramsToSign = `folder=${safeFolder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash('sha1')
      .update(paramsToSign)
      .digest('hex');

    return {
      configured: true,
      provider: 'cloudinary',
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      apiKey,
      timestamp,
      signature,
      folder: safeFolder,
      publicId,
      maxBytes: MAX_IMAGE_BYTES,
    };
  }
}
