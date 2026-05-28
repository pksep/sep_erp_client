import serverApi from '@/utils/api/server-api';
import type { IScladFlagsResponse } from '@/stores/interfaces/sclad';
import {
  GetRemainsDtoZodType,
  IResponseRowsPagination,
  IzdType,
  ModelRevision
} from '@pksep/zod-shared';

/**
 * Создает набор методов для работы с API склада.
 */
const useSclad = () => {
  /**
   * Обновляет складские остатки и возвращает актуальные строки ревизии.
   * @param data параметры обновления складского остатка
   */
  const putRemains = async (
    data: GetRemainsDtoZodType
  ): Promise<IResponseRowsPagination<ModelRevision> | null> => {
    // Отправляем PUT-запрос в API склада с параметрами обновляемого остатка.
    const res = await serverApi.put(`/sclad/remains`, data, {
      // Включаем парсинг ответа через общий клиент API.
      parsed: true
    });

    // Возвращаем распарсенный ответ или null, если сервер не вернул данные.
    return res || null;
  };

  /**
   * Потребность по родителям
   * @param {*} {
   *    type: string; cbed | detal
   *    id: number;
   * }
   * @returns
   */
  const fetchNeedsByParents = async (data: { type: IzdType; id: number }) => {
    const { id, type } = data;
    const res = await serverApi.get(`/sclad/needs-by-parents/${type}/${id}`, {
      parsed: true
    });
    return res;
  };

  /**
   * Возвращает индикаторы меню склада
   */
  const fetchMenuIndicators = async (): Promise<IScladFlagsResponse | null> => {
    const res = await serverApi.get(`/sclad/flags`, {
      parsed: true
    });

    return res || null;
  };

  // Экспортируем методы склада единым объектом по паттерну остальных API-модулей.
  return {
    putRemains,
    fetchNeedsByParents,
    fetchMenuIndicators
  };
};

export default useSclad;
