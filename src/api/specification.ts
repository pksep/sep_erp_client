import serverApi from '@/utils/api/server-api';
import { FirstLevelChildrenResponse, IzdType } from '@pksep/zod-shared';

const useSpecification = () => {
  const fetchGetFirstLevelChildren = async (dto: {
    itemId: number;
    itemType: IzdType.product | IzdType.cbed | IzdType.detal;
  }): Promise<FirstLevelChildrenResponse> => {
    const response = await serverApi.post(
      `/specification/first-level-children`,
      dto,
      {
        parsed: true
      }
    );

    return response;
  };

  return {
    fetchGetFirstLevelChildren
  };
};

export default useSpecification;
