import { AppError } from '../middleware/errorHandler';

export type PaymentGatewayOutcome = 'SUCCESS' | 'FAILED' | 'PENDING' | 'CANCELLED';

export interface InitiatePaymentParams {
  userId: string;
  courseId: string;
  amount: number;
  currency?: string;
  courseTitle: string;
}

export interface PaymentGatewayResponse {
  transactionRef: string;
  status: PaymentGatewayOutcome;
  gatewayResponseCode: string;
  gatewayMessage: string;
  processedAt: string;
}

/**
 * Payment Gateway Service Abstraction
 * Supports both simulated Demo Gateway and external payment rails (Stripe / Razorpay / PayPal).
 */
export interface IPaymentGateway {
  initiatePayment(params: InitiatePaymentParams): Promise<{ transactionRef: string; checkoutUrl?: string }>;
  processDemoPayment(transactionRef: string, outcome: PaymentGatewayOutcome): Promise<PaymentGatewayResponse>;
  verifyTransaction(transactionRef: string): Promise<PaymentGatewayResponse>;
}

/**
 * Demo Payment Gateway Provider
 * Clearly labeled simulated sandbox environment that never takes real payment credentials.
 */
export class DemoPaymentGateway implements IPaymentGateway {
  private transactions: Map<string, { status: PaymentGatewayOutcome; amount: number; courseId: string; userId: string; createdAt: string }> = new Map();

  async initiatePayment(params: InitiatePaymentParams): Promise<{ transactionRef: string; checkoutUrl?: string }> {
    const transactionRef = `DEMO_TXN_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    this.transactions.set(transactionRef, {
      status: 'PENDING',
      amount: params.amount,
      courseId: params.courseId,
      userId: params.userId,
      createdAt: new Date().toISOString(),
    });

    return {
      transactionRef,
      checkoutUrl: `/payment/demo-checkout?ref=${transactionRef}`,
    };
  }

  async processDemoPayment(transactionRef: string, outcome: PaymentGatewayOutcome): Promise<PaymentGatewayResponse> {
    const existing = this.transactions.get(transactionRef);
    if (!existing) {
      throw new AppError(`Transaction reference ${transactionRef} not recognized by payment gateway.`, 404, 'TRANSACTION_NOT_FOUND');
    }
    existing.status = outcome;
    this.transactions.set(transactionRef, existing);

    const messageMap: Record<PaymentGatewayOutcome, string> = {
      SUCCESS: 'Demo payment settled successfully in sandbox protocol.',
      FAILED: 'Demo payment rejected: Simulated insufficient balance or card decline.',
      PENDING: 'Demo payment held in settlement queue: Pending bank confirmation.',
      CANCELLED: 'Demo payment cancelled by student before finalization.',
    };

    return {
      transactionRef,
      status: outcome,
      gatewayResponseCode: outcome === 'SUCCESS' ? 'NEXUS_DEMO_200' : outcome === 'PENDING' ? 'NEXUS_DEMO_202' : 'NEXUS_DEMO_400',
      gatewayMessage: messageMap[outcome],
      processedAt: new Date().toISOString(),
    };
  }

  async verifyTransaction(transactionRef: string): Promise<PaymentGatewayResponse> {
    const existing = this.transactions.get(transactionRef);
    if (!existing) {
      throw new AppError(`Transaction reference ${transactionRef} not recognized by payment gateway.`, 404, 'TRANSACTION_NOT_FOUND');
    }

    return {
      transactionRef,
      status: existing.status,
      gatewayResponseCode: existing.status === 'SUCCESS' ? 'NEXUS_DEMO_200' : 'NEXUS_DEMO_PENDING',
      gatewayMessage: `Transaction status confirmed as ${existing.status}`,
      processedAt: new Date().toISOString(),
    };
  }
}

// Default exported singleton provider instance
export const defaultPaymentGateway = new DemoPaymentGateway();
