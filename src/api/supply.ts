import serverApi from '@/utils/api/server-api';
import type { ISupplyApi } from '@/api/interface/supply.interface';

/** Создаёт клиент существующего маршрута поставок. */
const useSupplyApi = (): ISupplyApi => {
  /** Получает сформированный сервером номер следующего заказа. */
  const getNewNumberOrder = async (): Promise<string> => {
    // Сервер считает поставки и возвращает номер строкой без DTO-обёртки.
    const result = await serverApi.get<unknown>('/supply/new-number-order/', {
      parsed: true
    });

    // Потребитель разбирает номер как строку; иной ответ не соответствует контракту.
    if (typeof result !== 'string') {
      throw new TypeError('Неверный ответ при получении номера заказа');
    }

    return result;
  };

  // Публикуем существующий маршрут для потребителей API.
  return { getNewNumberOrder };
};

export default useSupplyApi;
