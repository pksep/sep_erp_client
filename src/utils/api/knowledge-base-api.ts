import { startPageRequest } from '@/extensions/loader/use-page-loader';
import { IS_KNOWLEDGE_BASE_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  ICreateKnowledgeBaseContentUploadPayload,
  ICreateKnowledgeBaseDocumentPayload,
  IKnowledgeBaseApiResponse,
  IKnowledgeBaseContentUploadTicket,
  IKnowledgeBaseDocument,
  IKnowledgeBaseDocumentList,
  IKnowledgeBaseDocumentListQuery,
  IKnowledgeBaseFavoriteState,
  IKnowledgeBaseHealth,
  IKnowledgeBaseRealtimeSession,
  IMoveKnowledgeBaseDocumentPayload,
  IUpdateKnowledgeBaseDocumentPayload,
  KnowledgeBaseExportFormat
} from './interface/knowledge-base-api.interface';
import { trackedServiceFetch } from '@/utils/api/http-request-telemetry';

const KNOWLEDGE_BASE_URL = (
  import.meta.env.VITE_KNOWLEDGE_BASE_SERVICE_URL || '/knowledge-base-api'
).replace(/\/+$/, '');

interface KnowledgeBaseRequestOptions extends Omit<RequestInit, 'body'> {
  body?: object;
}

