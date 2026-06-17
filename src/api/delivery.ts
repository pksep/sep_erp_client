import serverApi from '@/utils/api/server-api';
import {
  AllDeliveryPaginationDtoZodType,
  CreateDeliveriesDtoZodType,
  IPaginationReturnData,
  ModelDeliveries
} from '@pksep/zod-shared';

export interface IDeliveryByCompanyPosition {
  deliveryId: number;
  deliveryPositionIndex: number;
  entityId: number;
  type: string;
  name: string;
  image: string | null;
  unit: string;
  quantity: number;
  sum: number;
  description: string;
  aliases: string[];
}

export interface IDeliveryByCompany {
  id: number;
  delivery_position_list: IDeliveryByCompanyPosition[];
}

export interface IUpdateDeliveriesDto extends CreateDeliveriesDtoZodType {
  id: number;
}

const useDelivery = () => {
  /**
   * Создает новую доставку и возвращает ее
   * @param data
   * @returns
   */
  const fetchNewDeliveries = async (
    data: CreateDeliveriesDtoZodType
  ): Promise<ModelDeliveries | null> => {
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

  /**
   * Возвращает поставки с пагинацией
   */
  const fetchGetDeliveriesPagination = async (
    data: AllDeliveryPaginationDtoZodType
  ): Promise<IPaginationReturnData<ModelDeliveries>> => {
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
   * Возвращает поставку по идентификатору
   */
  const getOneDelivery = async (id: number): Promise<ModelDeliveries> => {
    const res = await serverApi.get(`/deliveries/${id}`, {
      parsed: true
    });

    return res;
  };

  /**
   * Обновляет поставку
   */
  const updateDeliveries = async (
    data: IUpdateDeliveriesDto | FormData
  ): Promise<boolean> => {
    const res = await serverApi.post('/deliveries/update', data, {
      parsed: true
    });

    return Boolean(res);
  };

  /**
   * Возвращает все актуальные поставки для прихода
   */
  const fetchGetDeliveriesComing = async (): Promise<ModelDeliveries[]> => {
    const res = await serverApi.get('/waybill/deliveriedcoming', {
      parsed: true
    });

    return res;
  };

  /**
   * Возвращает поставки выбранной компании
   */
  const fetchDeliveriesByCompany = async (
    companyId: number,
    searchString = ''
  ): Promise<IDeliveryByCompany[]> => {
    const res = await serverApi.post(
      `/deliveries/by-company/${companyId}`,
      {
        searchString: searchString.trim()
      },
      {
        parsed: true
      }
    );

    return res || [];
  };

  /**
   * Переносит поставку в архив
   */
  const fetchBannedDelivery = async (id: number): Promise<ModelDeliveries> => {
    const res = await serverApi.delete(`/deliveries/banned/${id}`, {
      parsed: true
    });

    return res;
  };

  return {
    fetchNewDeliveries,
    fetchGetDeliveriesPagination,
    getOneDelivery,
    updateDeliveries,
    fetchGetDeliveriesComing,
    fetchDeliveriesByCompany,
    fetchBannedDelivery
  };
};

export default useDelivery;
