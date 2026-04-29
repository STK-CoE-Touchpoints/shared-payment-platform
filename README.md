# shared-payment-platform

Monorepo Nx con librerías compartidas de pagos, diseñado para ser consumido desde otros repositorios mediante **Git Submodules**.

Parte de [github.com/STK-CoE-Touchpoints](https://github.com/STK-CoE-Touchpoints)

> **Demo técnica** — la lógica de pagos es simulada. No se conecta a ninguna pasarela real.

---

## Contenido del repositorio

```
shared-payment-platform/
├── libs/
│   ├── payment-sdk/          # Lógica de pagos (TypeScript puro, sin UI)
│   ├── payment-ui-web/       # Componente React Web
│   └── payment-ui-native/    # Componente React Native
├── nx.json
├── tsconfig.base.json
└── package.json
```

### `payment-sdk`

Librería de lógica pura sin dependencias de UI.

| Export                  | Descripción                                      |
|-------------------------|--------------------------------------------------|
| `validatePaymentAmount` | Valida que el monto sea un número mayor a 0      |
| `processPayment`        | Simula un pago con delay de 1 s (async)          |
| `PaymentPayload`        | Tipo del payload de entrada                      |
| `PaymentResponse`       | Tipo de la respuesta (`status`, `transactionId`) |

### `payment-ui-web`

Componente React para apps web.

| Export              | Descripción                           |
|---------------------|---------------------------------------|
| `PaymentFormWeb`    | Formulario con input, botón y resultado |
| `PaymentFormWebProps` | Tipo de las props del componente    |

### `payment-ui-native`

Componente React Native para apps móviles.

| Export                    | Descripción                              |
|---------------------------|------------------------------------------|
| `PaymentScreenNative`     | Pantalla con TextInput, Button y resultado |
| `PaymentScreenNativeProps` | Tipo de las props del componente        |

---

## Instalar dependencias

```bash
# Clona el repo (o agrégalo como submodule desde un repo consumidor)
cd shared-payment-platform
npm install
```

---

## Correr tests

```bash
# Todos los proyectos
npx nx run-many --target=test --all

# Solo el SDK
npx nx test payment-sdk

# Solo la UI Web
npx nx test payment-ui-web
```

---

## Builds

```bash
# Construir todas las librerías
npx nx run-many --target=build --all

# Construir individualmente
npx nx build payment-sdk
npx nx build payment-ui-web
npx nx build payment-ui-native
```

---

## Consumir desde otro repositorio via Git Submodules

### 1. Agregar este repo como submodule

Desde el repositorio consumidor:

```bash
git submodule add https://github.com/STK-CoE-Touchpoints/shared-payment-platform.git shared-payment-platform
git submodule update --init --recursive
```

### 2. Clonar un repo que ya tiene el submodule configurado

```bash
git clone --recurse-submodules https://github.com/STK-CoE-Touchpoints/web-payment-demo.git

# O si ya clonaste sin submodules:
git submodule update --init --recursive
```

### 3. Actualizar el submodule a la última versión

```bash
git submodule update --remote shared-payment-platform
git add shared-payment-platform
git commit -m "chore: update shared-payment-platform submodule"
```

---

## Configuración en el repo consumidor

### `tsconfig.json` — agregar paths aliases

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@shared-payment-platform/payment-sdk": [
        "./shared-payment-platform/libs/payment-sdk/src/index.ts"
      ],
      "@shared-payment-platform/payment-ui-web": [
        "./shared-payment-platform/libs/payment-ui-web/src/index.ts"
      ],
      "@shared-payment-platform/payment-ui-native": [
        "./shared-payment-platform/libs/payment-ui-native/src/index.ts"
      ]
    }
  }
}
```

> Si usas Webpack, Vite o Metro, también debes configurar el alias del bundler.
> Ver ejemplos en los archivos de configuración de cada proyecto consumidor.

---

## Ejemplos de imports desde un repo externo

### SDK (funciones de lógica)

```ts
import {
  validatePaymentAmount,
  processPayment,
  type PaymentPayload,
  type PaymentResponse,
} from '@shared-payment-platform/payment-sdk';

