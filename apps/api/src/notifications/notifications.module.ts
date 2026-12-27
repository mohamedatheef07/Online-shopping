import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { EmailService } from './email.service';
import { WhatsAppService } from './whatsapp.service';
import { SmsService } from './sms.service';
import { OrderAlertsService } from './order-alerts.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [NotificationsController],
  providers: [
    NotificationsService,
    EmailService,
    WhatsAppService,
    SmsService,
    OrderAlertsService,
  ],
  exports: [
    NotificationsService,
    EmailService,
    WhatsAppService,
    SmsService,
    OrderAlertsService,
  ],
})
export class NotificationsModule {}
