import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpdateCustomerProfileDto,
  CreateAddressDto,
  UpdateAddressDto,
} from './dto/customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureProfile(userId: string) {
    let profile = await this.prisma.customerProfile.findUnique({
      where: { userId },
    });
    if (!profile) {
      profile = await this.prisma.customerProfile.create({
        data: {
          userId,
          firstName: 'Customer',
          lastName: '',
        },
      });
    }
    return profile;
  }

  async getProfile(userId: string) {
    const profile = await this.ensureProfile(userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, role: true, emailVerified: true, createdAt: true },
    });

    return {
      ...profile,
      user,
    };
  }

  async updateProfile(userId: string, dto: UpdateCustomerProfileDto) {
    const profile = await this.ensureProfile(userId);

    return this.prisma.customerProfile.update({
      where: { id: profile.id },
      data: {
        ...(dto.firstName !== undefined ? { firstName: dto.firstName } : {}),
        ...(dto.lastName !== undefined ? { lastName: dto.lastName } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
      },
    });
  }

  async getAddresses(userId: string) {
    const profile = await this.ensureProfile(userId);

    return this.prisma.address.findMany({
      where: { customerProfileId: profile.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createAddress(userId: string, dto: CreateAddressDto) {
    const profile = await this.ensureProfile(userId);

    const existingCount = await this.prisma.address.count({
      where: { customerProfileId: profile.id },
    });
    const shouldBeDefault = dto.isDefault || existingCount === 0;

    return this.prisma.$transaction(async (tx) => {
      if (shouldBeDefault) {
        await tx.address.updateMany({
          where: { customerProfileId: profile.id, isDefault: true },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          customerProfileId: profile.id,
          label: dto.label,
          recipientName: dto.recipientName,
          phone: dto.phone,
          addressLine1: dto.addressLine1,
          addressLine2: dto.addressLine2,
          city: dto.city,
          district: dto.district,
          province: dto.province,
          postalCode: dto.postalCode,
          isDefault: shouldBeDefault,
        },
      });
    });
  }

  async updateAddress(userId: string, addressId: string, dto: UpdateAddressDto) {
    const profile = await this.ensureProfile(userId);

    const existing = await this.prisma.address.findFirst({
      where: { id: addressId, customerProfileId: profile.id },
    });
    if (!existing) {
      throw new NotFoundException('Address not found');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isDefault) {
        await tx.address.updateMany({
          where: {
            customerProfileId: profile.id,
            id: { not: addressId },
            isDefault: true,
          },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id: addressId },
        data: {
          ...(dto.label !== undefined ? { label: dto.label } : {}),
          ...(dto.recipientName !== undefined ? { recipientName: dto.recipientName } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
          ...(dto.addressLine1 !== undefined ? { addressLine1: dto.addressLine1 } : {}),
          ...(dto.addressLine2 !== undefined ? { addressLine2: dto.addressLine2 } : {}),
          ...(dto.city !== undefined ? { city: dto.city } : {}),
          ...(dto.district !== undefined ? { district: dto.district } : {}),
          ...(dto.province !== undefined ? { province: dto.province } : {}),
          ...(dto.postalCode !== undefined ? { postalCode: dto.postalCode } : {}),
          ...(dto.isDefault !== undefined ? { isDefault: dto.isDefault } : {}),
        },
      });
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const profile = await this.ensureProfile(userId);

    const existing = await this.prisma.address.findFirst({
      where: { id: addressId, customerProfileId: profile.id },
    });
    if (!existing) {
      throw new NotFoundException('Address not found');
    }

    const orderCount = await this.prisma.order.count({
      where: { addressId },
    });
    if (orderCount > 0) {
      throw new BadRequestException(
        'Cannot delete an address that is associated with existing orders',
      );
    }

    await this.prisma.address.delete({ where: { id: addressId } });

    if (existing.isDefault) {
      const nextDefault = await this.prisma.address.findFirst({
        where: { customerProfileId: profile.id },
        orderBy: { createdAt: 'desc' },
      });
      if (nextDefault) {
        await this.prisma.address.update({
          where: { id: nextDefault.id },
          data: { isDefault: true },
        });
      }
    }

    return { message: 'Address deleted successfully' };
  }
}
