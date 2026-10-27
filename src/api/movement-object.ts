import serverApi from '@/utils/api/server-api';
import type { GetOneObjectHistorySchemaType } from '@pksep/zod-shared';
import type { IResponseRowsPagination } from '@pksep/zod-shared';
import type {
  IMovementObject,
  IMovementObjectApi,
  IMovementObjectHistory
} from '@/api/interface/movement-object.interface';

/** Создаёт клиент существующих маршрутов чтения перемещений. */
const useMovementObjectApi = (): IMovementObjectApi => {
  /** Загружает страницу истории с указанными фильтрами. */
  const fetchOneObjectHistory = async (
    data: GetOneObjectHistorySchemaType
  ): Promise<IResponseRowsPagination<IMovementObjectHistory>> => {
    // Сервер применяет фильтры, сортировку и расчёт остатков.
    const result = await serverApi.post('/movement-object', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает отдельную запись перемещения по идентификатору. */
  const getOneMovementObject = async (id: number): Promise<IMovementObject> => {
    // Сохраняем существующий маршрут без клиентского преобразования ответа.
    const result = await serverApi.get(`/movement-object/one/${id}`, {
      parsed: true
    });

    return result;
  };

  // Публикуем оба маршрута, которые использует store.
  return { fetchOneObjectHistory, getOneMovementObject };
};

export default useMovementObjectApi;
