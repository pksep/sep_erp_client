import serverApi from '@/utils/api/server-api';
import {
  IPaginationReturnData,
  ModelWaybill,
  ProductionOperationType,
  UpdateWaybillDto
} from '@pksep/zod-shared';
import type {
  IWaybillApi,
  IWaybillByStockOrder,
  IWaybillPaginationRequest
} from '@/api/interface/waybill.interface';

/** Создаёт клиент существующих маршрутов накладных. */
const useWaybill = (): IWaybillApi => {
  /**
   * Возвращает набор приходов
   * @param data
   * @returns
   */
  const fetchWaybills = async (
    data: IWaybillPaginationRequest
  ): Promise<IPaginationReturnData<ModelWaybill>> => {
    // Передаём фильтры и страницу существующему серверному маршруту.
    const res = await serverApi.post(`/waybill/pagination`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает накладные, связанные с заказом склада.
   * @param stockOrderId Идентификатор заказа склада.
   * @param stockType Тип складского заказа.
   */
  const fetchWaybillsByStockOrder = async (
    stockOrderId: number,
    stockType: ProductionOperationType = ProductionOperationType.assembly
  ): Promise<IWaybillByStockOrder[] | null> => {
    // Запрашиваем накладные для выбранного заказа и его типа.
    const result = await serverApi.get(
      `/waybill/getByStockOrder/${stockOrderId}/${stockType}`,
      {
        parsed: true
      }
    );

    // Возвращаем серверный ответ без дополнительной нормализации.
    return result;
  };

  /** Загружает накладную по идентификатору. */
  const fetchWaybillById = async (id: number): Promise<ModelWaybill | null> => {
    // Сервер возвращает null, если запись отсутствует.
    const result = await serverApi.get(`/waybill/${id}`, { parsed: true });

    return result;
  };

  /** Обновляет поля и вложения накладной. */
  const updateWaybill = async (
    dto: UpdateWaybillDto
  ): Promise<ModelWaybill> => {
    // Сохраняем PUT-маршрут и прежний DTO обновления.
    const result = await serverApi.put('/waybill/update', dto, {
      parsed: true
    });

    return result;
  };

  /** Возвращает последнюю созданную накладную. */
  const fetchLastWaybill = async (): Promise<ModelWaybill | null> => {
    // Сервер сам управляет кешем последней накладной.
    const result = await serverApi.get('/waybill/last', { parsed: true });

    return result;
  };

  // Публикуем методы для существующих потребителей API и store.
  return {
    fetchWaybills,
    fetchWaybillsByStockOrder,
    fetchWaybillById,
    updateWaybill,
    fetchLastWaybill
  };
};

export default useWaybill;
