// Valida que el monto sea un número finito y mayor a 0
export function validatePaymentAmount(amount: number): boolean {
  return typeof amount === 'number' && isFinite(amount) && amount > 0;
}
