import serverApi from '@/utils/api/server-api';
import { CreateDeliveriesDtoZodType, ModelDeliveries } from '@pksep/zod-shared';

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
   * Возвращает поставки выбранной компании
   * @param companyId
   * @returns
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
   * @param id
   * @returns
   */
  const fetchBannedDelivery = async (id: number): Promise<ModelDeliveries> => {
    const res = await serverApi.delete(`/deliveries/banned/${id}`, {
      parsed: true
    });

    return res;
  };

  return {
    fetchNewDeliveries,
    fetchDeliveriesByCompany,
    fetchBannedDelivery
  };
};

export default useDelivery;
