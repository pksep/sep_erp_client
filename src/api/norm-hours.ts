import serverApi from '@/utils/api/server-api';
import type { INormHoursApi } from '@/api/interface/norm-hours.interface';
import type { ModelNormHours } from '@pksep/zod-shared';

/** Возвращает клиент существующих маршрутов настройки нормо-часа. */
const useNormHoursApi = (): INormHoursApi => {
  /** Передаёт новое значение нормо-часа и возвращает признак сохранения. */
  const fetchUpdateNormHours = async (
    data: ModelNormHours
  ): Promise<boolean> => {
    // Сервер принимает текущую модель и сохраняет её значение после проверки.
    const response = await serverApi.post('/settings/norm-hours', data, {
      parsed: true
    });

    // Возвращаем серверный boolean без преобразования.
    return response;
  };

  /** Загружает сохранённое значение нормо-часа. */
  const fetchGetNormHours = async (): Promise<ModelNormHours> => {
    // Сервер создаёт значение по умолчанию, если запись ещё отсутствует.
    const response = await serverApi.get('/settings/norm-hours', {
      parsed: true
    });

    // Передаём модель вызывающему store.
    return response;
  };

  // Открываем оба существующих маршрута через API-слой.
  return { fetchUpdateNormHours, fetchGetNormHours };
};

export default useNormHoursApi;
