import {
  GetProductionTaskByOperationDto,
  IGetByOperation,
  ModelTypeOperation
} from '@pksep/zod-shared';
import serverApi from '@/utils/api/server-api';

const useProductionTask = () => {
  /**
   * Возвращает задачи по операции
   * @param data
   * @returns
   */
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

  /**
   * Меняет оборудование в задаче у позиции
   * @param opertionPosId
   * @param equipmentId
   * @returns
   */
  const fetchSetEquipmentToProductionTaskItem = async (
    opertionPosId: number,
    equipmentId: number
  ): Promise<boolean> => {
    const res = await serverApi.put(
      `/production-task/set/equipment/${opertionPosId}/${equipmentId}`,
      undefined,
      {
        parsed: true
      }
    );

    return res;
  };

  return {
    fetchProductionTaskByTOperation,
    fetchSetEquipmentToProductionTaskItem
  };
};

export default useProductionTask;
