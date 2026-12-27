import * as crypto from 'crypto';
import {
  PaymentAdapter,
  ProcessPaymentInput,
  ProcessPaymentResult,
} from './payment-adapter.interface';

/**
 * Non-production development payment adapter.
 * Simulates payment intent creation and HMAC-SHA256 webhook verification.
 */
export class MockDevPaymentAdapter implements PaymentAdapter {
  readonly providerName = 'DEVELOPMENT_SIMULATOR';

  constructor(private readonly webhookSecret: string) {}

  async createPaymentIntent(
    input: ProcessPaymentInput,
  ): Promise<ProcessPaymentResult> {
    const providerReference = `DEV-PAY-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 7)
      .toUpperCase()}`;

    return {
      success: true,
      provider: this.providerName,
      providerReference,
      status: 'PENDING',
      metadata: {
        nonProduction: true,
        orderId: input.orderId,
        method: input.method,
      },
    };
  }

  async verifyWebhook(payload: any, signature?: string): Promise<boolean> {
    if (!signature || !this.webhookSecret) {
      return false;
    }

    const bodyStr =
      typeof payload === 'string' ? payload : JSON.stringify(payload);
    const expected = crypto
      .createHmac('sha256', this.webhookSecret)
      .update(bodyStr)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(sigBuf, expBuf);
  }
}
