import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { dirname, resolve } from 'path';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { localDevelopmentLogin } from './scripts/local-development-login';
import { createDevelopmentLogger } from './scripts/development-logger';

const require = createRequire(import.meta.url);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const yuiLocalPath = process.env.YUI_LOCAL_PATH || env.YUI_LOCAL_PATH;
  const yuiEntryPath = yuiLocalPath
    ? resolve(yuiLocalPath, 'dist/sep-yui.mjs')
    : resolve(dirname(require.resolve('@pksep/yui')), 'sep-yui.mjs');

  // Bun lockfile и сборка YUI вместе определяют кэш: локальные иконки могут
  // измениться без новой версии пакета и без изменения lockfile.
  const dependencyCacheKey = createHash('sha256')
    .update(readFileSync(resolve(__dirname, 'bun.lock')))
    .update(readFileSync(yuiEntryPath))
    .digest('hex')
    .slice(0, 16);
  const boardProxyTarget =
    process.env.BOARD_PROXY_TARGET ||
    env.BOARD_PROXY_TARGET ||
    process.env.VITE_BOARD_API_TARGET ||
    env.VITE_BOARD_API_TARGET ||
    'http://localhost:3000';
  const rewriteBoardApiToLocal = env.BOARD_PROXY_REWRITE_TO_API !== 'false';
  const knowledgeBaseProxyTarget =
    process.env.KNOWLEDGE_BASE_PROXY_TARGET ||
    env.KNOWLEDGE_BASE_PROXY_TARGET ||
    'http://localhost:3003';
  const knowledgeBaseCollaborationProxyTarget =
    process.env.KNOWLEDGE_BASE_COLLABORATION_PROXY_TARGET ||
    env.KNOWLEDGE_BASE_COLLABORATION_PROXY_TARGET ||
    'ws://localhost:3004';
  const yuiAliases = yuiLocalPath
    ? [
        {
          find: /^@pksep\/yui\/styles$/,
          replacement: resolve(yuiLocalPath, 'dist/style.css')
        },
        {
          find: /^@pksep\/yui$/,
          replacement: yuiEntryPath
        }
      ]
    : [];
  const devErpTarget = env.BOARD_DEV_ERP_TARGET || 'https://dev.pksep.ru';
  const devAuthBody = JSON.stringify({
    tabel: env.BOARD_DEV_AUTH_TABEL,
    password: env.BOARD_DEV_AUTH_PASSWORD,
    saveSession: true
  });

  return {
    cacheDir: resolve(__dirname, 'node_modules/.vite', dependencyCacheKey),
    customLogger: createDevelopmentLogger(mode),
    build: {
      outDir: 'build',
      commonjsOptions: {
        include: [
          /node_modules/,
          /zod-shared[\\/]dist/,
          /crm-contracts[\\/]dist/
        ]
      }
    },
    server: {
      host: 'localhost',
      port: 8080,
      strictPort: true,
      proxy: {
        '/crm-api': {
          target:
            process.env.CRM_PROXY_TARGET ||
            env.CRM_PROXY_TARGET ||
            'http://127.0.0.1:3015',
          changeOrigin: true
        },
        '/board-api': {
          target: boardProxyTarget,
          changeOrigin: true,
          ws: true,
          rewrite: path =>
            rewriteBoardApiToLocal
              ? path.replace(/^\/board-api/, '/api')
              : path,
          headers: { 'Accept-Encoding': 'identity', compress: 'no-compress' }
        },
        '/dev-erp-api': {
          target: devErpTarget,
          changeOrigin: true,
          // WebKit отклоняет lz-string до загрузки настроек пользователя.
          headers: { compress: 'no-compress' },
          rewrite: path => path.replace(/^\/dev-erp-api(?:\/api)?/, '/api'),
          configure(proxy) {
            proxy.on('proxyReq', (proxyRequest, request) => {
              const isDevLogin =
                request.method === 'POST' &&
                request.url?.endsWith('/auth/login');

              if (
                !isDevLogin ||
                !env.BOARD_DEV_AUTH_TABEL ||
                !env.BOARD_DEV_AUTH_PASSWORD
              ) {
                return;
              }

              proxyRequest.setHeader('Content-Type', 'application/json');
              proxyRequest.setHeader(
                'Content-Length',
                Buffer.byteLength(devAuthBody)
              );
              proxyRequest.write(devAuthBody);
            });
          }
        },
        '/calendar-api': {
          target: 'http://localhost:3002',
          changeOrigin: true,
          rewrite: path => path.replace(/^\/calendar-api/, '/api'),
          headers: { 'Accept-Encoding': 'identity', compress: 'no-compress' }
        },
        '/knowledge-base-api': {
          target: knowledgeBaseProxyTarget,
          changeOrigin: true,
          ws: true,
          rewrite: path => path.replace(/^\/knowledge-base-api/, '/api'),
          headers: { 'Accept-Encoding': 'identity', compress: 'no-compress' }
        },
        '/knowledge-base-collaboration': {
          target: knowledgeBaseCollaborationProxyTarget,
          changeOrigin: true,
          ws: true,
          rewrite: path =>
            path.replace(/^\/knowledge-base-collaboration/, '') || '/'
        },
        '/socket.io': {
          target: boardProxyTarget,
          changeOrigin: true,
          ws: true
        }
      }
    },
    plugins: [
      {
        name: 'erp-release-version',
        transformIndexHtml() {
          const snapshot = resolve(__dirname, 'release/production.json');
          if (!existsSync(snapshot)) return [];

          const { version } = JSON.parse(readFileSync(snapshot, 'utf8'));
          return [{ tag: 'meta', attrs: { name: 'erp-release', content: version }, injectTo: 'head' }];
        }
      },
      localDevelopmentLogin({
        enabled: env.VITE_BOARD_LOCAL_AUTO_LOGIN === 'true',
        erpTarget: devErpTarget,
        tabel: env.BOARD_LOCAL_AUTH_TABEL,
        password: env.BOARD_LOCAL_AUTH_PASSWORD
      }),
      vue({
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('chat-')
          }
        }
      })
    ],
    resolve: {
      dedupe: ['vue', '@pksep/yui'],
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
      alias: [
        ...yuiAliases,
        {
          find: '@',
          replacement: resolve(__dirname, './src')
        }
      ]
    }
  };
});