// Validar monto
const isValid = validatePaymentAmount(250); // true

// Procesar pago
const response = await processPayment({
  amount: 250,
  currency: 'MXN',
  cardHolder: 'Juan Pérez',
});

if (response.status === 'success') {
  console.log('Transacción:', response.transactionId);
} else {
  console.error('Error:', response.message);
}
```

### Componente Web (React)

```tsx
import { PaymentFormWeb } from '@shared-payment-platform/payment-ui-web';

function CheckoutPage() {
  return (
    <PaymentFormWeb
      currency="MXN"
      cardHolder="Juan Pérez"
      onSuccess={(res) => console.log('ID:', res.transactionId)}
      onError={(res) => alert(res.message)}
    />
  );
}
```

### Componente Native (React Native)

```tsx
import { PaymentScreenNative } from '@shared-payment-platform/payment-ui-native';

function PaymentScreen() {
  return (
    <PaymentScreenNative
      currency="USD"
      cardHolder="Jane Doe"
      onSuccess={(res) => console.log('ID:', res.transactionId)}
      onError={(res) => console.error(res.message)}
    />
  );
}
```

---

## Estructura recomendada para repos consumidores

```
mi-app-web/                          mi-app-native/
├── shared-payment-platform/  ←─┐    ├── shared-payment-platform/  ←─┐
│   └── (submodule)            │    │   └── (submodule)            │
├── src/                       │    ├── src/                       │
│   └── pages/                 │    │   └── screens/               │
│       └── Checkout.tsx       │    │       └── PaymentScreen.tsx  │
├── tsconfig.json  ← paths ────┘    ├── tsconfig.json ← paths ────┘
└── package.json                    └── package.json
```

Cada repo consumidor instala sus propias dependencias (`react`, `react-native`, etc.).
El submodule solo aporta el código fuente TypeScript.

---

## Limitaciones de consumir via Git Submodules

| Limitación | Detalle |
|---|---|
| **Sin resolución automática de dependencias** | El repo consumidor debe declarar `react`, `react-native`, etc. en su propio `package.json` |
| **Paths aliases manuales** | Cada bundler (Webpack, Vite, Metro) requiere su propia configuración de alias |
| **Versión fija al commit** | El submodule apunta a un commit específico; actualizar requiere un paso explícito (`git submodule update --remote`) |
| **Sin tree-shaking automático** | Al importar desde `src/index.ts` directamente, el bundler del consumidor hace el tree-shaking |
| **No hay build previo requerido** | Se consume el fuente TypeScript directamente — el consumidor es responsable de compilar |
| **Conflictos de versiones** | Si dos consumidores necesitan versiones distintas del SDK, cada uno mantiene su propio puntero de commit |

---

## Configuración por bundler

### Vite (`vite.config.ts`)

```ts
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@shared-payment-platform/payment-sdk':
        path.resolve(__dirname, './shared-payment-platform/libs/payment-sdk/src/index.ts'),
      '@shared-payment-platform/payment-ui-web':
        path.resolve(__dirname, './shared-payment-platform/libs/payment-ui-web/src/index.ts'),
    },
  },
});
```

### Webpack (`webpack.config.js`)

```js
const path = require('path');

module.exports = {
  resolve: {
    alias: {
      '@shared-payment-platform/payment-sdk':
        path.resolve(__dirname, './shared-payment-platform/libs/payment-sdk/src/index.ts'),
      '@shared-payment-platform/payment-ui-web':
        path.resolve(__dirname, './shared-payment-platform/libs/payment-ui-web/src/index.ts'),
    },
  },
};
```

### Metro / React Native (`metro.config.js`)

```js
const path = require('path');
const { getDefaultConfig } = require('@react-native/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
  '@shared-payment-platform/payment-sdk':
    path.resolve(__dirname, './shared-payment-platform/libs/payment-sdk/src'),
  '@shared-payment-platform/payment-ui-native':
    path.resolve(__dirname, './shared-payment-platform/libs/payment-ui-native/src'),
};

// Permitir que Metro resuelva archivos fuera del directorio raíz
config.watchFolders = [
  path.resolve(__dirname, './shared-payment-platform'),
];

module.exports = config;
```
