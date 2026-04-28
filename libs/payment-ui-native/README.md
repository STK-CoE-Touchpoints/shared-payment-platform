# payment-ui-native

Componente React Native para procesar pagos simulados.  
Parte del monorepo `shared-payment-platform`.

## Instalación (vía Git Submodule)

```bash
git submodule add <url-del-repo> shared-payment-platform
```

Agrega el alias en el `tsconfig.json` del repo consumidor:

```json
{
  "compilerOptions": {
    "paths": {
      "@shared-payment-platform/payment-ui-native": [
        "./shared-payment-platform/libs/payment-ui-native/src/index.ts"
      ],
      "@shared-payment-platform/payment-sdk": [
        "./shared-payment-platform/libs/payment-sdk/src/index.ts"
      ]
    }
  }
}
```

## Uso básico

```tsx
import { PaymentScreenNative } from '@shared-payment-platform/payment-ui-native';

function App() {
  return (
    <PaymentScreenNative
      currency="MXN"
      cardHolder="Juan Pérez"
      onSuccess={(res) => console.log('ID:', res.transactionId)}
      onError={(res) => console.error('Error:', res.message)}
    />
  );
}
```

## Props

| Prop         | Tipo                                | Default       | Descripción                     |
|--------------|-------------------------------------|---------------|---------------------------------|
| `currency`   | `string`                            | `"MXN"`       | Código ISO 4217 de la moneda    |
| `cardHolder` | `string`                            | `"Demo User"` | Nombre del titular (simulado)   |
| `onSuccess`  | `(result: PaymentResponse) => void` | —             | Callback al procesar con éxito  |
| `onError`    | `(result: PaymentResponse) => void` | —             | Callback al recibir un error    |

## Componentes nativos utilizados

| Componente        | Uso                                      |
|-------------------|------------------------------------------|
| `View`            | Contenedor principal y sección resultado |
| `Text`            | Títulos, labels, mensajes de resultado   |
| `TextInput`       | Captura del monto (`keyboardType="decimal-pad"`) |
| `Button`          | Botón "Pagar" (deshabilitado si el campo está vacío) |
| `ActivityIndicator` | Indicador de carga mientras se procesa el pago |

## Comportamiento

1. El usuario ingresa un monto y presiona **Pagar**.
2. El componente valida que el monto sea mayor a 0.
3. Muestra un `ActivityIndicator` mientras espera (~1 s).
4. Muestra un mensaje de éxito con el `transactionId`, o un mensaje de error.

## Dependencias

- `react` >= 18
- `react-native` >= 0.73
- `@shared-payment-platform/payment-sdk` (incluido en el monorepo)
