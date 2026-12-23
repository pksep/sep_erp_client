import type {
  IMaterialPurchaseComparison,
  IMaterialPurchaseRequest,
  IMaterialPurchaseRequestDraft,
  IMaterialPurchaseRequestSummary
} from '@/api/interface/material-purchase-request.interface';
import serverApi from '@/utils/api/server-api';

const route = '/material-purchase-requests';

/** Проверяет, что Reqi вернул структурированный JSON. */
async function readJson<T>(
  response: Promise<T | Blob | FormData | string>
): Promise<T> {
  const result = await response;

  if (
    !result ||
    typeof result === 'string' ||
    result instanceof Blob ||
    result instanceof FormData
  ) {
    throw new Error('Сервер вернул неожиданный формат заявки');
  }

  return result;
}

/** Загружает следующую страницу личных заявок. */
export function listMaterialPurchaseRequests(
  beforeId = 0
): Promise<IMaterialPurchaseRequestSummary[]> {
  return readJson(
    serverApi.get<IMaterialPurchaseRequestSummary[]>(
      `${route}?beforeId=${beforeId}`,
      { parsed: true }
    )
  );
}

/** Открывает сохранённую заявку. */
export function getMaterialPurchaseRequest(
  id: number
): Promise<IMaterialPurchaseRequest> {
  return readJson(
    serverApi.get<IMaterialPurchaseRequest>(`${route}/${id}`, { parsed: true })
  );
}

/** Создаёт новую заявку или сохраняет изменения текущей. */
export function saveMaterialPurchaseRequest(
  draft: IMaterialPurchaseRequestDraft,
  id?: number
): Promise<IMaterialPurchaseRequest> {
  return readJson(
    id === undefined
      ? serverApi.post<IMaterialPurchaseRequest>(route, draft, { parsed: true })
      : serverApi.put<IMaterialPurchaseRequest>(`${route}/${id}`, draft, {
          parsed: true
        })
  );
}

/** Загружает материалы и фактическую историю одним запросом. */
export function compareMaterialPurchaseHistory(
  materialIds: number[]
): Promise<IMaterialPurchaseComparison> {
  return readJson(
    serverApi.post<IMaterialPurchaseComparison>(
      `${route}/comparison`,
      { materialIds },
      { parsed: true }
    )
  );
}
