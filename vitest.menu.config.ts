import base from './vitest.production-tables.config';
import { defineConfig } from 'vitest/config';

/** Проверяет меню без загрузки интеграций CRM и регистрации всей библиотеки YUI. */
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    setupFiles: [],
    include: ['src/components/Menu{Left,Section}.spec.ts'],
    server: {
      deps: {
        inline: [...(base.test?.server?.deps?.inline ?? []), 'vue-router']
      }
    }
  }
});
