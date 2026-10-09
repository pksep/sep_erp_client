import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['vue', '@pksep/yui'],
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue']
  },
  test: {
    server: {
      deps: {
        inline: ['@pksep/crm-client', '@pksep/erp-widgets', 'grid-layout-plus']
      }
    },
    environment: 'jsdom',
    setupFiles: ['crm-test/setup.ts'],
    include: ['crm-test/**/*.spec.ts'],
    maxWorkers: 1,
    minWorkers: 1,
    testTimeout: 10000
  }
});
