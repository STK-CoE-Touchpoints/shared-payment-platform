/**
 * PaymentScreenNative
 *
 * Pantalla de pago para aplicaciones React Native.
 * Consume @shared-payment-platform/payment-sdk internamente.
 *
 * Uso básico:
 *   import { PaymentScreenNative } from '@shared-payment-platform/payment-ui-native';
 *
 *   function App() {
 *     return (
 *       <PaymentScreenNative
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
  View,
  Text,
  TextInput,
  Button,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {
  processPayment,
  validatePaymentAmount,
  type PaymentResponse,
} from '@shared-payment-platform/payment-sdk';

// ─── Props ────────────────────────────────────────────────────────────────────

export interface PaymentScreenNativeProps {
  currency?: string;
  cardHolder?: string;
  onSuccess?: (result: PaymentResponse) => void;
  onError?: (result: PaymentResponse) => void;
}

// ─── Componente ──────────────────────────────────────────────────────────────

export function PaymentScreenNative({
  currency = 'MXN',
  cardHolder = 'Demo User',
  onSuccess,
  onError,
}: PaymentScreenNativeProps) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PaymentResponse | null>(null);
  const [inputError, setInputError] = useState('');

  function handleChange(text: string) {
    // Solo permitir dígitos y un punto decimal
    setAmount(text.replace(/[^0-9.]/g, ''));
    setInputError('');
    setResult(null);
  }

  async function handlePay() {
    const parsed = parseFloat(amount);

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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Realizar Pago</Text>

      {/* Campo de monto */}
      <Text style={styles.label}>Monto ({currency})</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. 250.00"
        placeholderTextColor="#aaa"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={handleChange}
        editable={!loading}
        returnKeyType="done"
      />
      {inputError !== '' && (
        <Text style={styles.errorText}>{inputError}</Text>
      )}

      {/* Loading o botón */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6c63ff" />
          <Text style={styles.loadingText}>Procesando…</Text>
        </View>
      ) : (
        <Button
          title="Pagar"
          color="#6c63ff"
          onPress={handlePay}
          disabled={amount.trim() === ''}
        />
      )}

      {/* Resultado */}
      {result && (
        <View
          style={[
            styles.result,
            result.status === 'success' ? styles.resultSuccess : styles.resultError,
          ]}
        >
          <Text style={styles.resultTitle}>
            {result.status === 'success' ? '✓ Éxito' : '✗ Error'}
          </Text>
          <Text style={styles.resultMessage}>{result.message}</Text>
          {result.transactionId && (
            <Text style={styles.transactionId}>ID: {result.transactionId}</Text>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Estilos ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#d0d7de',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1a1a2e',
    backgroundColor: '#fafafa',
    marginBottom: 4,
  },
  errorText: {
    color: '#e53e3e',
    fontSize: 13,
    marginBottom: 12,
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#6c63ff',
    fontSize: 14,
  },
  result: {
    marginTop: 24,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1.5,
  },
  resultSuccess: {
    backgroundColor: '#f0fff4',
    borderColor: '#38a169',
  },
  resultError: {
    backgroundColor: '#fff5f5',
    borderColor: '#e53e3e',
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  resultMessage: {
    fontSize: 14,
    color: '#333',
  },
  transactionId: {
    marginTop: 6,
    fontSize: 12,
    color: '#666',
  },
});
