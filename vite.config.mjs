import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const boardApiTarget =
    process.env.VITE_BOARD_API_TARGET ||
    env.VITE_BOARD_API_TARGET ||
    'http://localhost:3000';

  return {
    build: {
      outDir: 'build'
    },
    server: {
      port: 8080,
      proxy: {
        '/board-api': {
          target: boardApiTarget,
          changeOrigin: true,
          rewrite: path => path.replace(/^\/board-api/, '/api'),
          headers: { 'Accept-Encoding': 'identity', compress: 'no-compress' }
        },
        '/socket.io': {
          target: boardApiTarget,
          changeOrigin: true,
          ws: true
        }
      }
    },
    plugins: [
      vue({
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('chat-')
          }
        }
      })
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
  };
});
