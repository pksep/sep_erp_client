import { startPageRequest } from '@/extensions/loader/use-page-loader';
import { z } from 'zod';
import {
  crmColumnAppearanceSchema,
  crmOptionsSchema,
  crmDashboardSchema,
  crmHistorySchema,
  crmPageSchema,
  crmRecordSchema,
  type CrmDashboard,
  type CrmDashboardQuery,
  type CrmHistory,
  type CrmListQuery,
  type CrmPage,
  type CrmRecord,
  type CrmRecordKind,
  type CrmStage,
  type CrmOptions,
  type CrmColumnAppearance
} from '@pksep/crm-contracts';
import type { CrmApiErrorDetails } from '../interface/crm-workspace';

let unauthorizedHandler: (() => void) | undefined;

/** Подключает существующий сценарий завершения ERP-сессии. */
export function configureCrmApi(handler?: () => void): void {
  unauthorizedHandler = handler;
}

export class CrmApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string[]> = {}
  ) {
    super(message);
  }
}

/** Запрашивает CRM через общий origin и действующую cookie ERP. */
async function send<T>(
  path: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  method = 'GET',
  body?: unknown
): Promise<T> {
  // Общий Loader ждёт также чтения тела и проверки начального ответа.
  const finishPageRequest = startPageRequest();

  try {
    let response: Response;
    try {
      response = await fetch(`/crm-api${path}`, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch {
      throw new CrmApiError(
        'Не удалось связаться с CRM. Проверьте соединение.',
        0
      );
    }
    const payload: unknown = await response.json().catch(() => null);
    if (response.status === 401) unauthorizedHandler?.();
    if (!response.ok) {
      const details = z
        .object({
          message: z.union([z.string(), z.array(z.string())]).optional(),
          errors: z.record(z.array(z.string())).optional()
        })
        .safeParse(payload);
      const error: CrmApiErrorDetails = details.success ? details.data : {};
      const message =
        typeof error.message === 'string'
          ? error.message
          : error.message?.join('. ') || 'Не удалось выполнить действие';

      throw new CrmApiError(message, response.status, error.errors);
    }
    const result = schema.safeParse(payload);
    if (!result.success)
      throw new CrmApiError('CRM вернула некорректные данные', 502);

    return result.data;
  } finally {
    // Успех, отказ, отмена и исключение одинаково завершают ожидание Loader.
    finishPageRequest();
  }
}

/** Страницы сделок и обращений используют один клиент сохранения и чтения. */
function section(kind: CrmRecordKind): string {
  return kind === 'deal' ? '/deals' : '/leads';
}

/** Условия передаются одним запросом; пустые необязательные фильтры отсутствуют. */
function queryString(query: object): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }

  return params.toString();
}

export const crmApi = {
  /** Загружает права и текущий список ответственных из ERP. */
  options(): Promise<CrmOptions> {
    return send('/options', crmOptionsSchema);
  },

  /** Сохраняет только цвет общей стадии, не меняя её состав или сделки. */
  setColumnColor(stage: CrmStage, color: string): Promise<CrmColumnAppearance> {
    return send(
      `/columns/${encodeURIComponent(stage)}/color`,
      crmColumnAppearanceSchema,
      'PUT',
      { color }
    );
  },

  /** Читает записи и серверные суммы по текущим условиям. */
  list(kind: CrmRecordKind, query: CrmListQuery): Promise<CrmPage> {
    return send(`${section(kind)}?${queryString(query)}`, crmPageSchema);
  },

  /** Получает сохранённые данные выбранной записи. */
  get(kind: CrmRecordKind, id: number): Promise<CrmRecord> {
    return send(`${section(kind)}/${id}`, crmRecordSchema);
  },

  /** Сохраняет новый ввод с одним идентификатором попытки. */
  create(
    kind: CrmRecordKind,
    data: unknown,
    operationId: string
  ): Promise<CrmRecord> {
    return send(section(kind), crmRecordSchema, 'POST', { operationId, data });
  },

  /** Не даёт устаревшей форме перезаписать чужую версию. */
  update(
    kind: CrmRecordKind,
    id: number,
    version: number,
    data: unknown,
    operationId: string
  ): Promise<CrmRecord> {
    return send(`${section(kind)}/${id}`, crmRecordSchema, 'PUT', {
      operationId,
      version,
      data
    });
  },

  /** Обслуживает как выпадающий список, так и перенос карточки. */
  stage(
    record: CrmRecord,
    stage: CrmStage,
    operationId: string
  ): Promise<CrmRecord> {
    return send(`/deals/${record.id}/stage`, crmRecordSchema, 'PATCH', {
      operationId,
      version: record.version,
      stage
    });
  },

  /** Загружает следующую страницу истории выбранной сделки. */
  history(
    id: number,
    page = 0,
    kind: CrmRecordKind = 'deal'
  ): Promise<CrmHistory[]> {
    return send(
      `${section(kind)}/${id}/history?page=${page}`,
      z.array(crmHistorySchema)
    );
  },

  /** Все показатели Dashboard используют выбранный период. */
  dashboard(query: CrmDashboardQuery): Promise<CrmDashboard> {
    return send(`/dashboard?${queryString(query)}`, crmDashboardSchema);
  }
};
