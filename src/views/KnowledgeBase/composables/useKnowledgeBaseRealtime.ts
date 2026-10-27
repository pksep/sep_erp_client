import { HocuspocusProvider } from '@hocuspocus/provider';
import { io, Socket } from 'socket.io-client';
import { telemetryError } from '@/telemetry/otel-logs';
import { shallowRef } from 'vue';
import knowledgeBaseApi from '@/utils/api/knowledge-base-api';
import { IS_KNOWLEDGE_BASE_SERVICE_ENABLED } from '@/utils/development-services';
import type { IKnowledgeBaseRealtimeSession } from '@/utils/api/interface/knowledge-base-api.interface';
import type {
  IKnowledgeBaseCollaborationConnection,
  IKnowledgeBaseContentUpdatedEvent,
  IKnowledgeBaseFavoriteChangedEvent,
  IKnowledgeBaseTreeChangedEvent
} from '../interface/knowledge-base-realtime.interface';

const KNOWLEDGE_BASE_NAMESPACE = '/knowledge-base';
const KNOWLEDGE_BASE_SOCKET_PATH =
  import.meta.env.VITE_KNOWLEDGE_BASE_SOCKET_PATH?.trim() ||
  '/knowledge-base-api/socket.io';
const COLLABORATION_SYNC_TIMEOUT_MS = 8000;
const REALTIME_SESSION_CACHE_MS = 8 * 60 * 1000;
const COLLABORATION_COLORS = [
  '#77A6FF',
  '#7BC67E',
  '#FF9F66',
  '#B58BFF',
  '#E8739A',
  '#39A8A1'
];

let cachedSession: IKnowledgeBaseRealtimeSession | null = null;
let cachedSessionExpiresAt = 0;

/** Возвращает WebSocket URL текущего окружения или относительного Vite-прокси. */
function getCollaborationUrl(): string {
  // Относительный адрес разворачивается на текущем ERP-host, чтобы production мог использовать один домен.
  const configuredUrl =
    import.meta.env.VITE_KNOWLEDGE_BASE_COLLABORATION_URL?.trim() ||
    '/knowledge-base-collaboration';
  if (/^wss?:\/\//u.test(configuredUrl)) {
    return configuredUrl.replace(/\/+$/, '');
  }

  const url = new URL(configuredUrl, window.location.origin);
  url.protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return url.toString().replace(/\/+$/, '');
}

/** Кэширует короткую сессию, но обновляет её раньше серверного истечения. */
async function getRealtimeSession(): Promise<IKnowledgeBaseRealtimeSession> {
  // Один токен переиспользуется при первичной синхронизации и быстром переключении документов.
  if (cachedSession && Date.now() < cachedSessionExpiresAt) {
    return cachedSession;
  }

  const response = await knowledgeBaseApi.getRealtimeSession();
  if (!response.ok || !response.data?.token) {
    throw new Error('Realtime session is unavailable');
  }

  cachedSession = response.data;
  cachedSessionExpiresAt = Date.now() + REALTIME_SESSION_CACHE_MS;
  return response.data;
}

/** Выбирает стабильный цвет курсора по серверному идентификатору пользователя. */
function getUserColor(userId: number): string {
  // Одинаковый пользователь имеет одинаковый цвет во всех документах текущей сессии.
  return COLLABORATION_COLORS[Math.abs(userId) % COLLABORATION_COLORS.length];
}

/** Создаёт provider и возвращает управление только после получения серверного Yjs-состояния. */
export async function createKnowledgeBaseCollaboration(
  documentId: number
): Promise<IKnowledgeBaseCollaborationConnection> {
  // Явный отказ оставляет штатный fallback редактора без создания provider.
  if (!IS_KNOWLEDGE_BASE_SERVICE_ENABLED) {
    throw new Error('Сервис базы знаний отключён для локальной разработки');
  }

  // Сначала получаем имя пользователя для awareness и первичный токен авторизации.
  const session = await getRealtimeSession();
  let provider: HocuspocusProvider | null = null;

  try {
    await new Promise<void>((resolve, reject) => {
      // Таймаут оставляет пользователю рабочий REST-редактор при недоступном WebSocket.
      const timeoutId = window.setTimeout(() => {
        reject(new Error('Collaboration synchronization timeout'));
      }, COLLABORATION_SYNC_TIMEOUT_MS);

      provider = new HocuspocusProvider({
        url: getCollaborationUrl(),
        name: `document.${documentId}`,
        token: async () => (await getRealtimeSession()).token,
        onSynced: () => {
          window.clearTimeout(timeoutId);
          resolve();
        },
        onAuthenticationFailed: () => {
          // Следующее подключение обязано запросить новый токен, а не повторить отклонённый.
          cachedSession = null;
          cachedSessionExpiresAt = 0;
        }
      });
    });

    if (!provider) throw new Error('Collaboration provider is unavailable');
    return {
      provider,
      options: {
        document: provider.document,
        provider,
        user: {
          id: session.user.id,
          name: session.user.name,
          color: getUserColor(session.user.id)
        }
      }
    };
  } catch (error) {
    // Неуспешный provider не должен продолжать фоновые переподключения после fallback.
    provider?.destroy();
    throw error;
  }
}

/** Управляет лёгким Socket.IO-каналом структуры базы знаний. */
export function useKnowledgeBaseRealtime() {
  const socket = shallowRef<Socket | null>(null);

  /** Подключает страницу к событиям дерева после установки сервисной auth-cookie. */
  function connect(): void {
    // Отключённый сервис не должен создавать фоновый realtime-канал.
    if (!IS_KNOWLEDGE_BASE_SERVICE_ENABLED) return;

    // Повторная проверка health не создаёт второй socket для той же страницы.
    if (socket.value) return;
    socket.value = io(KNOWLEDGE_BASE_NAMESPACE, {
      path: KNOWLEDGE_BASE_SOCKET_PATH,
      withCredentials: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000
    });

    // Сбой подключения фиксируется без URL базы знаний и session cookie.
    socket.value.on('connect_error', error => {
      telemetryError('websocket.connect_error', error, {
        'socket.service': 'knowledge-base'
      });
    });
  }

  /** Подписывает владельца страницы на структурные изменения документов. */
  function onTreeChanged(
    callback: (event: IKnowledgeBaseTreeChangedEvent) => void
  ): void {
    socket.value?.on('tree:changed', callback);
  }

  /** Запрашивает контрольную синхронизацию после первого соединения и каждого reconnect. */
  function onConnected(callback: () => void): void {
    // События, случившиеся во время сетевого разрыва, восстанавливаются лёгким REST-индексом.
    socket.value?.on('connect', callback);
  }

  /** Подписывает владельца страницы только на его персональное избранное. */
  function onFavoriteChanged(
    callback: (event: IKnowledgeBaseFavoriteChangedEvent) => void
  ): void {
    socket.value?.on('favorite:changed', callback);
  }

  /** Подписывает открытую страницу на серверную дату сохранённого текста. */
  function onContentUpdated(
    callback: (event: IKnowledgeBaseContentUpdatedEvent) => void
  ): void {
    socket.value?.on('document:content-updated', callback);
  }

  /** Полностью освобождает socket и зарегистрированные обработчики страницы. */
  function disconnect(): void {
    // removeAllListeners исключает вызовы уже уничтоженного Vue-компонента после reconnect.
    socket.value?.removeAllListeners();
    socket.value?.disconnect();
    socket.value = null;
  }

  return {
    connect,
    disconnect,
    onConnected,
    onTreeChanged,
    onFavoriteChanged,
    onContentUpdated
  };
}
