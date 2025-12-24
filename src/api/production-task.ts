import {
  GetProductionTaskByOperationDto,
  IGetByOperation,
  ModelTypeOperation
} from '@pksep/zod-shared';
import serverApi from '@/utils/api/server-api';

const useProductionTask = () => {
  const fetchProductionTaskByTOperation = async (
    data: GetProductionTaskByOperationDto
  ): Promise<{
    positions: IGetByOperation[];
    operation: ModelTypeOperation;
  }> => {
    const res = await serverApi.post(`/production-task/by-operation`, data, {
      parsed: true
    });

    return res;
  };

  return { fetchProductionTaskByTOperation };
};

export default useProductionTask;
