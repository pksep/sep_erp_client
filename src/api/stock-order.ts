import serverApi from '@/utils/api/server-api';
import {
  AllStockOrderPaginationDtoZodType,
  GetOneStockOrderDto,
  ModelStockOrder,
  ShipmentsListPaginationResponseDto
} from '@pksep/zod-shared';

const useStockOrder = () => {
  const fetchOneStockOrder = async (
    data: GetOneStockOrderDto
  ): Promise<ModelStockOrder> => {
    const res = await serverApi.post(`/stock-order/one`, data, {
      parsed: true
    });

    return res;
  };

  const fetchAllStockOrdersPagination = async (
    data: AllStockOrderPaginationDtoZodType
  ): Promise<ShipmentsListPaginationResponseDto> => {
    const res = serverApi.post(
      `/stock-order/pagination/${data.isArchive || false}`,
      data,
      {
        parsed: true
      }
    );

    return res;
  };

  return {
    fetchAllStockOrdersPagination,
    fetchOneStockOrder
  };
};

export default useStockOrder;
