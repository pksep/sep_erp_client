import serverApi from '@/utils/api/server-api';
import {
  ModelShipments,
  ShipmentsListPaginationDto,
  ShipmentsListPaginationResponseDto
} from '@pksep/zod-shared';

const useShipments = () => {
  /**
   * Возвращает заказ по ID
   * @param entity
   * @returns
   */
  const fetchAllShipmentsById = async (entity: {
    id: number;
    light: boolean;
  }): Promise<ModelShipments> => {
    const res = await serverApi.get(
      `/shipments/light/${entity.id}/${entity.light}`,
      {
        parsed: true
      }
    );

    return res;
  };

  /**
   * Возвращает все заказы в сборке c пагинацией
   * @param data
   * @param isLight Получить полные модели заказа или не полные
   * @returns
   */
  const fetchAllShipmentsListPagination = async (
    data: ShipmentsListPaginationDto,
    isLight: boolean
  ): Promise<ShipmentsListPaginationResponseDto> => {
    const res = await serverApi.post(
      `/shipments/shipments-list/pagination/${isLight}`,
      data,
      {
        parsed: true
      }
    );

    return res;
  };

  return {
    fetchAllShipmentsById,
    fetchAllShipmentsListPagination
  };
};

export default useShipments;
