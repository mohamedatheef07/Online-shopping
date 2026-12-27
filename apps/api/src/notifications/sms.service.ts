import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { normalizeSriLankaPhone } from './phone.util';

export interface SmsSendResult {
  dispatched: boolean;
  provider: string;
  recipient?: string;
  reason?: string;
}

/**
 * SMS gateway adapter supporting Sri Lankan Notify.lk and Twilio.
 * Dispatches real SMS messages when provider credentials are configured.
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(private readonly configService: ConfigService) {}

  private getProvider(): 'notify_lk' | 'twilio' {
    const raw = (this.configService.get<string>('SMS_PROVIDER') || 'notify_lk').toLowerCase();
    return raw === 'twilio' ? 'twilio' : 'notify_lk';
  }

  isConfigured(): boolean {
    const provider = this.getProvider();
    if (provider === 'twilio') {
      const sid = this.configService.get<string>('TWILIO_ACCOUNT_SID');
      const token = this.configService.get<string>('TWILIO_AUTH_TOKEN');
      const from = this.configService.get<string>('TWILIO_FROM_NUMBER');
      return Boolean(
        sid &&
          token &&
          from &&
          !sid.startsWith('your-') &&
          !token.startsWith('your-'),
      );
    }

    const userId = this.configService.get<string>('NOTIFYLK_USER_ID');
    const apiKey = this.configService.get<string>('NOTIFYLK_API_KEY');
    const senderId = this.configService.get<string>('NOTIFYLK_SENDER_ID');
    return Boolean(
      userId &&
        apiKey &&
        senderId &&
        !userId.startsWith('your-') &&
        !apiKey.startsWith('your-') &&
        !apiKey.startsWith('demo'),
    );
  }

  async sendSms(
    rawPhone: string | null | undefined,
    message: string,
  ): Promise<SmsSendResult> {
    const provider = this.getProvider();
    const recipient = normalizeSriLankaPhone(rawPhone);
    if (!recipient) {
      return {
        dispatched: false,
        provider,
        reason: 'INVALID_OR_MISSING_PHONE',
      };
    }

    if (!this.isConfigured()) {
      this.logger.log(
        `SMS alert skipped (${provider} credentials not configured) for recipient ending ...${recipient.slice(-4)}`,
      );
      return {
        dispatched: false,
        provider,
        recipient,
        reason: 'SMS_NOT_CONFIGURED',
      };
    }

    try {
      if (provider === 'twilio') {
        const sid = this.configService.get<string>('TWILIO_ACCOUNT_SID')!;
        const token = this.configService.get<string>('TWILIO_AUTH_TOKEN')!;
        const from = this.configService.get<string>('TWILIO_FROM_NUMBER')!;

        const body = new URLSearchParams({
          To: `+${recipient}`,
          From: from,
          Body: message,
        });

        const auth = Buffer.from(`${sid}:${token}`).toString('base64');
        const response = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: `Basic ${auth}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: body.toString(),
          },
        );

        if (!response.ok) {
          this.logger.warn(`Twilio SMS failed with status ${response.status}`);
          return {
            dispatched: false,
            provider,
            recipient,
            reason: `HTTP_${response.status}`,
          };
        }

        return { dispatched: true, provider, recipient };
      }

      // Notify.lk Sri Lanka SMS gateway
      const userId = this.configService.get<string>('NOTIFYLK_USER_ID')!;
      const apiKey = this.configService.get<string>('NOTIFYLK_API_KEY')!;
      const senderId = this.configService.get<string>('NOTIFYLK_SENDER_ID')!;

      const params = new URLSearchParams({
        user_id: userId,
        api_key: apiKey,
        sender_id: senderId,
        to: recipient,
        message,
      });

      const response = await fetch(
        `https://app.notify.lk/api/v1/send?${params.toString()}`,
        { method: 'POST' },
      );

      if (!response.ok) {
        this.logger.warn(`Notify.lk SMS failed with status ${response.status}`);
        return {
          dispatched: false,
          provider,
          recipient,
          reason: `HTTP_${response.status}`,
        };
      }

      return { dispatched: true, provider, recipient };
    } catch (err) {
      this.logger.error(
        `SMS dispatch error: ${err instanceof Error ? err.message : String(err)}`,
      );
      return {
        dispatched: false,
        provider,
        recipient,
        reason: 'NETWORK_ERROR',
      };
    }
  }
}
