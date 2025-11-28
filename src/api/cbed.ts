import serverApi from '@/utils/api/server-api';
import {
  GetDeficitDtoZodType,
  IResponseRowsPagination,
  ModelCbed
} from '@pksep/zod-shared';

const useCbed = () => {
  const fetchPaginateDeficit = async (
    data: GetDeficitDtoZodType
  ): Promise<IResponseRowsPagination<ModelCbed>> => {
    const result = await serverApi.post(`/cbed/deficits`, data, {
      parsed: true
    });

    return result;
  };

  /**
   * Возвращает родительские ПЗ по id сборки
   * @param id
   * @returns
   */
  const fetchGetRelativesProductionTask = async (id: number) => {
    const res = await serverApi.get(`/cbed/relatives/production/task/${id}`, {
      parsed: true
    });
    return res;
  };

  return {
    fetchPaginateDeficit,
    fetchGetRelativesProductionTask
  };
};

export default useCbed;
