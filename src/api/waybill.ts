import serverApi from '@/utils/api/server-api';
import {
  DateRangeType,
  IPaginationReturnData,
  ModelWaybill,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';

const useWaybill = () => {
  /**
   * Возвращает набор приходов
   * @param data
   * @returns
   */
  const fetchWaybills = async (data: {
    page: number;
    dateRange?: DateRangeType;
    typeComing?: WaybilTypeComingEnums | null;
    searchString?: string;
  }): Promise<IPaginationReturnData<ModelWaybill>> => {
    const res = await serverApi.post(`/waybill/pagination`, data, {
      parsed: true
    });

    return res;
  };

  return {
    fetchWaybills
  };
};

export default useWaybill;
