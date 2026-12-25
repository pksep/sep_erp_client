import type {
  IMaterialPurchaseComparison,
  IMaterialPurchaseOrderAttachment,
  IMaterialPurchaseRequest,
  IMaterialPurchaseRequestDraft,
  IMaterialPurchaseRequestFilters,
  IMaterialPurchaseRequestSummary
} from '@/api/interface/material-purchase-request.interface';
import serverApi from '@/utils/api/server-api';
import { isClientError } from '@pksep/reqi';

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
  beforeId = 0,
  filters: IMaterialPurchaseRequestFilters = {}
): Promise<IMaterialPurchaseRequestSummary[]> {
  const query = new URLSearchParams({ beforeId: String(beforeId) });

  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, String(value));
  }

  return readJson(
    serverApi.get<IMaterialPurchaseRequestSummary[]>(`${route}?${query}`, {
      parsed: true
    })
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

/** Переносит заявку между активным списком и архивом. */
export function setMaterialPurchaseRequestArchived(
  id: number,
  archived: boolean
): Promise<Pick<IMaterialPurchaseRequest, 'id' | 'archived'>> {
  return readJson(
    serverApi.patch<Pick<IMaterialPurchaseRequest, 'id' | 'archived'>>(
      `${route}/${id}/archive`,
      { archived },
      { parsed: true }
    )
  );
}

/** Переносит группу в архив и возвращает идентификаторы обновлённых заявок. */
export async function archiveMaterialPurchaseRequests(
  ids: number[],
  archived: boolean
): Promise<number[]> {
  const updatedIds: number[] = [];
  const batchSize = 200;

  for (let offset = 0; offset < ids.length; offset += batchSize) {
    const requestIds = ids.slice(offset, offset + batchSize);
    try {
      const updated = await readJson(
        serverApi.patch<number[]>(
          `${route}/archive`,
          { requestIds, archived },
          { parsed: true }
        )
      );
      updatedIds.push(...updated);
    } catch (error) {
      // При поэтапном обновлении старый API принимает по одной заявке.
      if (!isClientError(error) || error.status !== 404) continue;

      for (const id of requestIds) {
        try {
          await setMaterialPurchaseRequestArchived(id, archived);
          updatedIds.push(id);
        } catch {
          // Неудачные заявки остаются выделенными для повтора.
        }
      }
    }
  }

  return updatedIds;
}

/** Загружает материалы и связанных с ними поставщиков одним запросом. */
export function compareMaterialPurchaseSuppliers(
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

/** Загружает заявки и суммарное количество их материалов для заказа. */
export function getMaterialPurchaseAttachment(
  requestIds: number[]
): Promise<IMaterialPurchaseOrderAttachment> {
  return readJson(
    serverApi.post<IMaterialPurchaseOrderAttachment>(
      `${route}/attachments`,
      { requestIds },
      { parsed: true }
    )
  );
}
