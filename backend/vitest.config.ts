import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/tests/setup.ts'],
    // Ensure tests exit automatically without waiting for user input
    watch: false,
    reporters: ['verbose'],
  },
  resolve: {
    alias: {
      '@': './src',
    },
  },
}); 