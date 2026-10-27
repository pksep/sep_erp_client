import serverApi from '@/utils/api/server-api';
import type { CreateMovingDtoZodType } from '@pksep/zod-shared';
import type { IMovingApi } from '@/api/interface/moving.interface';

/** Создаёт клиент существующего маршрута перемещений. */
const useMovingApi = (): IMovingApi => {
  /** Отправляет данные перемещения в существующий серверный маршрут. */
  const fetchCreateMoving = async (
    data: CreateMovingDtoZodType
  ): Promise<unknown> => {
    // Сохраняем JSON-тело исходного запроса без преобразования полей DTO.
    const result = await serverApi.post<unknown>(
      '/moving',
      { ...data },
      {
        parsed: true
      }
    );

    return result;
  };

  // Публикуем маршрут для существующего store.
  return { fetchCreateMoving };
};

export default useMovingApi;
