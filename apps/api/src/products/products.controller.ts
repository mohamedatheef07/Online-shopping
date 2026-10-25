import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import {
  CreateProductDto,
  UpdateProductDto,
  CreateProductVariantDto,
  UpdateVariantDto,
  CreateProductImageDto,
  ProductQueryDto,
} from './dto/product.dto';
import { AuthGuard, Roles, Public } from '../auth/guards/auth.guard';
import { UserRole, ProductStatus } from '@prisma/client';
import { Request } from 'express';

@ApiTags('products')
@Controller('api/v1/products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ─── Seller Endpoints ────────────────────────────────────────────────────────

  @Post()
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new product for seller shop' })
  async createProduct(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CreateProductDto,
  ) {
    return this.productsService.createProduct(req.user.id, dto);
  }

  @Get('seller')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all products belonging to current seller shop' })
  @ApiQuery({ name: 'status', enum: ProductStatus, required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getSellerProducts(
    @Req() req: Request & { user: { id: string } },
    @Query('status') status?: ProductStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.productsService.getSellerProducts(req.user.id, {
      status,
      page,
      limit,
    });
  }

  @Get('seller/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get full product details for seller' })
  async getSellerProductById(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.productsService.getSellerProductById(req.user.id, id);
  }

  @Patch('seller/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product for seller shop' })
  async updateProduct(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(req.user.id, id, dto);
  }

  @Delete('seller/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Archive a product' })
  async deleteProduct(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.productsService.deleteProduct(req.user.id, id);
  }

  // ─── Variant Endpoints ───────────────────────────────────────────────────────

  @Post('seller/:id/variants')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a new variant to product' })
  async addVariant(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CreateProductVariantDto,
  ) {
    return this.productsService.addVariant(req.user.id, id, dto);
  }

  @Patch('seller/:id/variants/:variantId')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update variant stock, price, or details' })
  async updateVariant(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Param('variantId') variantId: string,
    @Body() dto: UpdateVariantDto,
  ) {
    return this.productsService.updateVariant(
      req.user.id,
      id,
      variantId,
      dto,
    );
  }

  @Delete('seller/:id/variants/:variantId')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate a variant' })
  async deleteVariant(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Param('variantId') variantId: string,
  ) {
    return this.productsService.deleteVariant(req.user.id, id, variantId);
  }

  // ─── Image Endpoints ─────────────────────────────────────────────────────────

  @Post('seller/:id/images')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add an image to product' })
  async addImage(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: CreateProductImageDto,
  ) {
    return this.productsService.addImage(req.user.id, id, dto);
  }

  @Patch('seller/:id/images/:imageId/main')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set an image as main product image' })
  async setMainImage(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ) {
    return this.productsService.setMainImage(req.user.id, id, imageId);
  }

  @Delete('seller/:id/images/:imageId')
  @UseGuards(AuthGuard)
  @Roles(UserRole.SELLER, UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete product image' })
  async deleteImage(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Param('imageId') imageId: string,
  ) {
    return this.productsService.deleteImage(req.user.id, id, imageId);
  }

  // ─── Public Endpoints ────────────────────────────────────────────────────────

  @Get()
  @Public()
  @ApiOperation({ summary: 'Search and browse active marketplace products' })
  async getPublicProducts(@Query() query: ProductQueryDto) {
    return this.productsService.getPublicProducts(query);
  }

  @Get(':slug')
  @Public()
  @ApiOperation({ summary: 'Get active product details by slug' })
  async getPublicProductBySlug(@Param('slug') slug: string) {
    return this.productsService.getPublicProductBySlug(slug);
  }

  // ─── Admin Endpoints ─────────────────────────────────────────────────────────

  @Get('admin/all')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all products across shops for moderation' })
  @ApiQuery({ name: 'status', enum: ProductStatus, required: false })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getAllProductsForAdmin(
    @Query('status') status?: ProductStatus,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.productsService.getAllProductsForAdmin({
      status,
      search,
      page,
      limit,
    });
  }

  @Patch('admin/:id/status')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Moderate product status (approve, reject, etc.)' })
  async moderateProductStatus(
    @Param('id') id: string,
    @Body() body: { status: ProductStatus; reason?: string },
  ) {
    return this.productsService.moderateProductStatus(
      id,
      body.status,
      body.reason,
    );
  }

  @Patch('admin/:id/featured')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Set product featured flag' })
  async setProductFeatured(
    @Param('id') id: string,
    @Body('isFeatured') isFeatured: boolean,
  ) {
    return this.productsService.setProductFeatured(id, isFeatured);
  }
}
