import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OrderAlertsService } from './order-alerts.service';
import { WhatsAppService } from './whatsapp.service';
import { SmsService } from './sms.service';
import { EmailService } from './email.service';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeSriLankaPhone } from './phone.util';
import { NotificationChannel, UserRole } from '@prisma/client';

describe('OrderAlertsService & Phone Normalization', () => {
  let service: OrderAlertsService;
  let prisma: {
    platformSetting: { findUnique: jest.Mock };
    user: { findMany: jest.Mock };
    notification: { createMany: jest.Mock };
  };
  let whatsAppService: { sendOrderAlert: jest.Mock };
  let smsService: { sendSms: jest.Mock };
  let emailService: { sendEmail: jest.Mock };

  beforeEach(async () => {
    prisma = {
      platformSetting: {
        findUnique: jest.fn().mockImplementation(({ where }: { where: { key: string } }) =>
          Promise.resolve(
            where.key === 'ADMIN_ALERT_PHONE'
              ? { key: 'ADMIN_ALERT_PHONE', value: '0779998888' }
              : where.key === 'ADMIN_ALERT_EMAIL'
              ? { key: 'ADMIN_ALERT_EMAIL', value: 'admin@test.local' }
              : null,
          ),
        ),
      },
      user: {
        findMany: jest.fn().mockResolvedValue([{ id: 'admin_1', email: 'admin@test.local' }]),
      },
      notification: {
        createMany: jest.fn().mockResolvedValue({ count: 2 }),
      },
    };

    whatsAppService = {
      sendOrderAlert: jest.fn().mockResolvedValue({
        dispatched: false,
        provider: 'whatsapp_cloud_api',
        reason: 'WHATSAPP_NOT_CONFIGURED',
      }),
    };

    smsService = {
      sendSms: jest.fn().mockResolvedValue({
        dispatched: false,
        provider: 'notify_lk',
        reason: 'SMS_NOT_CONFIGURED',
      }),
    };

    emailService = {
      sendEmail: jest.fn().mockResolvedValue({
        dispatched: false,
        provider: 'unconfigured',
        reason: 'EMAIL_NOT_CONFIGURED',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderAlertsService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: { get: jest.fn() } },
        { provide: WhatsAppService, useValue: whatsAppService },
        { provide: SmsService, useValue: smsService },
        { provide: EmailService, useValue: emailService },
      ],
    }).compile();

    service = module.get<OrderAlertsService>(OrderAlertsService);
  });

  it('normalizes Sri Lankan mobile and landline numbers to 94XXXXXXXXX', () => {
    expect(normalizeSriLankaPhone('0771234567')).toBe('94771234567');
    expect(normalizeSriLankaPhone('+94 77 123 4567')).toBe('94771234567');
    expect(normalizeSriLankaPhone('94112345678')).toBe('94112345678');
    expect(normalizeSriLankaPhone('invalid-phone')).toBeNull();
  });

  it('dispatches both WhatsApp and SMS alerts to Admin and each Shop Owner', async () => {
    await service.dispatchNewOrderAlerts({
      orderId: 'ord_abc123',
      grandTotalLKR: '8550.00',
      paymentMethod: 'CASH_ON_DELIVERY',
      customerName: 'Kavinda Perera',
      deliveryDistrict: 'Colombo',
      deliveryCity: 'Colombo 05',
      shopOrders: [
        {
          sellerOrderId: 'so_111111',
          shopId: 'shop_1',
          shopName: 'Colombo Threads',
          shopUserId: 'seller_1',
          shopPhone: '0712223333',
          itemCount: 2,
          sellerTotalLKR: '8550.00',
        },
      ],
    });

    // Called once for Admin and once for Shop Owner
    expect(whatsAppService.sendOrderAlert).toHaveBeenCalledTimes(2);
    expect(whatsAppService.sendOrderAlert).toHaveBeenNthCalledWith(
      1,
      '0779998888',
      expect.stringContaining('#ABC123'),
      expect.any(Array),
    );
    expect(whatsAppService.sendOrderAlert).toHaveBeenNthCalledWith(
      2,
      '0712223333',
      expect.stringContaining('Colombo Threads'),
      expect.any(Array),
    );

    expect(smsService.sendSms).toHaveBeenCalledTimes(2);
    expect(smsService.sendSms).toHaveBeenNthCalledWith(
      1,
      '0779998888',
      expect.stringContaining('LKR 8550.00'),
    );
    expect(smsService.sendSms).toHaveBeenNthCalledWith(
      2,
      '0712223333',
      expect.stringContaining('Colombo Threads'),
    );

    expect(emailService.sendEmail).toHaveBeenCalledWith({
      to: 'admin@test.local',
      subject: expect.stringContaining('#ABC123'),
      text: expect.stringContaining('LKR 8550.00'),
    });

    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: { role: UserRole.ADMIN, isActive: true },
      select: { id: true, email: true },
    });
    expect(prisma.notification.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          expect.objectContaining({ channel: NotificationChannel.WHATSAPP }),
          expect.objectContaining({ channel: NotificationChannel.SMS }),
          expect.objectContaining({ channel: NotificationChannel.EMAIL }),
        ]),
      }),
    );
  });
});
