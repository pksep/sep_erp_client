/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BOARD_API_TARGET?: string;
  readonly VITE_BOARD_SOCKET_URL?: string;
  readonly VITE_NOTIFICATION_SERVICE_ENABLED?: string;
  readonly VITE_NOTIFICATION_SERVICE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
