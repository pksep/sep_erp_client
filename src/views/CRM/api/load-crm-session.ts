import { startPageRequest } from '@/extensions/loader/use-page-loader';
import { crmSessionSchema, type CrmSession } from '@pksep/crm-contracts';

export class CrmSessionError extends Error {
  /** Сохраняет HTTP-статус, чтобы ERP использовал свою обработку авторизации. */
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'CrmSessionError';
  }
}

/** Проверяет соединение с CRM с существующей cookie, без нового login/refresh. */
export async function loadCrmSession(
  signal?: AbortSignal
): Promise<CrmSession> {
  // Общий Loader ждёт также чтения тела и проверки начального ответа.
  const finishPageRequest = startPageRequest();

  try {
    const response = await fetch('/crm-api/session', {
      credentials: 'include',
      cache: 'no-store',
      signal
    });

    if (!response.ok) {
      throw new CrmSessionError(
        response.status,
        response.status === 401 ? 'Войдите в ERP' : 'CRM временно недоступна'
      );
    }

    const data: unknown = await response.json();

    return crmSessionSchema.parse(data);
  } finally {
    // Успех, отказ, отмена и исключение одинаково завершают ожидание Loader.
    finishPageRequest();
  }
}
