import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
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
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import {
  UpdateCustomerProfileDto,
  CreateAddressDto,
  UpdateAddressDto,
} from './dto/customer.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { Request } from 'express';

@ApiTags('customers')
@Controller('api/v1/customers')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get authenticated customer profile' })
  async getProfile(@Req() req: Request & { user: { id: string } }) {
    return this.customersService.getProfile(req.user.id);
  }

  @Patch('profile')
  @ApiOperation({ summary: 'Update authenticated customer profile' })
  async updateProfile(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: UpdateCustomerProfileDto,
  ) {
    return this.customersService.updateProfile(req.user.id, dto);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'List delivery addresses for authenticated customer' })
  async getAddresses(@Req() req: Request & { user: { id: string } }) {
    return this.customersService.getAddresses(req.user.id);
  }

  @Post('addresses')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new delivery address' })
  async createAddress(
    @Req() req: Request & { user: { id: string } },
    @Body() dto: CreateAddressDto,
  ) {
    return this.customersService.createAddress(req.user.id, dto);
  }

  @Patch('addresses/:id')
  @ApiOperation({ summary: 'Update an owned delivery address' })
  async updateAddress(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.customersService.updateAddress(req.user.id, id, dto);
  }

  @Delete('addresses/:id')
  @ApiOperation({ summary: 'Delete an owned delivery address' })
  async deleteAddress(
    @Req() req: Request & { user: { id: string } },
    @Param('id') id: string,
  ) {
    return this.customersService.deleteAddress(req.user.id, id);
  }
}
