import serverApi from '@/utils/api/server-api';
import type {
  IDeliveryByCompany,
  IDeliveryMaterialPrice,
  IModelDeliveriesExtended,
  TCreateDeliveryOrder
} from '@/api/interface/delivery.interface';
import {
  AllDeliveryPaginationDtoZodType,
  EnumStatusOrder,
  IPaginationReturnData
} from '@pksep/zod-shared';

const useDelivery = () => {
  /**
   * Создает новый заказ у поставщика и возвращает ее данные
   */
  const fetchNewDeliveries = async (
    data: TCreateDeliveryOrder
  ): Promise<IModelDeliveriesExtended | null> => {
    const res = await serverApi.post('/deliveries', data, {
      parsed: true,
      requset: {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    });

    return res;
  };

  /** Создаёт заказ поставщику из раздела дефицита материалов. */
  const fetchNewMaterialDeficitDelivery = async (
    data: TCreateDeliveryOrder
  ): Promise<IModelDeliveriesExtended | null> => {
    return serverApi.post('/deliveries/deficit/material', data, {
      parsed: true,
      requset: {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    });
  };

  /** Получает стоимость выбранных материалов с учётом поставщика, если он указан. */
  const fetchDeliveryMaterialPrices = async (
    companyId: number | undefined,
    materialIds: number[]
  ): Promise<IDeliveryMaterialPrice[]> => {
    return serverApi.post(
      '/deliveries/material-prices',
      { companyId, materialIds },
      { parsed: true }
    );
  };

  /**
   * Возвращает заказы у поставщиков с пагинацией
   */
  const fetchGetDeliveriesPagination = async (
    data: AllDeliveryPaginationDtoZodType
  ): Promise<IPaginationReturnData<IModelDeliveriesExtended>> => {
    const res = await serverApi.post('/deliveries/pagination', data, {
      parsed: true,
      requset: {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        }
      }
    });

    return res;
  };

  /**
   * Возвращает заказ у поставщика по идентификатору
   */
  const getOneDelivery = async (
    id: number
  ): Promise<IModelDeliveriesExtended> => {
    const res = await serverApi.get(`/deliveries/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает список заказов поставщика по компании
   */
  const fetchDeliveryOrdersByCompany = async (
    companyId: number,
    searchString = '',
    status: EnumStatusOrder[] = []
  ): Promise<IModelDeliveriesExtended[]> => {
    const res = await serverApi.post(
      `/deliveries/by-company/${companyId}`,
      {
        searchString: searchString.trim(),
        status
      },
      {
        parsed: true
      }
    );

    return res || [];
  };

  /**
   * Возвращает позиции конкретной поставки
   */
  const fetchDeliveryPositionsById = async (
    id: number
  ): Promise<IDeliveryByCompany | null> => {
    const res = await serverApi.get(`/deliveries/${id}/positions`, {
      parsed: true
    });

    return res || null;
  };

  /**
   * Возвращает все актуальные поставки для прихода
   */
  const fetchGetDeliveriesComing = async (): Promise<
    IModelDeliveriesExtended[]
  > => {
    const res = await serverApi.get('/waybill/deliveriedcoming', {
      parsed: true
    });

    return res;
  };

  /**
   * Переносит заказ у поставщика в архив
   */
  const fetchBannedDelivery = async (
    id: number
  ): Promise<IModelDeliveriesExtended> => {
    const res = await serverApi.delete(`/deliveries/banned/${id}`, {
      parsed: true
    });

    return res;
  };

  return {
    fetchNewDeliveries,
    fetchNewMaterialDeficitDelivery,
    fetchDeliveryMaterialPrices,
    fetchGetDeliveriesPagination,
    getOneDelivery,
    fetchDeliveryOrdersByCompany,
    fetchDeliveryPositionsById,
    fetchGetDeliveriesComing,
    fetchBannedDelivery
  };
};

export default useDelivery;
