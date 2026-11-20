import base from './vitest.crm.config';
import { defineConfig } from 'vitest/config';

/** Проверяет фоновую активность без зависимостей экранов и дизайн-системы. */
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    setupFiles: [],
    include: ['activity-test/**/*.spec.ts']
  }
});
