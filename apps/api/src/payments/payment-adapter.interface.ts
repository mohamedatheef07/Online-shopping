export interface ProcessPaymentInput {
  orderId: string;
  amount: number;
  currency: string;
  method: string;
  metadata?: Record<string, any>;
}

export interface ProcessPaymentResult {
  success: boolean;
  provider: string;
  providerReference: string;
  status: 'PENDING' | 'PAID' | 'FAILED';
  metadata?: Record<string, any>;
}

export interface PaymentAdapter {
  providerName: string;
  createPaymentIntent(input: ProcessPaymentInput): Promise<ProcessPaymentResult>;
  verifyWebhook(payload: any, signature?: string): Promise<boolean>;
}
