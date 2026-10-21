/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN?: string;
  readonly VITE_DEV_EXTERNAL_SERVICES_ENABLED?: string;
  readonly VITE_BOARD_SERVICE_ENABLED?: string;
  readonly VITE_FILE_SERVICE_ENABLED?: string;
  readonly VITE_CALENDAR_SERVICE_ENABLED?: string;
  readonly VITE_KNOWLEDGE_BASE_SERVICE_ENABLED?: string;
  readonly VITE_BOARD_DEV_AUTH_ENABLED?: string;
  readonly VITE_BOARD_SERVICE_URL?: string;
  readonly VITE_BOARD_SOCKET_PATH?: string;
  readonly VITE_CALENDAR_BOARD_TASK_CREATION_ENABLED?: string;
  readonly VITE_CALENDAR_SERVICE_URL?: string;
  readonly VITE_CALENDAR_SOCKET_PATH?: string;
  readonly VITE_KNOWLEDGE_BASE_SOCKET_PATH?: string;
  readonly VITE_KNOWLEDGE_BASE_COLLABORATION_URL?: string;
  readonly VITE_NOTIFICATION_SERVICE_ENABLED?: string;
  readonly VITE_NOTIFICATION_SERVICE_URL?: string;
  readonly VITE_PATH_TO_DOCUMENTATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
