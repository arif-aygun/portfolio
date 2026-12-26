import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '') } },
    // tsconfig keeps "jsx": "react-jsx", so JSX compiles with the automatic runtime.
    test: { include: ['tests/tailored/**/*.test.{ts,tsx}'], environment: 'node' },
});
