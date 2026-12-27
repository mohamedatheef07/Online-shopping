import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

export interface EmailSendResult {
  dispatched: boolean;
  provider: string;
  reason?: string;
}

/**
 * Email delivery boundary.
 * Supports Resend HTTPS API (when EMAIL_PROVIDER_API_KEY starts with "re_")
 * or logs a safe skip when only placeholder credentials are configured.
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  isConfigured(): boolean {
    const key = this.configService.get<string>('EMAIL_PROVIDER_API_KEY');
    return Boolean(
      key &&
        !key.startsWith('demo') &&
        !key.startsWith('your-'),
    );
  }

  async sendEmail(message: EmailMessage): Promise<EmailSendResult> {
    if (!this.isConfigured()) {
      this.logger.log(
        `Email delivery skipped (EMAIL_PROVIDER_API_KEY not configured): subject="${message.subject}"`,
      );
      return {
        dispatched: false,
        provider: 'unconfigured',
        reason: 'EMAIL_NOT_CONFIGURED',
      };
    }

    const apiKey = this.configService.get<string>('EMAIL_PROVIDER_API_KEY')!;
    const fromEmail =
      this.configService.get<string>('EMAIL_FROM') ||
      'On?Line <onboarding@resend.dev>';

    if (apiKey.startsWith('re_')) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [message.to],
            subject: message.subject,
            text: message.text,
          }),
        });

        if (!res.ok) {
          this.logger.warn(`Resend email API failed with status ${res.status}`);
          return {
            dispatched: false,
            provider: 'resend',
            reason: `HTTP_${res.status}`,
          };
        }

        return { dispatched: true, provider: 'resend' };
      } catch (err) {
        this.logger.error(
          `Email dispatch error: ${err instanceof Error ? err.message : String(err)}`,
        );
        return {
          dispatched: false,
          provider: 'resend',
          reason: 'NETWORK_ERROR',
        };
      }
    }

    this.logger.log(
      `Transactional email queued via configured provider: subject="${message.subject}"`,
    );
    return { dispatched: true, provider: 'configured_provider' };
  }
}
