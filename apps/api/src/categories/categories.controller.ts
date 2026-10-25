import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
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
import { CategoriesService } from './categories.service';
import {
  CreateShopCategoryDto,
  UpdateShopCategoryDto,
  CreateProductCategoryDto,
  UpdateProductCategoryDto,
} from './dto/category.dto';
import { AuthGuard, Roles, Public } from '../auth/guards/auth.guard';
import { UserRole } from '@prisma/client';

@ApiTags('categories')
@Controller('api/v1/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // ─── Shop Categories (Public) ────────────────────────────────────────────────

  @Get('shops')
  @Public()
  @ApiOperation({ summary: 'List all active shop categories' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  async getShopCategories(@Query('includeInactive') includeInactive?: string) {
    return this.categoriesService.getShopCategories(includeInactive === 'true');
  }

  @Get('shops/:id')
  @Public()
  @ApiOperation({ summary: 'Get shop category by ID' })
  async getShopCategoryById(@Param('id') id: string) {
    return this.categoriesService.getShopCategoryById(id);
  }

  // ─── Shop Categories (Admin) ─────────────────────────────────────────────────

  @Post('shops')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new shop category (Admin only)' })
  async createShopCategory(@Body() dto: CreateShopCategoryDto) {
    return this.categoriesService.createShopCategory(dto);
  }

  @Patch('shops/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a shop category (Admin only)' })
  async updateShopCategory(
    @Param('id') id: string,
    @Body() dto: UpdateShopCategoryDto,
  ) {
    return this.categoriesService.updateShopCategory(id, dto);
  }

  @Delete('shops/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate a shop category (Admin only)' })
  async deleteShopCategory(@Param('id') id: string) {
    return this.categoriesService.deleteShopCategory(id);
  }

  // ─── Product Categories (Public) ─────────────────────────────────────────────

  @Get('products')
  @Public()
  @ApiOperation({ summary: 'List all active product categories with hierarchy' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  async getProductCategories(
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.categoriesService.getProductCategories(
      includeInactive === 'true',
    );
  }

  @Get('products/:id')
  @Public()
  @ApiOperation({ summary: 'Get product category by ID' })
  async getProductCategoryById(@Param('id') id: string) {
    return this.categoriesService.getProductCategoryById(id);
  }

  // ─── Product Categories (Admin) ──────────────────────────────────────────────

  @Post('products')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new product category (Admin only)' })
  async createProductCategory(@Body() dto: CreateProductCategoryDto) {
    return this.categoriesService.createProductCategory(dto);
  }

  @Patch('products/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a product category (Admin only)' })
  async updateProductCategory(
    @Param('id') id: string,
    @Body() dto: UpdateProductCategoryDto,
  ) {
    return this.categoriesService.updateProductCategory(id, dto);
  }

  @Delete('products/:id')
  @UseGuards(AuthGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deactivate a product category (Admin only)' })
  async deleteProductCategory(@Param('id') id: string) {
    return this.categoriesService.deleteProductCategory(id);
  }
}
