import serverApi from '@/utils/api/server-api';
import {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType,
  IPaginationReturnData
} from '@pksep/zod-shared';

const useActions = () => {
  /**
   * Возвращает список действий по параметрама
   * @param data
   * @returns
   */
  const fetchActionsByObject = async (
    data: ActionsByParamDtoZodType
  ): Promise<IPaginationReturnData<ActionWithParsedTextType>> => {
    const response = await serverApi.post(`/actions/get-by-params`, data, {
      parsed: true
    });

    return response;
  };

  return {
    fetchActionsByObject
  };
};

export default useActions;
