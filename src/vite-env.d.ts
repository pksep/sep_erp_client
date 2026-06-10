/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_NOTIFICATION_SERVICE_ENABLED?: string;
  readonly VITE_NOTIFICATION_SERVICE_URL?: string;
  readonly VITE_PATH_TO_DOCUMENTATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
