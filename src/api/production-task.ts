import {
  GetProductionTaskByEquipmentDtoZodType,
  GetProductionTaskByOperationDto,
  IGetByOperation,
  ModelEquipment,
  ModelStartDetalTime,
  ModelTypeOperation,
  IGetByEquipment,
  IGetByUser,
  ITotalTimeData,
  GetProductionTaskByUserDtoZodType,
  ModelUser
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
   * Возвращает оборудование и опрации, которые прикреплены к нему
   * @param data
   * @returns
   */
  const fetchGetTaskByEquipment = (
    data: GetProductionTaskByEquipmentDtoZodType
  ): Promise<{
    positions: IGetByEquipment[];
    equipment: ModelEquipment;
  }> => {
    const response = serverApi.post(`/production-task/by-equipment`, data, {
      parsed: true
    });

    return response;
  };

  /**
   * Возвращает пользователя и операции, которые прикреплены к нему
   * @param data
   * @returns
   */
  const fetchGetTaskByUser = (
    data: GetProductionTaskByUserDtoZodType
  ): Promise<{
    positions: IGetByUser[];
    totalData: ITotalTimeData;
    user: ModelUser;
  }> => {
    const response = serverApi.post(`/production-task/by-user`, data, {
      parsed: true
    });

    return response;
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
   * Вовзращает стартовую дату по id оборудования
   * @param equipmentId
   * @returns
   */
  const fetchGetStartTimeDetalByEquipmentId = async (
    equipmentId: number
  ): Promise<ModelStartDetalTime> => {
    const res = await serverApi.get(
      `/production-task/get/start/time/detal/${equipmentId}`,
      {
        parsed: true
      }
    );
    return res;
  };

  /**
   * Устанавливает новую дату старта по id оборудования
   * @param equipmentId
   * @param time
   * @returns
   */
  const fetchSetStartTimeDetalByEquipmentId = async (
    equipmentId: number,
    time: string
  ): Promise<ModelStartDetalTime> => {
    const res = await serverApi.post(
      `/production-task/set/start/time/detal`,
      {
        equipmentId,
        time
      },
      {
        parsed: true
      }
    );

    return res;
  };

  /**
   * Изменяет очередь операции
   * @param operationPosId
   * @param detalIdx
   * @returns
   */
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
    fetchGetStartTimeDetalByEquipmentId,
    fetchSetStartTimeDetalByEquipmentId,
    fetchChangeDetalIdxByOperationPosId,
    fetchGetTaskByEquipment,
    fetchGetTaskByUser
  };
};

export default useProductionTask;
