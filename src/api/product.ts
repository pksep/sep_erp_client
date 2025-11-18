import serverApi from '@/utils/api/server-api';
import {
  GetDeficitDtoZodType,
  IResponseRowsPagination,
  ModelProductDeficit
} from '@pksep/zod-shared';

const useProduct = () => {
  /**
   * Возвращает все дефицитные позиции для Изделия
   * @returns
   */
  const fetchDeficit = async (
    data: GetDeficitDtoZodType
  ): Promise<IResponseRowsPagination<ModelProductDeficit>> => {
    const result = await serverApi.post(`/product/deficits`, data, {
      parsed: true
    });

    return result;
  };

  return {
    fetchDeficit
  };
};

export default useProduct;
