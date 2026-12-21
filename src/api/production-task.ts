import type { IProductionTaskOperationResponse } from './interface/production-task-operation-response';
import type { IResourceQueueStartOptions } from './interface/resource-queue-start-options';
import { parseResourceQueueSnapshot } from './extensions/parse-resource-queue-snapshot';

import type {
  ResourceQueueMove,
  ResourceQueuePreview,
  ResourceQueueRef,
  ResourceQueueTableRow,
  ResourceQueuePromote,
  ResourceQueueReset,
  ResourceQueueSnapshot,
  ResourceQueueTaskStart
} from '@/api/interface/resource-queue-snapshot';
import {
  GetProductionTaskByEquipmentDtoZodType,
  ModelEquipment,
  ModelStartDetalTime,
  IGetByEquipment,
  IGetByUser,
  HolidayConfig,
  ITotalTimeData,
  GetProductionTaskByUserDtoZodType,
  GetProductionTaskDtoZodType,
  IPaginationReturnData,
  ModelUser,
  ModelProductionTask,
  ModelProductionOperationPos,
  QueueResponseType,
  SetStartTimeDtoZodType,
  GetPercentCreatedByProductionTasksDtoZodType,
  StockOrderType,
  IgetTaskByOperations,
  CreateProductionOperationPosZodType,
  ICreateProductionOperationPos,
  IzdType,
  OnlineBoardWorkingDtoZodType,
  GetDeficitsDetalByProductionTaskDtoZodType,
  PlanForProductionTaskDtoZodType,
  ProductionTaskByEntityDtoZodType,
  OrdersSummaryByEntityRowZodType,
  ProductionTaskWithSubtasksZodType,
  ProductionTaskListItemZodType,
  ReorderProductionTasksDtoZodType,
  ReorderProductionTasksResponseZodType,
  SplitProductionTaskDtoZodType,
  GetProductionTaskDisplayNumbersDtoZodType,
  ProductionTaskDisplayNumberZodType,
  CreateProductionTaskDtoZodType,
  UpdateProductionTaskDtoZodType,
  ChangeDueDateDto,
  GetTOperationsListDtoZodType,
  GetResultWorksDtoZodType,
  ResultWorksData,
  EnumSubdivision,
  IUnicalUsers,
  ModelStartTime
} from '@pksep/zod-shared';
import { ResourceWorkdaySchema, type ResourceWorkday } from '@pksep/zod-shared';

import type { ResourceQueueScope } from '@pksep/zod-shared';

