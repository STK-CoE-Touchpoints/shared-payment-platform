/**
 * PaymentFormWeb
 *
 * Componente React para procesar pagos simulados en aplicaciones Web.
 * Consume @shared-payment-platform/payment-sdk internamente.
 *
 * Uso básico:
 *   import { PaymentFormWeb } from '@shared-payment-platform/payment-ui-web';
 *
 *   function App() {
 *     return (
 *       <PaymentFormWeb
 *         currency="MXN"
 *         cardHolder="Juan Pérez"
 *         onSuccess={(res) => console.log('Transacción:', res.transactionId)}
 *         onError={(res) => console.error('Error:', res.message)}
 *       />
 *     );
 *   }
 */

import React, { useState } from 'react';
import {
  processPayment,
  validatePaymentAmount,
  type PaymentResponse,
} from '@shared-payment-platform/payment-sdk';

// ─── Estilos inline ───────────────────────────────────────────────────────────
const styles = {
  container: {
    maxWidth: 400,
    margin: '40px auto',
    padding: '32px 24px',
    borderRadius: 12,
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    background: '#fff',
  } as React.CSSProperties,

  title: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 20,
    color: '#1a1a2e',
  } as React.CSSProperties,

  label: {
    display: 'block',
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 6,
    color: '#444',
  } as React.CSSProperties,

  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: 16,
    borderRadius: 8,
    border: '1.5px solid #d0d7de',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  button: {
    marginTop: 20,
    width: '100%',
    padding: '12px 0',
    fontSize: 16,
    fontWeight: 700,
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    background: '#6c63fc',
    color: '#fff',
  } as React.CSSProperties,

  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  } as React.CSSProperties,

  success: {
    marginTop: 20,
    padding: '14px 16px',
    borderRadius: 8,
    background: '#f0fff4',
    border: '1.5px solid #38a169',
    color: '#276749',
    fontSize: 14,
  } as React.CSSProperties,

  error: {
    marginTop: 20,
    padding: '14px 16px',
    borderRadius: 8,
    background: '#fff5f5',
    border: '1.5px solid #e53e3e',
    color: '#9b2c2c',
    fontSize: 14,
  } as React.CSSProperties,

  txId: {
    marginTop: 4,
    fontSize: 12,
    opacity: 0.75,
  } as React.CSSProperties,
};

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PaymentFormWebProps {
  currency?: string;
  cardHolder?: string;
  onSuccess?: (result: PaymentResponse) => void;
  onError?: (result: PaymentResponse) => void;
}

// ─── Componente ──────────────────────────────────────────────────────────────

export function PaymentFormWeb({
  currency = 'MXN',
  cardHolder = 'Demo User',
  onSuccess,
  onError,
}: PaymentFormWebProps) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PaymentResponse | null>(null);
  const [inputError, setInputError] = useState('');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAmount(e.target.value);
    setInputError('');
    setResult(null);
  }

  async function handlePay() {
    const parsed = parseFloat(amount);

    // Validar antes de llamar al SDK
    if (!validatePaymentAmount(parsed)) {
      setInputError('El monto debe ser un número mayor a 0.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await processPayment({ amount: parsed, currency, cardHolder });
      setResult(response);

      if (response.status === 'success') {
        onSuccess?.(response);
      } else {
        onError?.(response);
      }
    } catch {
      setInputError('Error inesperado al procesar el pago. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  }

  const isDisabled = loading || amount.trim() === '';

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Realizar Pago</h2>

      {/* Campo de monto */}
      <label htmlFor="pay-amount" style={styles.label}>
        Monto ({currency})
      </label>
      <input
        id="pay-amount"
        type="number"
        placeholder="Ej. 250.00"
        value={amount}
        onChange={handleChange}
        disabled={loading}
        style={styles.input}
      />
      {inputError && (
        <p role="alert" style={{ color: '#e53e3e', fontSize: 13, marginTop: 6 }}>
          {inputError}
        </p>
      )}

      {/* Botón pagar */}
      <button
        onClick={handlePay}
        disabled={isDisabled}
        style={{ ...styles.button, ...(isDisabled ? styles.buttonDisabled : {}) }}
      >
        {loading ? 'Procesando…' : 'Pagar Ahora :)'}
      </button>

      {/* Resultado */}
      {result && (
        <div
          role="status"
          aria-live="polite"
          style={result.status === 'success' ? styles.success : styles.error}
        >
          <strong>{result.status === 'success' ? '✓ Éxito' : '✗ Error'}</strong>
          <p style={{ margin: '4px 0 0' }}>{result.message}</p>
          {result.transactionId && (
            <p style={styles.txId}>ID: {result.transactionId}</p>
          )}
        </div>
      )}
    </div>
  );
}
