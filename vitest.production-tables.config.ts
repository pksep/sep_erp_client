import base from './vitest.crm.config';
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

/** Isolates Vue runtimes used by YUI while checking real production table cells. */
export default defineConfig({
  ...base,
  resolve: {
    ...base.resolve,
    alias: {
      ...base.resolve?.alias,
      vue: fileURLToPath(
        new URL('./node_modules/vue/dist/vue.esm-bundler.js', import.meta.url)
      ),
      ...Object.fromEntries(
        ['runtime-core', 'runtime-dom', 'reactivity', 'shared'].map(name => [
          `@vue/${name}`,
          fileURLToPath(
            new URL(
              `./node_modules/@vue/${name}/dist/${name}.esm-bundler.js`,
              import.meta.url
            )
          )
        ])
      ),
      '@vue/test-utils': fileURLToPath(
        new URL(
          './node_modules/@vue/test-utils/dist/vue-test-utils.esm-bundler.mjs',
          import.meta.url
        )
      )
    }
  },
  test: {
    ...base.test,
    include: [
      'production-test/**/*.spec.ts',
      'crm-test/online-board-orders-modal.spec.ts'
    ],
    server: {
      deps: {
        inline: [
          '@pksep/erp-widgets',
          '@pksep/yui',
          'pinia',
          'vue-demi',
          'vue-router',
          'grid-layout-plus',
          /vue-test-utils/
        ]
      }
    }
  }
});
