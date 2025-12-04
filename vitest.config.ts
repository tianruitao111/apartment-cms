import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    include: ['**/__tests__/**/*.{ts,tsx}', '**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', 'backend'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['node_modules', 'dist', 'tests', '*.config.{ts,js}', 'src/types/**/*.ts'],
      reporter: ['text', 'json', 'html'],
    },
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
    globals: true,
    deps: {
      inline: ['@testing-library/react'],
    },
  },
});
