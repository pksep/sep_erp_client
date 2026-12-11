import { defineConfig } from 'vitest/config';
import base from './vitest.crm.config';

export default defineConfig({
  ...base,
  test: { ...base.test, setupFiles: [], include: ['release-test/**/*.spec.ts'] }
});
