import {
  GetProductionTaskByEquipmentDtoZodType,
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
  IgetTaskByOperations,
  CreateProductionOperationPosZodType,
  ICreateProductionOperationPos,
  IzdType,
  WorkloadByEntityDtoZodType,
  IWorkloadByEntityResponse,
  OnlineBoardWorkingDtoZodType,
  GetDeficitsDetalByProductionTaskDtoZodType,
  ModelAssemble,
  ModelMetaloworking,
  PlanForProductionTaskDtoZodType,
  ProductionTaskByEntityDtoZodType,
  OrdersSummaryByEntityRowZodType,
  ProductionTaskWithSubtasksZodType,
  ProductionTaskListItemZodType,
  ReorderProductionTasksDtoZodType,
  ReorderProductionTasksResponseZodType,
  SplitProductionTaskDtoZodType,
  GetProductionTaskDisplayNumbersDtoZodType,
  ProductionTaskDisplayNumberZodType
} from '@pksep/zod-shared';
import type { TOrdersSummaryByEntityResponse } from './interface/orders-summary-by-entity-response.type';
import serverApi from '@/utils/api/server-api';
import { getOptionalTimeForRequest } from '@/utils/date/default-date';
import {
  IGetProductionTaskByOperationPayload,
  IOnlineBoardProductionMOResponse,
  IOnlineBoardResponse
} from '@/api/interface/interface';
import { IRangeForDatePicker } from '@pksep/yui';
import { UpdateProductionTaskREsponsibleDtoZodType } from '@pksep/zod-shared/dist/production-tasks/dto/update-responsible.dto';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';
import type { ISetOperationPositionStartTimePayload } from '@/api/interface/set-operation-position-start-time.interface';
import type { OperationAssignmentsPayload } from '@/components/Production/interface/operation-assignment-split';

export type IOrdersSummaryByEntityRow = OrdersSummaryByEntityRowZodType & {
  shipmentWarehouseReadinessDate?: string | Date | null;
  shipment_warehouse_readiness_date?: string | Date | null;
};
export type IOrdersSummaryByEntityResponse = {
  rows: IOrdersSummaryByEntityRow[];
  totalOrderNeed: number;
  totalQuantityByStockOrder: number;
  totalStockOrderNeed: number;
  totalDeficitWithPlannedIncoming: number;
  totalDeficit: number;
};

