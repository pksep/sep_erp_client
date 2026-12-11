import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __APP_BUILD_VERSION__: JSON.stringify('current-build') },
  test: {
    environment: 'jsdom',
    include: ['src/utils/build-version.spec.ts']
  }
});
