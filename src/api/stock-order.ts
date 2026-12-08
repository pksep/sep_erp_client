import serverApi from '@/utils/api/server-api';
import {
  AllStockOrderPaginationDtoZodType,
  CreateStockOrderDtoZodType,
  GetOneStockOrderDto,
  IPaginationReturnData,
  IzdType,
  ModelStockOrder,
  ModelStockOrderItem,
  UpdateStockOrderItemDtoZodType,
  StockOrderItemByEntityResponse
} from '@pksep/zod-shared';

const useStockOrder = () => {
  /**
   * Возвращает один заказ по id
   * @param data
   * @returns
   */
  const fetchOneStockOrder = async (
    data: GetOneStockOrderDto
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.post(`/stock-order/one`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Обновляет заказ склада и возвращает обновленный заказ
   * @param id
   * @param data
   * @returns
   */
  const fetchUpdateStockOrder = async (
    id: number,
    data: {
      description: string;
    }
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.put(`/stock-order/update/${id}`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Обноавляет элемент заказа склада и возвращает обновленный элемент
   * @param data
   * @returns
   */
  const fetchUpdateStockOrderItem = async (
    data: UpdateStockOrderItemDtoZodType
  ): Promise<ModelStockOrderItem> => {
    const res = await serverApi.put(`/stock-order/items`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает все Рабочие зоны с пагинацией
   * @param data
   * @returns
   */
  const fetchAllStockOrdersPagination = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<IPaginationReturnData<ModelStockOrder>> => {
    const res = serverApi.post(
      `/stock-order/pagination/${data.isArchive || false}`,
      data,
      {
        parsed: true
      }
    );

    return res;
  };

  /**
   * Переносит в архив заказ склада по id
   * @param id
   * @returns
   */
  const fetchBannedStockOrder = async (
    id: number
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.delete(`/stock-order/banned/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Переносит в архив элемент заказа склада по id
   * @param id
   * @returns
   */
  const fetchStockOrderItemDelete = async (
    id: number
  ): Promise<ModelStockOrderItem> => {
    const res = await serverApi.delete(`/stock-order/items/${id}`, {
      parsed: true
    });

    return res;
  };

  const fetchStockOrdersAll = async (
    archive = false
  ): Promise<ModelStockOrder[]> => {
    const res = await serverApi.get(`/stock-order/all/${archive}`, {
      parsed: true
    });
    return res;
  };

  const fetchStockOrdersPaginationBatch = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<IPaginationReturnData<ModelStockOrder>> => {
    const res = await serverApi.post(`/stock-order/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const fetchStockOrdersWayPagination = async (
    data: any
  ): Promise<IPaginationReturnData<ModelStockOrder>> => {
    const res = await serverApi.post(`/stock-order/order/pagination`, data, {
      parsed: true
    });
    return res;
  };

  const fetchStockOrdersCount = async (): Promise<number> => {
    const res = await serverApi.get(`/stock-order/count/`, {
      parsed: true
    });
    return res;
  };

  const createStockOrder = async (
    data: CreateStockOrderDtoZodType
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.post(`/stock-order/`, data, {
      parsed: true
    });
    return res;
  };

  /** Создаёт производственный заказ из конкретного раздела дефицита. */
  const createDeficitStockOrder = async (
    data: CreateStockOrderDtoZodType
  ): Promise<ModelStockOrder> => {
    return serverApi.post(`/stock-order/deficit`, data, {
      parsed: true
    });
  };

  const fetchStockOrdersByObjectId = async (
    entityId: number,
    typeObject: string
  ): Promise<ModelStockOrderItem[]> => {
    const res = await serverApi.get(
      `/stock-order/by-obj-id/${entityId}/${typeObject}`,
      {
        parsed: true
      }
    );
    return res;
  };

  const fetchOneStockOrderItem = async (
    entityId: number
  ): Promise<ModelStockOrderItem> => {
    const res = await serverApi.get(`/stock-order/item/${entityId}`, {
      parsed: true
    });
    return res;
  };

  const fetchStockOrderItemsByOrderId = async (
    stockOrderId: number
  ): Promise<ModelStockOrderItem[]> => {
    const res = await serverApi.get(
      `/stock-order/by-stock-order/${stockOrderId}`,
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Устанавливае дату плановой готовности склада
   * @param stockOrderItemId
   * @param date
   * @returns
   */
  const fetchSetWarehouseReadinessDate = async (
    stockOrderItemId: number,
    date: Date
  ): Promise<void> => {
    const response = await serverApi.put(
      '/stock-order/set/warehouse/date',
      {
        stockOrderItemId,
        date
      },
      {
        parsed: true
      }
    );

    return response;
  };

  /** Загружает собственные ЗС или показатели родительских ЗС в единицах текущей позиции. */
  const fetchGetStockOrderItems = async (
    entityType: IzdType,
    entityId: number,
    byParents = false
  ): Promise<StockOrderItemByEntityResponse[]> => {
    const res = await serverApi.get(
      `/stock-order/items/by-entity/${entityType}/${entityId}${byParents ? '?byParents=true' : ''}`,
      {
        parsed: true
      }
    );

    return res;
  };

  return {
    fetchAllStockOrdersPagination,
    fetchOneStockOrder,
    fetchBannedStockOrder,
    fetchStockOrderItemDelete,
    fetchUpdateStockOrderItem,
    fetchUpdateStockOrder,
    fetchStockOrdersAll,
    fetchStockOrdersPaginationBatch,
    fetchStockOrdersWayPagination,
    fetchStockOrdersCount,
    createStockOrder,
    createDeficitStockOrder,
    fetchStockOrdersByObjectId,
    fetchOneStockOrderItem,
    fetchStockOrderItemsByOrderId,
    fetchSetWarehouseReadinessDate,
    fetchGetStockOrderItems
  };
};

export default useStockOrder;
