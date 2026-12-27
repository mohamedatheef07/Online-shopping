import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { WhatsAppService } from './whatsapp.service';
import { SmsService } from './sms.service';
import { EmailService } from './email.service';
import { NotificationChannel, UserRole } from '@prisma/client';

export interface ShopOrderAlertPayload {
  sellerOrderId: string;
  shopId: string;
  shopName: string;
  shopUserId: string;
  shopPhone?: string | null;
  itemCount: number;
  sellerTotalLKR: string;
}

export interface NewOrderAlertInput {
  orderId: string;
  grandTotalLKR: string;
  paymentMethod: string;
  customerName: string;
  deliveryDistrict: string;
  deliveryCity: string;
  shopOrders: ShopOrderAlertPayload[];
}

function maskPhone(phone?: string | null): string | undefined {
  if (!phone) return undefined;
  const trimmed = phone.trim();
  if (trimmed.length <= 4) return '****';
  return `***${trimmed.slice(-4)}`;
}

@Injectable()
export class OrderAlertsService {
  private readonly logger = new Logger(OrderAlertsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly whatsAppService: WhatsAppService,
    private readonly smsService: SmsService,
    private readonly emailService: EmailService,
  ) {}

  private async getAdminAlertPhone(): Promise<string | null> {
    const setting = await this.prisma.platformSetting.findUnique({
      where: { key: 'ADMIN_ALERT_PHONE' },
    });
    if (setting?.value?.trim()) {
      return setting.value.trim();
    }
    const envPhone = this.configService.get<string>('ORDER_ALERT_ADMIN_PHONE');
    return envPhone?.trim() || null;
  }

  private async getAdminAlertEmail(): Promise<string | null> {
    const setting = await this.prisma.platformSetting.findUnique({
      where: { key: 'ADMIN_ALERT_EMAIL' },
    });
    if (setting?.value?.trim()) {
      return setting.value.trim();
    }
    const envEmail = this.configService.get<string>('ORDER_ALERT_ADMIN_EMAIL');
    return envEmail?.trim() || null;
  }

  /**
   * Sends WhatsApp, SMS, and Email alerts to the platform Admin
   * and WhatsApp/SMS alerts to each participating Shop Owner when a new order is placed.
   */
  async dispatchNewOrderAlerts(input: NewOrderAlertInput): Promise<void> {
    const shortOrderRef = input.orderId.slice(-6).toUpperCase();
    const shopNames = input.shopOrders.map((s) => s.shopName).join(', ');
    const adminBody =
      `[On?Line] New Order #${shortOrderRef}\n` +
      `Total: LKR ${input.grandTotalLKR} (${input.paymentMethod})\n` +
      `Customer: ${input.customerName} (${input.deliveryCity}, ${input.deliveryDistrict})\n` +
      `Shops (${input.shopOrders.length}): ${shopNames}`;

    // 1. Admin alerts (WhatsApp + SMS + Email + In-App)
    const [adminPhone, configuredAdminEmail, admins] = await Promise.all([
      this.getAdminAlertPhone(),
      this.getAdminAlertEmail(),
      this.prisma.user.findMany({
        where: { role: UserRole.ADMIN, isActive: true },
        select: { id: true, email: true },
      }),
    ]);

    const adminEmailTarget = configuredAdminEmail || admins[0]?.email || null;

    const [adminWa, adminSms, adminEmailResult] = await Promise.all([
      this.whatsAppService.sendOrderAlert(adminPhone, adminBody, [
        shortOrderRef,
        input.grandTotalLKR,
        shopNames,
      ]),
      this.smsService.sendSms(adminPhone, adminBody),
      adminEmailTarget
        ? this.emailService.sendEmail({
            to: adminEmailTarget,
            subject: `[On?Line] New Order #${shortOrderRef} - LKR ${input.grandTotalLKR}`,
            text: adminBody,
          })
        : Promise.resolve({
            dispatched: false,
            provider: 'none',
            reason: 'NO_ADMIN_EMAIL',
          }),
    ]);

    for (const admin of admins) {
      await this.prisma.notification.createMany({
        data: [
          {
            userId: admin.id,
            channel: NotificationChannel.IN_APP,
            title: `New Marketplace Order #${shortOrderRef}`,
            body: adminBody,
            metadata: { orderId: input.orderId },
          },
          {
            userId: admin.id,
            channel: NotificationChannel.WHATSAPP,
            title: `WhatsApp Order Alert #${shortOrderRef}`,
            body: adminBody,
            metadata: {
              orderId: input.orderId,
              dispatched: adminWa.dispatched,
              reason: adminWa.reason ?? null,
              recipientMasked: maskPhone(adminPhone),
            },
          },
          {
            userId: admin.id,
            channel: NotificationChannel.SMS,
            title: `SMS Order Alert #${shortOrderRef}`,
            body: adminBody,
            metadata: {
              orderId: input.orderId,
              dispatched: adminSms.dispatched,
              reason: adminSms.reason ?? null,
              recipientMasked: maskPhone(adminPhone),
            },
          },
          {
            userId: admin.id,
            channel: NotificationChannel.EMAIL,
            title: `Email Order Alert #${shortOrderRef}`,
            body: adminBody,
            metadata: {
              orderId: input.orderId,
              dispatched: adminEmailResult.dispatched,
              reason: adminEmailResult.reason ?? null,
              recipientEmail: adminEmailTarget,
            },
          },
        ],
      });
    }

    // 2. Shop owner alerts (WhatsApp + SMS per participating shop)
    for (const so of input.shopOrders) {
      const shortSubRef = so.sellerOrderId.slice(-6).toUpperCase();
      const shopBody =
        `[On?Line] New Order #${shortSubRef} for ${so.shopName}\n` +
        `Items: ${so.itemCount} | Total: LKR ${so.sellerTotalLKR}\n` +
        `Deliver to: ${input.deliveryCity}, ${input.deliveryDistrict} (${input.paymentMethod})`;

      const [shopWa, shopSms] = await Promise.all([
        this.whatsAppService.sendOrderAlert(so.shopPhone, shopBody, [
          shortSubRef,
          so.shopName,
          so.sellerTotalLKR,
        ]),
        this.smsService.sendSms(so.shopPhone, shopBody),
      ]);

      await this.prisma.notification.createMany({
        data: [
          {
            userId: so.shopUserId,
            channel: NotificationChannel.WHATSAPP,
            title: `WhatsApp Order Alert #${shortSubRef}`,
            body: shopBody,
            metadata: {
              orderId: input.orderId,
              sellerOrderId: so.sellerOrderId,
              dispatched: shopWa.dispatched,
              reason: shopWa.reason ?? null,
              recipientMasked: maskPhone(so.shopPhone),
            },
          },
          {
            userId: so.shopUserId,
            channel: NotificationChannel.SMS,
            title: `SMS Order Alert #${shortSubRef}`,
            body: shopBody,
            metadata: {
              orderId: input.orderId,
              sellerOrderId: so.sellerOrderId,
              dispatched: shopSms.dispatched,
              reason: shopSms.reason ?? null,
              recipientMasked: maskPhone(so.shopPhone),
            },
          },
        ],
      });
    }

    this.logger.log(
      `Processed new order WhatsApp/SMS/Email alerts for order ${input.orderId} (${input.shopOrders.length} shop(s))`,
    );
  }
}
