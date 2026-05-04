import serverApi from '@/utils/api/server-api';
import {
  GetRemainsDtoZodType,
  IResponseRowsPagination,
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

  // Экспортируем методы склада единым объектом по паттерну остальных API-модулей.
  return {
    putRemains
  };
};

export default useSclad;
