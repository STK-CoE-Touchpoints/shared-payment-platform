import { PaymentPayload, PaymentResponse } from './types';
import { validatePaymentAmount } from './validate';

// Simula un delay de red de 1 segundo
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Genera un ID de transacción simulado
function generateTransactionId(): string {
  return 'TXN-' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

// Procesa un pago de forma simulada (sin conexión real)
export async function processPayment(
  payload: PaymentPayload
): Promise<PaymentResponse> {
  // 1. Validar monto
  if (!validatePaymentAmount(payload.amount)) {
    return {
      status: 'failed',
      message: 'El monto debe ser mayor a 0.',
    };
  }

  // 2. Simular delay de red
  await delay(1000);

  // 3. Respuesta exitosa
  return {
    status: 'success',
    transactionId: generateTransactionId(),
    message: `Pago de $${payload.amount.toFixed(2)} ${payload.currency} procesado correctamente.`,
  };
}
