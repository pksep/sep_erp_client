/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NOTIFICATION_SERVICE_ENABLED?: string;
  readonly VITE_NOTIFICATION_SERVICE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
