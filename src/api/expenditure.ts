import serverApi from '@/utils/api/server-api';
import type {
  GetExpenditureRequestDto,
  IResponseRowsPagination,
  ModelExpenditureConsumption
} from '@pksep/zod-shared';
import type { IExpenditureApi } from '@/api/interface/expenditure.interface';

/** Создаёт клиент существующего маршрута расходов склада. */
const useExpenditureApi = (): IExpenditureApi => {
  /** Загружает страницу расходов по текущим фильтрам. */
  const fetchGetExpenditures = async (
    data: GetExpenditureRequestDto
  ): Promise<IResponseRowsPagination<ModelExpenditureConsumption>> => {
    // Сервер применяет фильтры и возвращает строки вместе с общим количеством.
    const result = await serverApi.post('/expenditure', data, {
      parsed: true
    });

    return result;
  };

  // Публикуем существующий маршрут для store.
  return { fetchGetExpenditures };
};

export default useExpenditureApi;
