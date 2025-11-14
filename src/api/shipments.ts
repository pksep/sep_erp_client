import serverApi from '@/utils/api/server-api';
import {
  ModelShipments,
  ShipmentsListPaginationDto,
  ShipmentsListPaginationResponseDto
} from '@pksep/zod-shared';

const useShipments = () => {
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