import type { IGetOperarationListResponse } from '@/stores/interfaces/production-task';
import type { IProductionTaskEquipmentOverview } from '@/api/interface/production-task-equipment-overview.interface';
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
import type { IProductionTaskPlanResponse } from './interface/production-task-plan.interface';
import type { IWorkloadCalendarResponse } from './interface/workload-calendar-response.interface';
import type { IWorkloadCalendarRequest } from './interface/workload-calendar-request.interface';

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
  /** Включает персональную работу в общий автоматический расчёт ресурса. */
  const fetchMakeResourceWorkAutomatic = async (
    data: ResourceQueuePromote
  ): Promise<ResourceQueueSnapshot> =>
    parseResourceQueueSnapshot(
      await serverApi.put('/production-task/resource-queue/automatic', data, {
        parsed: true
      })
    );

  /** Сохраняет персональную дату задачи с пересчётом общей очереди. */
  const fetchResourceTaskStart = async (
    data: ResourceQueueTaskStart
  ): Promise<ResourceQueueSnapshot> =>
    parseResourceQueueSnapshot(
      await serverApi.put('/production-task/resource-queue/task-start', data, {
        parsed: true
      })
    );
  /** Читает действующие нормы ресурса для расчёта начала задачи в календаре ПЗ. */
  const fetchResourceWorkCalendar = async (
    scope: ResourceQueueScope
  ): Promise<ResourceWorkday[]> => {
    const rows = await serverApi.post<ResourceWorkday[]>(
      '/production-task/resource-work-calendar',
      scope,
      { parsed: true }
    );

    return ResourceWorkdaySchema.array().parse(rows);
  };

  /** Сохраняет норму одного дня через штатный пересчёт календаря ресурса. */
  const fetchSetResourceWorkday = async (
    data: ResourceWorkday
  ): Promise<ResourceWorkday> => {
    // Сервер связывает норму с типом ресурса, его ID и конкретной датой.
    const result = await serverApi.post<ResourceWorkday>(
      '/production-task/resource-workday',
      data,
      {
        parsed: true
      }
    );

    return ResourceWorkdaySchema.parse(result);
  };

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
  ): Promise<IProductionTaskPlanResponse> => {
    // Отправляем параметры плана через единый HTTP-клиент приложения.
    const response = await serverApi.post('/production-task/by-plan', data, {
      parsed: true
    });

    // Возвращаем плоскую страницу для локального состояния формы ПЗ.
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
  ): Promise<IProductionTaskOperationResponse> => {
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
   * @param normalizeRange Нормализовать диапазон дат для экранов.
   * @returns
   */
  const fetchGetTaskByEquipment = async (
    data: GetProductionTaskByEquipmentDtoZodType,
    normalizeRange = true
  ): Promise<{
    queueViolation?: ResourceQueueRef | null;
    positions: IGetByEquipment[];
    equipment: ModelEquipment;
  }> => {
    // Вызов из store передаёт исходный DTO, а экраны сохраняют нормализацию диапазона.
    const range = normalizeRange
      ? getOptionalTimeForRequest(data.range as IRangeForDatePicker)
      : data.range;

    const response = await serverApi.post(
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
   * @param normalizeRange Нормализовать диапазон дат для экранов.
   * @returns
   */
  const fetchGetTaskByUser = async (
    data: GetProductionTaskByUserDtoZodType,
    normalizeRange = true
  ): Promise<{
    queueViolation?: ResourceQueueRef | null;
    queueViolations?: ResourceQueueRef[];
    queueRows?: ResourceQueueTableRow[];
    queueCalendar?: HolidayConfig;
    positions: IGetByUser[];
    totalData: ITotalTimeData;
    user: ModelUser;
  }> => {
    // Вызов из store передаёт исходный DTO, а экраны сохраняют нормализацию диапазона.
    const range = normalizeRange
      ? getOptionalTimeForRequest(data.range as IRangeForDatePicker)
      : data.range;

    const response = await serverApi.post(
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
  const fetchGetStartTimeByUserID = async (
    userId: number
  ): Promise<ModelStartTime | null> => {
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
    time: string,
    options: IResourceQueueStartOptions = {}
  ): Promise<ModelStartDetalTime> => {
    const res = await serverApi.post(
      `/production-task/set/start/time/detal`,
      {
        equipmentId,
        time,
        ...options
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
    data: SetStartTimeDtoZodType & IResourceQueueStartOptions
  ): Promise<ModelStartTime> => {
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

  /** Получает полную очередь ресурса с точками вставки выбранной строки. */
  const fetchResourceQueue = async (
    data: ResourceQueuePreview
  ): Promise<ResourceQueueSnapshot> => {
    const result = await serverApi.post(
      '/production-task/resource-queue/preview',
      data,
      { parsed: true }
    );

    // Совместимый parser сохраняет персональные задачи и календарь до обновления shared.
    return parseResourceQueueSnapshot(result);
  };

  /** Вставляет строку в локальную последовательность без перестановки целых ПЗ. */
  const fetchMoveResourceQueue = async (
    data: ResourceQueueMove
  ): Promise<ResourceQueueSnapshot> => {
    const result = await serverApi.put(
      '/production-task/resource-queue/order',
      data,
      { parsed: true }
    );

    return parseResourceQueueSnapshot(result);
  };

  /** Расставляет полную очередь исполнителя по срокам и текущей просрочке. */
  const fetchFormExecutorQueue = async (
    data: Omit<ResourceQueueReset, 'source'>
  ): Promise<ResourceQueueSnapshot> => {
    const result = await serverApi.put(
      '/production-task/resource-queue/form-executor',
      data,
      { parsed: true }
    );

    return parseResourceQueueSnapshot(result);
  };

  /** Снимает ручные начала и порядок только выбранной производственной очереди. */
  const fetchResetResourceQueue = async (
    data: ResourceQueueReset
  ): Promise<ResourceQueueSnapshot> => {
    const result = await serverApi.put(
      '/production-task/resource-queue/reset',
      data,
      { parsed: true }
    );

    return parseResourceQueueSnapshot(result);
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
    data: IWorkloadCalendarRequest
  ): Promise<IWorkloadCalendarResponse[]> => {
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
  ): Promise<QueueResponseType<boolean>> => {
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
    // Передаем signal в serverApi, чтобы вызывающий компонент мог отменять запрос.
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
    // Передаем signal в serverApi, чтобы компонент мог отменять устаревшие запросы.
    const res = await serverApi.post(`/production-task/detal/deficit`, dto, {
      parsed: true,
      requset: {
        signal
      }
    });

    return res;
  };

  /** Создаёт ПЗ через серверную очередь и возвращает её ответ. */
  const fetchCreateProductionTask = async (
    data: CreateProductionTaskDtoZodType
  ): Promise<QueueResponseType<ModelProductionTask>> => {
    // Очередь на сервере сохраняет прежний порядок создания и событий.
    const result = await serverApi.post('/production-task/', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу ПЗ вместе с операциями. */
  const fetchProductionTasksWithOperations = async (
    data: GetProductionTaskDtoZodType
  ): Promise<IPaginationReturnData<ModelProductionTask>> => {
    // Передаём прежние параметры пагинации без преобразования.
    const result = await serverApi.post(
      '/production-task/list-with-operations',
      data,
      { parsed: true }
    );

    return result;
  };

  /** Обновляет срок готовности ПЗ. */
  const fetchUpdateProductionTaskDueDate = async (
    data: ChangeDueDateDto
  ): Promise<ModelProductionTask> => {
    // Сервер выполняет сохранение и связанные перерасчёты.
    const result = await serverApi.put('/production-task/due-date', data, {
      parsed: true
    });

    return result;
  };

  /** Обновляет производственное задание. */
  const fetchUpdateProductionTask = async (
    data: UpdateProductionTaskDtoZodType
  ): Promise<ModelProductionTask> => {
    // Используем тот же endpoint обновления ПЗ.
    const result = await serverApi.put('/production-task/', data, {
      parsed: true
    });

    return result;
  };

  /** Возвращает процент готовности производственного задания. */
  const fetchProductionTaskPercent = async (
    data: GetPercentCreatedByProductionTasksDtoZodType,
    productionTaskId?: number | null,
    requiredQuantity?: number | null
  ): Promise<number> => {
    // Необходимое количество одинаково для строки шапки и расчёта готовности.
    const query = new URLSearchParams();

    if (productionTaskId)
      query.set('productionTaskId', String(productionTaskId));
    if (requiredQuantity != null)
      query.set('requiredQuantity', String(requiredQuantity));

    const queryString = query.toString();
    const productionTaskQuery = queryString ? `?${queryString}` : '';
    const result = await serverApi.get(
      `/production-task/percent/${data.productionType}/${data.id}${productionTaskQuery}`,
      { parsed: true }
    );

    return result;
  };

  /** Возвращает общее число производственных заданий. */
  const fetchProductionTaskCount = async (): Promise<number> => {
    // Счётчик вычисляется сервером.
    const result = await serverApi.get('/production-task/count', {
      parsed: true
    });

    return result;
  };

  /** Возвращает задачи сотрудников указанного подразделения. */
  const fetchTasksForAllUsers = async (
    subdivisionType: EnumSubdivision
  ): Promise<IUnicalUsers[]> => {
    // Тип подразделения остаётся частью пути.
    const result = await serverApi.get(
      `/production-task/for-all-users/${subdivisionType}`,
      { parsed: true }
    );

    return result;
  };

  /** Возвращает задачи оборудования с опциональным фильтром операций. */
  const fetchTasksForAllEquipment = async (
    typeOperationId?: string | number
  ): Promise<IProductionTaskEquipmentOverview> => {
    // При отсутствии фильтра оставляем прежний путь без query.
    const query = typeOperationId ? `?typeOperationId=${typeOperationId}` : '';
    const result = await serverApi.get(
      `/production-task/for-all-equipments${query}`,
      { parsed: true }
    );

    return result;
  };

  /** Загружает типы операций для выбранных ПЗ. */
  const fetchTOperationsList = async (
    data: GetTOperationsListDtoZodType
  ): Promise<IGetOperarationListResponse[]> => {
    // URLSearchParams старого клиента сериализовал массив через запятую.
    const query = new URLSearchParams({
      productionTaskIds: data.productionTaskIds.join(','),
      productionOperationType: String(data.productionOperationType)
    });
    const result = await serverApi.get(
      `/production-task/toperations-list?${query.toString()}`,
      { parsed: true }
    );

    return result;
  };

  /** Возвращает результаты работ за выбранный период. */
  const fetchProductionTaskResultWorks = async (
    data: GetResultWorksDtoZodType
  ): Promise<ResultWorksData[]> => {
    // Передаём DTO без изменения фильтров.
    const result = await serverApi.post('/production-task/result-works', data, {
      parsed: true
    });

    return result;
  };

  /** Архивирует позицию операции производственного задания. */
  const fetchDeleteProductionTaskPosition = async (
    id: number
  ): Promise<ModelProductionOperationPos> => {
    // Сервер выполняет архивирование через существующее событие.
    const result = await serverApi.delete(
      `/production-task/ban/operation/pos/${id}`,
      { parsed: true }
    );

    return result;
  };

  return {
    fetchSetResourceWorkday,
    fetchResourceWorkCalendar,
    fetchCreateProductionTask,
    fetchProductionTasksWithOperations,
    fetchUpdateProductionTaskDueDate,
    fetchUpdateProductionTask,
    fetchProductionTaskPercent,
    fetchProductionTaskCount,
    fetchTasksForAllUsers,
    fetchTasksForAllEquipment,
    fetchTOperationsList,
    fetchProductionTaskResultWorks,
    fetchDeleteProductionTaskPosition,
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
    fetchResourceQueue,
    fetchMakeResourceWorkAutomatic,
    fetchResourceTaskStart,
    fetchMoveResourceQueue,
    fetchResetResourceQueue,
    fetchFormExecutorQueue,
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
