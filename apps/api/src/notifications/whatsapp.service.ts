import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { normalizeSriLankaPhone } from './phone.util';

export interface WhatsAppSendResult {
  dispatched: boolean;
  provider: 'whatsapp_cloud_api';
  recipient?: string;
  messageId?: string;
  reason?: string;
}

/**
 * Meta WhatsApp Cloud API adapter.
 * Sends live WhatsApp messages when WHATSAPP_PHONE_NUMBER_ID and
 * WHATSAPP_ACCESS_TOKEN are configured with real credentials.
 */
@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(private readonly configService: ConfigService) {}

  isConfigured(): boolean {
    const phoneNumberId = this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID');
    const accessToken = this.configService.get<string>('WHATSAPP_ACCESS_TOKEN');

    return Boolean(
      phoneNumberId &&
        accessToken &&
        !phoneNumberId.startsWith('your-') &&
        !phoneNumberId.startsWith('demo') &&
        !accessToken.startsWith('your-') &&
        !accessToken.startsWith('demo'),
    );
  }

  async sendOrderAlert(
    rawPhone: string | null | undefined,
    textBody: string,
    templateParams?: string[],
  ): Promise<WhatsAppSendResult> {
    const recipient = normalizeSriLankaPhone(rawPhone);
    if (!recipient) {
      return {
        dispatched: false,
        provider: 'whatsapp_cloud_api',
        reason: 'INVALID_OR_MISSING_PHONE',
      };
    }

    if (!this.isConfigured()) {
      this.logger.log(
        `WhatsApp alert skipped (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN not configured) for recipient ending ...${recipient.slice(-4)}`,
      );
      return {
        dispatched: false,
        provider: 'whatsapp_cloud_api',
        recipient,
        reason: 'WHATSAPP_NOT_CONFIGURED',
      };
    }

    const phoneNumberId = this.configService.get<string>('WHATSAPP_PHONE_NUMBER_ID')!;
    const accessToken = this.configService.get<string>('WHATSAPP_ACCESS_TOKEN')!;
    const apiVersion =
      this.configService.get<string>('WHATSAPP_API_VERSION') || 'v21.0';
    const templateName = this.configService.get<string>(
      'WHATSAPP_ORDER_TEMPLATE_NAME',
    );
    const templateLang =
      this.configService.get<string>('WHATSAPP_TEMPLATE_LANG') || 'en';

    const payload =
      templateName && !templateName.startsWith('your-')
        ? {
            messaging_product: 'whatsapp',
            to: recipient,
            type: 'template',
            template: {
              name: templateName,
              language: { code: templateLang },
              ...(templateParams && templateParams.length > 0
                ? {
                    components: [
                      {
                        type: 'body',
                        parameters: templateParams.map((text) => ({
                          type: 'text',
                          text,
                        })),
                      },
                    ],
                  }
                : {}),
            },
          }
        : {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: recipient,
            type: 'text',
            text: { body: textBody },
          };

    try {
      const response = await fetch(
        `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        this.logger.warn(
          `WhatsApp API rejected message (status ${response.status}): ${errText.slice(0, 200)}`,
        );
        return {
          dispatched: false,
          provider: 'whatsapp_cloud_api',
          recipient,
          reason: `HTTP_${response.status}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as {
        messages?: { id?: string }[];
      };

      return {
        dispatched: true,
        provider: 'whatsapp_cloud_api',
        recipient,
        messageId: data.messages?.[0]?.id,
      };
    } catch (err) {
      this.logger.error(
        `WhatsApp dispatch error: ${err instanceof Error ? err.message : String(err)}`,
      );
      return {
        dispatched: false,
        provider: 'whatsapp_cloud_api',
        recipient,
        reason: 'NETWORK_ERROR',
      };
    }
  }
}
