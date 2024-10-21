import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import checker from 'vite-plugin-checker';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: 'build'
  },
  server: {
    port: 8080
  },
  plugins: [vue(),
    checker({
      typescript: false,
      vueTsc: false,
      eslint: {
        lintCommand: 'eslint --ext .js,.vue src'
      }
    }),
  ],
  resolve: {
    extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
    alias: [
      {
        find: '@',
        replacement: resolve(__dirname, './src')
      }
    ]
  }
});
