import {
  GetProductionTaskByOperationDto,
  IGetByOperation,
  ModelStartDetalTime,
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

  /**
   * Вовзращает стартовую дату по id типа операции
   * @param typeOperationId
   * @returns
   */
  const fetchGetStartTimeDetalByOperationId = async (
    typeOperationId: number
  ): Promise<ModelStartDetalTime> => {
    const res = await serverApi.get(
      `/production-task/get/start/time/detal/${typeOperationId}`,
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Устанавливает новую дату старта по id типа операции
   * @param typeOperationId
   * @param time
   * @returns
   */
  const fetchSetStartTimeDetalByOperationId = async (
    typeOperationId: number,
    time: string
  ): Promise<ModelStartDetalTime> => {
    const res = await serverApi.post(
      `/production-task/set/start/time/detal`,
      {
        typeOperationId,
        time
      },
      {
        parsed: true
      }
    );

    return res;
  };

  const fetchChangeDetalIdxByOperationPosId = async (
    operationPosId: number,
    detalIdx: number
  ): Promise<void> => {
    const res = await serverApi.put(
      `/production-task/change/detal/index/${detalIdx}/${operationPosId}`,
      undefined,
      {
        parsed: true
      }
    );

    return res;
  };

  return {
    fetchProductionTaskByTOperation,
    fetchSetEquipmentToProductionTaskItem,
    fetchGetStartTimeDetalByOperationId,
    fetchSetStartTimeDetalByOperationId,
    fetchChangeDetalIdxByOperationPosId
  };
};

export default useProductionTask;
