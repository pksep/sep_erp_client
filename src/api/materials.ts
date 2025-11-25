import serverApi from '@/utils/api/server-api';
import {
  IResponseRowsPagination,
  ModelMaterial,
  GetMaterialDeficitDto
} from '@pksep/zod-shared';

const useMaterials = () => {
  /**
   * Возвращает дефицит по материалам
   * @param dto
   * @returns
   */
  const fetchDeficitMaterial = async (
    dto: GetMaterialDeficitDto
  ): Promise<IResponseRowsPagination<ModelMaterial>> => {
    const result = await serverApi.post('/material/deficits', dto, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает материал с заказами покупателей и заказами склада
   * @param id
   * @returns
   */
  const fetchShipmentAndOrders = async (id: number): Promise<ModelMaterial> => {
    const result = await serverApi.get(`/material/shipments/${id}`, {
      parsed: true
    });
    return result;
  };

  return {
    fetchDeficitMaterial,
    fetchShipmentAndOrders
  };
};

export default useMaterials;
