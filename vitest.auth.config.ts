import base from './vitest.production-tables.config';
import { defineConfig } from 'vitest/config';

/** Checks the real header against isolated session failures and late responses. */
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    setupFiles: [],
    include: ['auth-test/**/*.spec.ts']
  }
});
