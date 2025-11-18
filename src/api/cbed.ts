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
    const result = await serverApi.post(`api/cbed/deficits`, data, {
      parsed: true
    });

    return result;
  };

  return {
    fetchPaginateDeficit
  };
};

export default useCbed;
