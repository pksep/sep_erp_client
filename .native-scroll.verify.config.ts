import base from './vitest.production-tables.config';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const vueRequire = createRequire(require.resolve('vue/package.json'));
const runtimeRequire = createRequire(vueRequire.resolve('@vue/runtime-dom/package.json'));
export default {
  ...base,
  resolve: {
    ...base.resolve,
    alias: {
      ...base.resolve?.alias,
      ...Object.fromEntries(['runtime-core', 'runtime-dom', 'reactivity', 'shared'].map(name => [
        `@vue/${name}`, runtimeRequire.resolve(`@vue/${name}/dist/${name}.esm-bundler.js`)
      ]))
    }
  }
};
