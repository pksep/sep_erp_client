import serverApi from '@/utils/api/server-api';
import {
  DateRangeType,
  IPaginationReturnData,
  ModelWaybill,
  ProductionOperationType,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import type { IWaybillByStockOrder } from '@/api/interface/waybill.interface';

const useWaybill = () => {
  /**
   * Возвращает набор приходов
   * @param data
   * @returns
   */
  const fetchWaybills = async (data: {
    page: number;
    dateRange?: DateRangeType;
    typeComing?: WaybilTypeComingEnums | null;
    searchString?: string;
  }): Promise<IPaginationReturnData<ModelWaybill>> => {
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

    // Нормализуем пустой ответ API для обработки ошибки вызывающим компонентом.
    return result || null;
  };

  return {
    fetchWaybills,
    fetchWaybillsByStockOrder
  };
};

export default useWaybill;