const useProductionTask = () => {
  /**
   * Возвращает пользовательские номера ПЗ для пачки внутренних id.
   * @param data - Внутренние идентификаторы производственных заданий.
   * @returns Найденные соответствия id и пользовательского номера.
   */
  const fetchProductionTaskDisplayNumbers = async (
    data: GetProductionTaskDisplayNumbersDtoZodType
  ): Promise<ProductionTaskDisplayNumberZodType[]> => {
    return serverApi.post<ProductionTaskDisplayNumberZodType[]>(
      '/production-task/display-numbers',
      data,
      {
        parsed: true
      }
    );
  };

  /**
   * Возвращает позиции плана для формирования производственного задания.
   * @param data Параметры фильтрации и пагинации позиций.
   * @returns Страница позиций плана для выбранного типа производства.
   */
  const fetchPlanForProductionTask = async (
    data: PlanForProductionTaskDtoZodType
  ): Promise<IPaginationReturnData<ModelMetaloworking[] | ModelAssemble[]>> => {
    // Отправляем параметры плана через единый HTTP-клиент приложения.
    const response = await serverApi.post('/production-task/by-plan', data, {
      parsed: true
    });

    // Возвращаем ответ для обновления состояния production-task store.
    return response;
  };

  /**
   * Возвращает список производственных заданий с пагинацией
   * @param data - параметры фильтрации и пагинации
   * @returns страница производственных заданий
   */
  const fetchGetProductionTaskPagination = async (
    data: GetProductionTaskDtoZodType
  ): Promise<IPaginationReturnData<ProductionTaskListItemZodType>> => {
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
    data: IGetProductionTaskByOperationPayload
  ): Promise<{
    positions: IGetByOperation[];
    operation: ModelTypeOperation;
  }> => {
    const range = getOptionalTimeForRequest(data.range as IRangeForDatePicker);

    const res = await serverApi.post(
      `/production-task/by-operation`,
      {
        ...data,
        range,
        requiredReadyRange: getOptionalTimeForRequest(
          data.requiredReadyRange as IRangeForDatePicker
        )
      },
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
    const range = getOptionalTimeForRequest(data.range as IRangeForDatePicker);

    const response = serverApi.post(
      `/production-task/by-equipment`,
      {
        ...data,
        range,
        requiredReadyRange: getOptionalTimeForRequest(
          data.requiredReadyRange as IRangeForDatePicker
        )
      },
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
    const range = getOptionalTimeForRequest(data.range as IRangeForDatePicker);

    const response = serverApi.post(
      `/production-task/by-user`,
      {
        ...data,
        range,
        requiredReadyRange: getOptionalTimeForRequest(
          data.requiredReadyRange as IRangeForDatePicker
        )
      },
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
  ): Promise<ProductionTaskWithSubtasksZodType | null> => {
    const response = await serverApi.get(
      `/production-task/by-id/${productionTaskId}`,
      {
        parsed: true
      }
    );

    return response || null;
  };

  /**
   * Создаёт разделённое ПЗ из доступной части позиции выбранного ПЗ.
   * @param sourceProductionTaskId - идентификатор исходного ПЗ
   * @param data - позиции, количества и назначения ответственных
   * @returns созданное разделённое ПЗ
   */
  const fetchSplitProductionTask = async (
    sourceProductionTaskId: number,
    data: SplitProductionTaskDtoZodType
  ): Promise<ModelProductionTask> => {
    // Сервер атомарно уменьшает исходную позицию и прикрепляет ребёнка к .0.
    const response = await serverApi.post<ModelProductionTask>(
      `/production-task/${sourceProductionTaskId}/subtasks`,
      data,
      { parsed: true }
    );

    // Эндпоинт обязан возвращать созданное разделённое ПЗ, а не текстовый ответ.
    if (
      !response ||
      typeof response !== 'object' ||
      response instanceof Blob ||
      response instanceof FormData
    ) {
      throw new Error(String(response));
    }

    return response;
  };

  /**
   * Передаёт часть сохранённой операции новому назначению.
   * @param operationPositionId Позиция операции ПЗ.
   * @param data Исходная доля, новый ресурс и количество.
   */
  const fetchSplitOperationPosition = async (
    operationPositionId: number,
    data: OperationAssignmentsPayload
  ): Promise<void> => {
    const { additionalAssignments, ...firstAssignment } =
      'assignments' in data ? {} : data;
    // Пакетная форма несовместима со старым сервером намеренно: он должен отклонить
    // весь запрос, а не сохранить первую строку, проигнорировав остальные.
    const payload =
      'assignments' in data
        ? data
        : additionalAssignments?.length
          ? { assignments: [firstAssignment, ...additionalAssignments] }
          : firstAssignment;

    await serverApi.post(
      `/production-task/operation-positions/${operationPositionId}/assignments`,
      payload,
      { parsed: true }
    );
  };

  /**
   * Перемещает любое ПЗ относительно другого в общей производственной очереди.
   * @param data - источник, цель и сторона размещения
   * @returns сохранённая глобальная позиция перемещённого ПЗ
   */
  const fetchReorderProductionTasks = async (
    data: ReorderProductionTasksDtoZodType
  ): Promise<ReorderProductionTasksResponseZodType> => {
    return serverApi.put<ReorderProductionTasksResponseZodType>(
      '/production-task/order',
      data,
      { parsed: true }
    );
  };

  /**
   * Возвращает производственные задания, связанные с выбранной сущностью.
   * @param data Тип и идентификатор производственной сущности.
   * @returns Список производственных заданий выбранной сущности.
   */
  const fetchProductionTasksByEntity = async (
    data: ProductionTaskByEntityDtoZodType,
    signal?: AbortSignal
  ): Promise<IProductionTaskByEntity[]> => {
    // Преобразуем параметры сущности в строку запроса для GET endpoint.
    const query = new URLSearchParams({
      entityId: String(data.entityId),
      entityType: String(data.entityType)
    });

    // Передаем параметры сущности через единый HTTP-клиент приложения.
    const response = await serverApi.get(
      `/production-task/by-entity?${query.toString()}`,
      {
        parsed: true,
        request: { signal }
      }
    );

    // Возвращаем типизированный список для отображения в таблице.
    return response;
  };

  /**
   * Возвращает производственные задания непосредственных родителей сущности.
   * @param data Тип и идентификатор дочерней производственной сущности.
   * @returns Список производственных заданий родителей первого уровня.
   */
  const fetchProductionTasksByFirstLevelParents = async (
    data: ProductionTaskByEntityDtoZodType
  ): Promise<IProductionTaskByEntity[]> => {
    // Преобразуем параметры дочерней сущности в строку запроса.
    const query = new URLSearchParams({
      entityId: String(data.entityId),
      entityType: String(data.entityType)
    });

    // Загружаем ПЗ непосредственных родителей через единый HTTP-клиент.
    const response = await serverApi.get(
      `/production-task/by-entity-first-level-parents?${query.toString()}`,
      {
        parsed: true
      }
    );

    // Возвращаем типизированный список родительских ПЗ.
    return response;
  };

  /**
   * Меняет оборудование в задаче у позиции
   * @param opertionPosId
   * @param equipmentId
   * @param assignmentId Доля операции; без неё меняется основной ресурс.
   * @returns
   */
  const fetchSetEquipmentToProductionTaskItem = async (
    opertionPosId: number,
    equipmentId: number,
    assignmentId?: number | null
  ): Promise<boolean> => {
    const res = await serverApi.put(
      `/production-task/set/equipment/${opertionPosId}/${equipmentId}${assignmentId != null ? `?assignmentId=${assignmentId}` : ''}`,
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
   * @param assignmentId Доля операции; без неё меняется основной ресурс.
   * @returns
   */
  const fetchSetResponsibleToProductionTaskItem = async (
    data: UpdateProductionTaskREsponsibleDtoZodType,
    assignmentId?: number | null
  ): Promise<boolean> => {
    const res = await serverApi.put(
      `/production-task/set/responsible/${data.productionPosId}/${data.userId}${assignmentId != null ? `?assignmentId=${assignmentId}` : ''}`,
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
   * Устанавливает или сбрасывает ручное начало позиции операции.
   * @param data - Идентификатор позиции и новая дата либо null для сброса.
   * @returns Завершение серверного перерасчёта.
   */
  const fetchSetOperationPositionStartTime = async (
    data: ISetOperationPositionStartTimePayload
  ): Promise<void> => {
    // Канонический endpoint одновременно сохраняет дату и пересчитывает очередь.
    await serverApi.put(
      '/production-task/operation-position/start-time',
      data,
      {
        parsed: true
      }
    );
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

  /** Добавляет позицию с исходным снимком операций для проверки актуальности. */
  const fetchAddingProductionTaskPosition = async (
    data: CreateProductionOperationPosZodType &
      Pick<ICreateProductionOperationPos, 'expectedOperations'>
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

  const fetchOrdersSummaryByEntity = async (
    entityType: IzdType,
    entityId: number
  ): Promise<TOrdersSummaryByEntityResponse> => {
    const response = await serverApi.get(
      `/production-task/orders-summary/${entityType}/${entityId}?refresh=${Date.now()}`,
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

  /**
   * Возвращает данные онлайн-доски по текущим фильтрам.
   * @param dto - Параметры фильтрации, сортировки и пагинации.
   * @param signal - Сигнал отмены устаревшего запроса.
   * @returns Страница данных онлайн-доски с итоговыми значениями.
   */
  const fetchOnlineBoard = async (
    dto: OnlineBoardWorkingDtoZodType,
    signal?: AbortSignal
  ): Promise<IOnlineBoardResponse> => {
    // Передаем signal в Reqi, чтобы вызывающий компонент мог отменять запрос.
    const res = await serverApi.post(`/online-board/list`, dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  /**
   * Возвращает данные онлайн-доски по производственным заданиям.
   * @param dto - Параметры фильтрации, сортировки и пагинации.
   * @param signal - Сигнал отмены устаревшего запроса.
   * @returns Страница данных онлайн-доски ПЗ с итоговыми значениями.
   */
  const fetchOnlineBoardProduction = async (
    dto: OnlineBoardWorkingDtoZodType,
    signal?: AbortSignal
  ): Promise<IOnlineBoardResponse> => {
    // Endpoint production-доски отличается только путем запроса.
    const res = await serverApi.post(`/online-board/production/list`, dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  /**
   * Возвращает дефицит деталей МО по ПЗ сборки для онлайн-доски.
   * @param dto - Параметры фильтрации, сортировки и пагинации.
   * @param signal - Сигнал отмены устаревшего запроса.
   * @returns Страница данных МО по ПЗ сборки с итоговыми значениями.
   */
  const fetchOnlineBoardProductionMO = async (
    dto: GetDeficitsDetalByProductionTaskDtoZodType,
    signal?: AbortSignal
  ): Promise<IOnlineBoardProductionMOResponse> => {
    // Передаем signal в Reqi, чтобы компонент мог отменять устаревшие запросы.
    const res = await serverApi.post(`/production-task/detal/deficit`, dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  return {
    fetchProductionTaskDisplayNumbers,
    fetchPlanForProductionTask,
    fetchProductionTaskById,
    fetchSplitProductionTask,
    fetchSplitOperationPosition,
    fetchReorderProductionTasks,
    fetchProductionTasksByEntity,
    fetchProductionTasksByFirstLevelParents,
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
    fetchSetOperationPositionStartTime,
    fetchNeedsByProductionTask,
    fetchTaskByOperation,
    fetchSetResponsibleToProductionTaskItem,
    fetchAddingProductionTaskPosition,
    fetchOrdersSummaryByEntity,
    fetchWorkloadByEntity,
    fetchUpdateProductionTaskPositions,
    fetchOnlineBoard,
    fetchOnlineBoardProduction,
    fetchOnlineBoardProductionMO
  };
};

export default useProductionTask;