/** Выполняет HTTP-запрос к сервису базы знаний с текущей ERP-сессией. */
async function knowledgeBaseRequest<T>(
  path: string,
  options: KnowledgeBaseRequestOptions = {}
): Promise<IKnowledgeBaseApiResponse<T>> {
  // Страница использует штатное состояние недоступного сервиса без сетевой ошибки.
  if (!IS_KNOWLEDGE_BASE_SERVICE_ENABLED) {
    return { ok: false, status: 503, data: null };
  }

  // Общий Loader ждёт также чтения тела и проверки начального ответа.
  const finishPageRequest = startPageRequest();

  try {
    // Тело запроса сериализуется централизованно, чтобы создание и обновление документов использовали единый контракт.
    const { body, headers, ...requestOptions } = options;

    // Передаём ERP-cookie, чтобы backend мог создать собственную сервисную сессию.
    const response = await trackedServiceFetch(
      '/knowledge-base-api',
      `${KNOWLEDGE_BASE_URL}${path}`,
      {
        credentials: 'include',
        headers: {
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...headers
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        ...requestOptions
      }
    );

    // Пустой или ошибочный ответ не должен ломать загрузку самого ERP-раздела.
    const data = (await response.json().catch(() => null)) as T | null;
    return { ok: response.ok, status: response.status, data };
  } finally {
    // Успех, отказ, отмена и исключение одинаково завершают ожидание Loader.
    finishPageRequest();
  }
}

/** Проверяет, что отдельный сервис и его HTTP API доступны. */
function getHealth(): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseHealth>> {
  // Публичная проверка не требует тела запроса и используется до загрузки пользовательских данных.
  return knowledgeBaseRequest<IKnowledgeBaseHealth>('/health', {
    method: 'GET'
  });
}

/** Получает короткую авторизованную сессию для Hocuspocus WebSocket. */
function getRealtimeSession(): Promise<
  IKnowledgeBaseApiResponse<IKnowledgeBaseRealtimeSession>
> {
  // Токен не хранится в браузере постоянно и обновляется при повторной авторизации provider.
  return knowledgeBaseRequest<IKnowledgeBaseRealtimeSession>(
    '/realtime/session',
    { method: 'GET' }
  );
}

/** Получает одноразовую ссылку для прямой загрузки содержимого документа в хранилище. */
function createContentUpload(
  payload: ICreateKnowledgeBaseContentUploadPayload
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseContentUploadTicket>> {
  // Сервис возвращает отдельно адрес загрузки и постоянный адрес, который сохраняется внутри документа.
  return knowledgeBaseRequest<IKnowledgeBaseContentUploadTicket>(
    '/storage/presign',
    {
      method: 'POST',
      body: payload
    }
  );
}

/** Загружает сохранённое дерево документов и разделов текущего пользователя. */
function getDocuments(
  query: IKnowledgeBaseDocumentListQuery = {}
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocumentList>> {
  // Содержимое можно исключить из индекса и запросить отдельно после выбора документа.
  const parameters = new URLSearchParams();
  if (query.includeContent !== undefined) {
    parameters.set('includeContent', String(query.includeContent));
  }
  const queryString = parameters.size ? `?${parameters.toString()}` : '';

  return knowledgeBaseRequest<IKnowledgeBaseDocumentList>(
    `/documents${queryString}`,
    { method: 'GET' }
  );
}

/** Загружает полное содержимое одного документа при его открытии. */
function getDocument(
  documentId: number
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocument>> {
  // Отдельный запрос не повторяет весь индекс дерева и остаётся небольшим для соседних документов.
  return knowledgeBaseRequest<IKnowledgeBaseDocument>(
    `/documents/${documentId}`,
    { method: 'GET' }
  );
}

/** Создаёт документ или раздел после появления непустого названия. */
function createDocument(
  payload: ICreateKnowledgeBaseDocumentPayload,
  keepalive = false
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocument>> {
  // keepalive включается только при закрытии страницы, чтобы обычные большие документы не ограничивались размером фонового запроса.
  return knowledgeBaseRequest<IKnowledgeBaseDocument>('/documents', {
    method: 'POST',
    keepalive,
    body: payload
  });
}

/** Обновляет название и содержимое уже созданного документа. */
function updateDocument(
  documentId: number,
  payload: IUpdateKnowledgeBaseDocumentPayload,
  keepalive = false
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocument>> {
  // Идентификатор гарантирует, что повторное сохранение меняет исходную запись, а не создаёт дубликат.
  return knowledgeBaseRequest<IKnowledgeBaseDocument>(
    `/documents/${documentId}`,
    {
      method: 'PUT',
      keepalive,
      body: payload
    }
  );
}

/** Перемещает документ или раздел в выбранную позицию дерева. */
function moveDocument(
  documentId: number,
  payload: IMoveKnowledgeBaseDocumentPayload
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocument>> {
  // Родитель и позиция передаются вместе, чтобы сервер согласованно пересчитал оба уровня дерева.
  return knowledgeBaseRequest<IKnowledgeBaseDocument>(
    `/documents/${documentId}/move`,
    {
      method: 'PATCH',
      body: payload
    }
  );
}

/** Переключает признак избранного у сохранённого документа. */
function toggleFavorite(
  documentId: number
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseFavoriteState>> {
  // Сервис сам определяет следующее состояние, поэтому клиенту не нужно отправлять текущее значение повторно.
  return knowledgeBaseRequest<IKnowledgeBaseFavoriteState>(
    `/documents/${documentId}/favorite`,
    { method: 'PATCH' }
  );
}

/** Перемещает документ в архив без необратимого удаления данных. */
function archiveDocument(
  documentId: number
): Promise<IKnowledgeBaseApiResponse<IKnowledgeBaseDocument>> {
  // Архивный документ исчезает из рабочего дерева, но остаётся доступным для будущего восстановления.
  return knowledgeBaseRequest<IKnowledgeBaseDocument>(
    `/documents/${documentId}/archive`,
    {
      method: 'PATCH',
      body: { archived: true }
    }
  );
}

/** Формирует адрес серверной выгрузки документа в выбранном формате. */
function getDocumentExportUrl(
  documentId: number,
  format: KnowledgeBaseExportFormat
): string {
  // Выгрузка выполняется самим сервисом, поэтому браузеру достаточно открыть готовый endpoint.
  return `${KNOWLEDGE_BASE_URL}/documents/${documentId}/export/${format}`;
}

export const knowledgeBaseApi = {
  getHealth,
  getRealtimeSession,
  createContentUpload,
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  moveDocument,
  toggleFavorite,
  archiveDocument,
  getDocumentExportUrl
};

export default knowledgeBaseApi;
