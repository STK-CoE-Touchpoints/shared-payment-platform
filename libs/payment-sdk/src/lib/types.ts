// Tipos del SDK de pagos

export interface PaymentPayload {
  amount: number;
  currency: string;
  cardHolder: string;
}

export interface PaymentResponse {
  status: 'success' | 'failed';
  transactionId?: string;
  message: string;
}
