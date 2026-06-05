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
  GetProductionTaskDtoZodType,
  IPaginationReturnData,
  ModelUser,
  ModelProductionTask,
  QueueResponseType,
  SetStartTimeDtoZodType,
  GetPercentCreatedByProductionTasksDtoZodType,
  StockOrderType,
  UpdateProductionTaskREsponsibleDtoZodType,
  IgetTaskByOperations,
  CreateProductionOperationPosZodType,
  IzdType,
  ActionEntityTypes,
  WorkloadByEntityDtoZodType,
  IWorkloadByEntityResponse,
  ModelMetaloworking,
  ModelAssemble,
  ITotalTimeForOnlineBoard,
  OnlineBoardWorkingDtoZodType
} from '@pksep/zod-shared';
import serverApi from '@/utils/api/server-api';
import { getTimeForRequest } from '@/utils/date/default-date';

const useProductionTask = () => {
  /**
   * Возвращает список производственных заданий с пагинацией
   * @param data - параметры фильтрации и пагинации
   * @returns страница производственных заданий
   */
  const fetchGetProductionTaskPagination = async (
    data: GetProductionTaskDtoZodType
  ): Promise<IPaginationReturnData<ModelProductionTask>> => {
    const response = await serverApi.post(`/production-task/list`, data, {
      parsed: true
    });

    return response;
  };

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
    let range = undefined;

    if (data?.range?.start || data?.range?.end) {
      range = getTimeForRequest(data.range);
    }

    const res = await serverApi.post(
      `/production-task/by-operation`,
      { ...data, range },
      {
        parsed: true
      }
    );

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
    let range = undefined;

    if (data?.range?.start || data?.range?.end) {
      range = getTimeForRequest(data.range);
    }

    const response = serverApi.post(
      `/production-task/by-equipment`,
      { ...data, range },
      {
        parsed: true
      }
    );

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
    let range = undefined;

    if (data?.range?.start || data?.range?.end) {
      range = getTimeForRequest(data.range);
    }

    const response = serverApi.post(
      `/production-task/by-user`,
      { ...data, range },
      {
        parsed: true
      }
    );

    return response;
  };

  /**
   * Возвращает одну производственную задачу по id.
   * Используется в фильтрах для восстановления стартового состояния из query.
   * @param productionTaskId
   * @returns
   */
  const fetchProductionTaskById = async (
    productionTaskId: number
  ): Promise<ModelProductionTask | null> => {
    const response = await serverApi.get(
      `/production-task/by-id/${productionTaskId}`,
      {
        parsed: true
      }
    );

    return response || null;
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
   * Меняет исполнителя в задаче
   * @param data
   * @returns
   */
  const fetchSetResponsibleToProductionTaskItem = async (
    data: UpdateProductionTaskREsponsibleDtoZodType
  ): Promise<boolean> => {
    const res = await serverApi.put(
      `/production-task/set/responsible/${data.productionPosId}/${data.userId}`,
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
   * Получаем стартовую дату по id пользователя
   * @param userId
   * @returns
   */
  const fetchGetStartTimeByUserID = async (userId: number) => {
    const res = await serverApi.get(
      `/production-task/get/start/time/${userId}`,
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
   * Устанавливает нвую дату старта по id пользователя
   * @param data
   * @returns
   */
  const fetchSetStartTimeByUserId = async (
    data: SetStartTimeDtoZodType
  ): Promise<void> => {
    const res = await serverApi.post(`/production-task/set/start/time`, data, {
      parsed: true
    });

    return res;
  };

  /**
   * Изменяет очередь по opreationPosId
   * @param id
   * @param index
   * @returns
   */
  const fetchSetOrderIndex = async (
    idx: number,
    operationPosId: number
  ): Promise<QueueResponseType<ModelProductionTask>> => {
    const res = await serverApi.put(
      `/production-task/change/index/${idx}/${operationPosId}`,
      undefined,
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

  /**
   * Возвращает задачи с операциями
   * @param entityId
   * @param entityType
   * @returns
   */
  const fetchTaskByOperation = async (
    entityId: number,
    entityType: StockOrderType,
    operationId: number,
    productionId?: number
  ): Promise<IgetTaskByOperations> => {
    const response = await serverApi.post(
      `/production-task/tasks/operations`,
      {
        entityType: entityType,
        productionEntityId: entityId,
        operationId: operationId,
        productionTaskId: productionId
      },
      {
        parsed: true
      }
    );

    return response;
  };

  const fetchNeedsByProductionTask = async (
    data: GetPercentCreatedByProductionTasksDtoZodType
  ): Promise<number> => {
    const result = await serverApi.get(
      `/production-task/shipment/${data.productionType}/${data.id}`,
      {
        parsed: true
      }
    );
    return result;
  };

  const fetchAddingProductionTaskPosition = async (
    data: CreateProductionOperationPosZodType
  ): Promise<void> => {
    const response = await serverApi.post(
      `/production-task/create/operation/pos`,
      data,
      {
        parsed: true
      }
    );

    return response;
  };

  const fetchGetRelativeDateForEntity = async (
    id: number,
    type: IzdType
  ): Promise<{
    relativeDate: Date | null;
    relativeType: ActionEntityTypes | null;
    relativeId: number | null;
    productionOperationPositionsIds: number[];
  }> => {
    const response = await serverApi.get(
      `/production-task/get/relative/date/${type}/${id}`,
      {
        parsed: true
      }
    );

    return response;
  };

  const fetchWorkloadByEntity = async (
    data: WorkloadByEntityDtoZodType
  ): Promise<IWorkloadByEntityResponse[]> => {
    const response = await serverApi.post(
      `/production-task/workload-by-entity`,
      data,
      {
        parsed: true
      }
    );

    return response;
  };

  /**
   * Обновляет позицию по операции
   * @param data
   * @returns
   */
  const fetchUpdateProductionTaskPositions = async (
    data: CreateProductionOperationPosZodType
  ): Promise<void> => {
    const result = await serverApi.put(
      `/production-task/update/operation/pos`,
      data,
      {
        parsed: true
      }
    );

    return result;
  };

  const fetchOnlineBoard = async (
    dto: OnlineBoardWorkingDtoZodType,
    signal: AbortSignal
  ): Promise<
    IPaginationReturnData<ModelMetaloworking | ModelAssemble> & {
      complect: number[];
      resultTime: ITotalTimeForOnlineBoard;
    }
  > => {
    const res = await serverApi.post(`/online-board/list`, dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  return {
    fetchProductionTaskById,
    fetchGetProductionTaskPagination,
    fetchProductionTaskByTOperation,
    fetchSetEquipmentToProductionTaskItem,
    fetchGetStartTimeDetalByEquipmentId,
    fetchSetStartTimeDetalByEquipmentId,
    fetchChangeDetalIdxByOperationPosId,
    fetchGetTaskByEquipment,
    fetchGetTaskByUser,
    fetchGetStartTimeByUserID,
    fetchSetOrderIndex,
    fetchSetStartTimeByUserId,
    fetchNeedsByProductionTask,
    fetchTaskByOperation,
    fetchSetResponsibleToProductionTaskItem,
    fetchAddingProductionTaskPosition,
    fetchGetRelativeDateForEntity,
    fetchWorkloadByEntity,
    fetchUpdateProductionTaskPositions,
    fetchOnlineBoard
  };
};

export default useProductionTask;
