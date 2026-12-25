import { loadQueueViolationTarget } from '@/components/ProductionTask/utils/load-queue-violation-target';
import {
  getExecutiveDisplayRows,
  findExecutiveQueueViolation
} from '@/components/ProductionTask/utils/executive-display-rows';
import { applyResourceQueueOrder } from '@/components/ProductionTask/utils/resource-queue-order';
import { getManualStartTimeAdditionalHours } from '@/utils/date/get-manual-start-time-editor-value';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import {
  CreateProductionTaskUserExcelExportSchema,
  ExcelExportReportType,
  type CreateProductionTaskUserExcelExport
} from '@pksep/zod-shared';
import {
  IExecutiveBodyTotalProps,
  IExecutiveContentItem,
  IExecutiveMark,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import useProductionTask from '@/api/production-task';
import useFilters from '@/extensions/filters/use-filter';
import useCalendar from '@/extensions/use-calendar';
import { showMessage } from '@/utils';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  getOptionalTimeForRequest,
  getTimeHoursFromMinutes,
  getTimeMinutes
} from '@/utils/date/default-date';
import { ProductTypeEnum } from '@/utils/enums';
import { IRangeForDatePicker } from '@/utils/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromMinute } from '@/utils/time';
import {
  ITaskByUserResponse,
  ITaskByUserTableOptions,
  TaskByUserOperation,
  TaskByUserPosition
} from '@/views/Production/ProductionTask/interfaces/task-by-user-table';
import { isClientError } from '@pksep/reqi';
import {
  IzdType,
  ModelMarks,
  ModelUser,
  ProductionTaskResourceSortField,
  ProductionOperationType,
  StockOrderType,
  worksHors
} from '@pksep/zod-shared';
import { defaultExecutiveSort } from '@/components/ProductionTask/composables/use-executive-sorting';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { computed, reactive } from 'vue';
import { useRoute } from 'vue-router';

/**
 * Создает пустые итоговые значения таблицы.
 * @returns Итоговые значения для футера таблицы.
 */
const createEmptyTotalInfo = (): IExecutiveBodyTotalProps => {
  // Возвращаем новый объект, чтобы разные таблицы не делили ссылку.
  return {
    deficitTime: 0,
    remaining: 0,
    remainingForPt: 0,
    timeToPrepare: 0
  };
};

/**
 * Возвращает UI-тип сущности по entityType из API.
 * @param item - Строка производственного задания из API.
 * @returns Пара типа сущности и текстового обозначения.
 */
const getType = (item: TaskByUserPosition): [IzdType, ProductTypeEnum] => {
  // Деталь отображается как деталь.
  if (item.entityType === IzdType.detal) {
    return [IzdType.detal, ProductTypeEnum.detal];
  }

  // Сборочная единица отображается как СБ.
  if (item.entityType === IzdType.cbed) {
    return [IzdType.cbed, ProductTypeEnum.cbed];
  }

  // Изделие отображается как изделие.
  if (item.entityType === IzdType.product) {
    return [IzdType.product, ProductTypeEnum.product];
  }

  // Неизвестный тип безопасно показываем как деталь.
  return [IzdType.detal, ProductTypeEnum.detal];
};

/**
 * Возвращает первую дату отгрузки сущности.
 * @param entity - Строка производственного задания из API.
 * @returns Дата отгрузки или прочерк.
 */
const returnFirstDate = (entity: TaskByUserPosition): string => {
  // В старых ответах дата может лежать в shipment, поэтому читаем поле осторожно.
  const shipment = entity.shipment;

  // Форматируем дату в локальный формат для таблицы.
  return getLocalDate(shipment?.date_shipments, '-');
};

/**
 * Преобразует операцию API в короткое описание для ячейки таблицы.
 * @param dataOperation - Операция из API.
 * @param myQuantity - Количество по производственному заданию.
 * @param remaining - Остаток по операции.
 * @param isHasMaterial - Признак наличия материала.
 * @returns Описание операции для ExecutiveContent.
 */
const getOperation = (
  dataOperation: TaskByUserOperation,
  myQuantity: number,
  remaining: number,
  isHasMaterial: boolean
): IShortOperationItem => {
  // Собираем только поля, которые нужны таблице.
  return {
    operationDelays: dataOperation,
    id: dataOperation.id,
    typeOperationId: Number(dataOperation.name),
    name: String(dataOperation.fullName || dataOperation.name),
    // Ограничиваем только счётчик UI; исходные отметки сохраняются без изменений.
    complited: Math.min(dataOperation.countCreated || 0, myQuantity),
    total: myQuantity,
    dateExecute:
      dataOperation.calculateNeedsTime instanceof Date
        ? dataOperation.calculateNeedsTime.toISOString()
        : dataOperation.calculateNeedsTime,
    executionTime: worksHors(dataOperation, remaining),
    mainTime: dataOperation.mainTime,
    isCorrectDate: !!dataOperation.isCorrectDate,
    isHasMaterial,
    startTime: dataOperation.startTime
  };
};

/**
 * Возвращает время изготовления по основной операции.
 * @param item - Строка производственного задания из API.
 * @returns Время изготовления в формате чч:мм.
 */
const getTimeToProduction = (item: TaskByUserPosition): string => {
  // Основная операция может отсутствовать в неполных ответах.
  const operation = item.mainOperation;

  // Без операции показываем нулевое время.
  if (!operation) return getTimeFromMinute(0);

  // Считаем время по общей формуле из zod-shared.
  const timeInMinute = worksHors(operation, item.myQuantity);

  // Отдаем уже отформатированное значение.
  return getTimeFromMinute(timeInMinute);
};

/**
 * Преобразует отметку API в формат ExecutiveContent.
 * @param mark - Отметка о выполнении из API.
 * @returns Отметка для строки таблицы.
 */
const getMark = (mark: ModelMarks): IExecutiveMark => {
  // Перекладываем поля отметки в формат таблицы.
  return {
    id: mark.id,
    countComplited: mark.kol,
    dateExecution: getLocalDate(mark.date_build),
    timeExecution: getTimeMinutes(mark.execution_time)
  };
};

/**
 * Преобразует строку API в строку ExecutiveContent.
 * @param position - Строка производственного задания из API.
 * @returns Строка таблицы производственных заданий.
 */
const getProductionTaskProps = (
  position: TaskByUserPosition
): IExecutiveContentItem => {
  // Получаем типы для бейджа таблицы.
  const [type, typeLabel] = getType(position);

  // Маппинг типа позиции в тип производственной операции.
  const operationTypeAssign = {
    [StockOrderType.ass]: ProductionOperationType.assembly,
    [StockOrderType.metall]: ProductionOperationType.metalworking
  };

  // Возвращаем полную строку для ExecutiveContent.
  return {
    id: position.productionItemId,
    // В колонке «№ ПЗ» этой страницы выводим только пользовательский номер.
    numberTask: '',
    dateExecution: getLocalDate(position.productionTaskDueData, '-'),
    fabricationTime: String(
      position.metalloworkingTime + position.assembleTime
    ),
    productionTaskId: position.productionTaskId,
    idxByCurrentUser: position.idxByCurrentUser,
    createTimeMax: position.timeToPrepare,
    productionOperationpositionId: position.productionOperationPositionId,
    productionTaskDescription: position.productionTaskDescription,
    operationPositionId: position.operationPositionId || 0,
    type,
    typeLabel,
    entityId: position.entity.id,
    description: position.entity?.description,
    shipmentId: position.shipment_id || 0,
    mainShipment: position.mainShipment,
    designation: position.entity?.designation,
    name: position.entity?.name,
    attention: position.entity?.attention || false,
    isOrderedByStockOrder: position.isOrderedByStockOrder,
    entityCalculatedCreateTime: position.entityCalculatedCreateTime?.toString(),
    discontinued: position.entity?.discontinued || false,
    image: position.entity?.avaPath,
    dateShipment: returnFirstDate(position),
    countByProductionTask: position.myQuantity,
    operation: position.operationQuantity || 0,
    operationArr:
      position.techProcess?.operations?.sort((a, b) => a.idx - b.idx) || [],
    remaining: position.remainingByProductionTask,
    // Без доступного остатка из API разделение нельзя разрешать.
    transferableQuantity: position.transferableQuantity ?? 0,
    parentProductionTaskId: position.parentProductionTaskId,
    currentOperation: position.mainOperation
      ? getOperation(
          position.mainOperation,
          position.myQuantity,
          position.myQuantity,
          false
        )
      : null,
    prevOperation: position.prevOperation
      ? getOperation(
          position.prevOperation,
          position.productionPositionQuantity ?? position.myQuantity,
          position.productionPositionQuantity ?? position.myQuantity,
          false
        )
      : null,
    nextOperation: position.nextOperation
      ? getOperation(
          position.nextOperation,
          position.productionPositionQuantity ?? position.myQuantity,
          position.productionPositionQuantity ?? position.myQuantity,
          false
        )
      : null,
    marks: position.mainOperation?.marks?.map(getMark) || [],
    timeToPrepare: getTimeToProduction(position),
    operationPosId: position.operationPosId || 0,
    productionOperationType: operationTypeAssign[position.operationPosType],
    responsibleUser: position.responsibleUser,
    responsibleEquipment: position.mainEquipment ?? null,
    startTime: position.startTime
      ? getLocalDateAndTime(position.startTime, true)
      : '-',
    startTimeValue: position.startTime,
    calculatedStartTimeValue: position.calculatedStartTime,
    isManualStartTime: position.isManualStartTime,
    isCnc: 'isCnc' in position && position.isCnc === true,
    isManualQueuePosition: position.isManualQueuePosition,
    assignmentId: position.assignmentId ?? null,
    workStartCalcType: position.workStartCalcType,
    calculatedTime: String(position.planReadyTime || ''),
    requiredTime: String(position.calculatedCreateTime || ''),
    // Прибавка рассчитывается до округления просрочки для столбца таблицы.
    initialAdditionalHours: getManualStartTimeAdditionalHours(
      position.workStartReadinessDelay
    ),
    workStartReadinessDelay:
      position.workStartReadinessDelay == null
        ? '-'
        : getTimeHoursFromMinutes(position.workStartReadinessDelay),
    startTimeDelay:
      position.startTimeDelay == null
        ? '-'
        : getTimeHoursFromMinutes(position.startTimeDelay),
    calculatedStartTimeDelay:
      position.calculatedStartTimeDelay == null
        ? '-'
        : getTimeHoursFromMinutes(position.calculatedStartTimeDelay),
    productionDelay:
      position.productionDelay == null
        ? '-'
        : getTimeHoursFromMinutes(position.productionDelay),
    deltaTime: String(position.deltaTime)
  };
};

/**
 * Создает независимую модель таблицы заданий по пользователю.
 * @param options - Настройки фильтра расчета и query-ключей.
 * @returns State и методы управления таблицей.
 */
const useTaskByUserTable = (options: ITaskByUserTableOptions) => {
  const route = useRoute();
  const { setQueries } = useFilters();
  const { fetchGetTaskByUser, fetchSetResponsibleToProductionTaskItem } =
    useProductionTask();

  // Начальный диапазон приходит из query конкретной таблицы.
  const defaultRange: IRangeForDatePicker = {
    start: options.filters.startDate
      ? new Date(options.filters.startDate)
      : null,
    end: options.filters.endDate ? new Date(options.filters.endDate) : null
  };

  // useCalendar хранит range и нормализует изменения от YCalendar.
  const { range, handleChange: handleChangeRange } = useCalendar({
    defaultRange
  });

  // Второй календарь хранит только требуемую готовность текущей операции.
  const {
    range: requiredReadyRange,
    handleChange: handleChangeRequiredReadyRange
  } = useCalendar({
    defaultRange: {
      start: options.filters.readyStartDate
        ? new Date(options.filters.readyStartDate)
        : null,
      end: options.filters.readyEndDate
        ? new Date(options.filters.readyEndDate)
        : null
    }
  });

  const state = reactive<{
    data: ITaskByUserResponse;
    isScrolling: boolean;
    itemsCount: number;
    loader: boolean;
    isLocatingQueueViolation: boolean;
    page: number;
    positions: IExecutiveContentItem[];
    searchString: string;
    sort: ITableSortThItem<ProductionTaskResourceSortField>[];
    totalInfo: IExecutiveBodyTotalProps;
  }>({
    data: {
      positions: [],
      user: { login: '' } as ModelUser
    },
    isScrolling: false,
    itemsCount: 0,
    loader: false,
    isLocatingQueueViolation: false,
    page: 0,
    positions: [],
    searchString: options.filters.q || '',
    sort: [{ ...defaultExecutiveSort }],
    totalInfo: createEmptyTotalInfo()
  });

  let requestRevision = 0;
  let isRefreshing = false;
  let paginationRequest: Promise<void> | null = null;
  let scrollRequest: Promise<void> | null = null;

  /** Общая таблица смешивает задачи и ПЗ только при сортировке по началу вверх. */
  const sortByStartTime = computed<boolean>(() => {
    const [first] = state.sort;

    return (
      state.sort.length === 0 ||
      (state.sort.length === 1 &&
        first.sortField === defaultExecutiveSort.sortField &&
        first.sortDesc === defaultExecutiveSort.sortDesc)
    );
  });

  /** Проверяет полный снимок ПЗ и задачи, включённые в очередь исполнителя. */
  const queueViolation = computed<ResourceQueueRef | null>(() => {
    if (state.data.queueRows) {
      const positions = options.filters.boardTasksOnly
        ? []
        : state.data.queueRows.flatMap(row =>
            row.operationPositionId === undefined
              ? []
              : [
                  {
                    operationPositionId: row.operationPositionId,
                    assignmentId: row.assignmentId,

                    external: row.external,
                    startTimeValue: row.startTime,
                    calculatedCreateTime: row.calculatedCreateTime,
                    calendar: row.calendar ?? state.data.queueCalendar,
                    requiredTime: row.calculatedCreateTime
                  }
                ]
          );
      // Признак приходит из персональной проекции очереди, даже при ручной дате задачи.
      const scheduledTasks =
        options
          .getAdditionalQueueRows?.()
          .filter(row => row.isAutomaticStartTime) ?? [];
      const rows = applyResourceQueueOrder(
        getExecutiveDisplayRows(
          positions,
          scheduledTasks,
          sortByStartTime.value
        ),
        options.getQueueOrder?.(),
        row =>
          row.kind === 'additional'
            ? { taskId: row.row.id, assignmentId: null }
            : {
                operationPositionId: row.position.operationPositionId,
                assignmentId: row.position.assignmentId ?? null
              }
      );

      return findExecutiveQueueViolation(
        rows.map(row =>
          row.kind === 'additional'
            ? {
                taskId: row.row.id,
                assignmentId: null,
                startTime: row.row.startTimeValue,
                calculatedCreateTime: row.row.endTimeValue,
                calendar:
                  options.getQueueCalendar?.() ?? state.data.queueCalendar
              }
            : {
                operationPositionId: row.position.operationPositionId,
                assignmentId: row.position.assignmentId ?? null,
                external: row.position.external,
                startTime: row.position.startTimeValue,
                calculatedCreateTime: row.position.calculatedCreateTime,
                calendar: row.position.calendar
              }
        )
      );
    }

    // Ответ прежней версии сервера продолжает поддерживаться.
    const taskIds = new Set(
      options.getAdditionalQueueRows?.().map(row => row.id) ?? []
    );
    const violations =
      state.data.queueViolations ??
      (state.data.queueViolation ? [state.data.queueViolation] : []);

    return (
      violations.find(ref =>
        ref.taskId !== undefined
          ? taskIds.has(ref.taskId)
          : !options.filters.boardTasksOnly
      ) ?? null
    );
  });

  /**
   * Возвращает taskId из текущего маршрута.
   * @returns Id производственного задания или null.
   */
  const getTaskId = (): number | null => {
    // Строка null используется в маршруте как отсутствие фильтра по ПЗ.
    if (route.params.taskId === 'null') return null;

    // Числовой id передаем в API.
    return Number(route.params.taskId);
  };

  /**
   * Сохраняет фильтры таблицы в query.
   */
  const setPath = (): void => {
    // Пишем только query текущей таблицы, остальные ключи useFilters сохранит.
    setQueries({
      // Пустая строка явно очищает диапазон раздела, перекрывая общий фильтр из workload.
      [options.filters.queryReadyStartDateKey]:
        requiredReadyRange.value?.start?.toString() || '',
      [options.filters.queryReadyEndDateKey]:
        requiredReadyRange.value?.end?.toString() || '',
      [options.filters.queryStartDateKey]: range.value?.start
        ? range.value.start.toString()
        : null,
      [options.filters.queryEndDateKey]: range.value?.end
        ? range.value.end.toString()
        : null,
      [options.filters.querySearchKey]: state.searchString || undefined
    });
  };

  /**
   * Рассчитывает итоговую строку по последнему ответу API.
   */
  const setTotalTime = (): void => {
    // Все значения имеют fallback, чтобы пустой ответ не ломал футер.
    state.totalInfo = {
      deficitTime: state.data?.totalData?.totalChildDeficit || 0,
      remaining: state.data?.totalData?.totalRemaining || 0,
      remainingForPt: state.data?.totalData?.totalProductionTaskOrdered || 0,
      timeToPrepare: state.data?.totalData?.totalProductionTime || 0
    };
  };

  /** Одна модель фильтров для загрузки таблицы и серверного экспорта. */
  const getTableFilters = (
    userId: number
  ): CreateProductionTaskUserExcelExport['filters'] => ({
    userId,
    taskId: getTaskId(),
    range: range.value,
    requiredReadyRange: requiredReadyRange.value,
    searchString: state.searchString,
    sort: state.sort.length ? state.sort : undefined,
    workStartCalcTypeFilter: options.filters.workStartCalcTypeFilter
  });

  /** Выгружает все страницы текущего раздела, не только уже показанные строки. */
  const createExcelExportRequest = (
    columns: string[]
  ): CreateProductionTaskUserExcelExport => {
    // Серверный отчёт содержит только ПЗ и не должен выгружать их при выборе задач досок.
    if (options.filters.boardTasksOnly) {
      throw new Error(
        'Экспорт Excel доступен только для производственных заданий'
      );
    }

    return CreateProductionTaskUserExcelExportSchema.parse({
      reportType: ExcelExportReportType.productionTaskUserList,
      columns,
      filters: {
        ...getTableFilters(Number(route.params.userId)),
        range: getOptionalTimeForRequest(range.value),
        requiredReadyRange: getOptionalTimeForRequest(requiredReadyRange.value)
      }
    });
  };

  /** Загружает одну порцию строк для пользователя из маршрута. */
  const getData = async (
    userId: number,
    page: number
  ): Promise<ITaskByUserResponse> => {
    // Получаем данные строго для фильтра расчета этого accordion.
    const data = await fetchGetTaskByUser({
      ...getTableFilters(userId),
      page
    });

    // Сохраняем имя исполнителя и при прямом открытии ссылки «Доска задач».
    // Производственные строки, итоги и пагинация в этот выбор не входят.
    if (options.filters.boardTasksOnly) {
      return {
        user: data.user,
        positions: [],
        count: 0,
        queueViolation: data.queueViolation,
        queueViolations: data.queueViolations,
        queueRows: data.queueRows,
        queueCalendar: data.queueCalendar
      };
    }

    // Чтение не меняет видимые строки до завершения всей загрузки.
    return data;
  };

  /**
   * Добавляет загруженную страницу к текущим строкам.
   * @param userId - Id пользователя из маршрута.
   */
  const setData = async (userId: number, page: number): Promise<void> => {
    const revision = requestRevision;
    const data = await getData(userId, page);

    // Ответ старой пагинации не добавляется к обновлённой очереди.
    if (revision !== requestRevision) return;

    // Нарушение проверяется первой страницей; дозагрузка строк сохраняет найденную цель.
    state.data = {
      ...data,
      queueViolation:
        page === 0
          ? data.queueViolation ?? null
          : state.data.queueViolation ?? null,
      queueViolations:
        page === 0 ? data.queueViolations : state.data.queueViolations,
      queueRows: page === 0 ? data.queueRows : state.data.queueRows,
      queueCalendar: page === 0 ? data.queueCalendar : state.data.queueCalendar
    };
    state.itemsCount = data.count || 0;
    state.page = page;

    // Затем добавляем преобразованные строки в таблицу.
    state.positions = state.positions.concat(
      state.data.positions?.map(item => getProductionTaskProps(item)) || []
    );

    // Итоги соответствуют последнему набору фильтров.
    setTotalTime();
  };

  /**
   * Сбрасывает данные пагинации.
   */
  const clearPagination = (): void => {
    // Сбрасываем строки текущей таблицы.
    state.positions = [];

    // Сбрасываем общее количество строк.
    state.itemsCount = 0;

    // Возвращаем первую страницу.
    state.page = 0;
  };

  /**
   * Перечитывает таблицу, сохраняя видимые строки при фоновом обновлении.
   * @param userId - Id пользователя из маршрута.
   * @param preservePosition - Сохраняет строки и все подгруженные страницы.
   */
  const reload = async (
    userId: number,
    preservePosition = false
  ): Promise<void> => {
    if (!userId) return;

    const revision = ++requestRevision;
    const lastPage = preservePosition ? state.page : 0;
    paginationRequest = null;
    scrollRequest = null;
    state.isLocatingQueueViolation = false;
    state.data.queueViolation = null;
    state.data.queueViolations = undefined;
    state.data.queueRows = undefined;
    state.data.queueCalendar = undefined;
    isRefreshing = true;

    try {
      // При смене приоритета сохраняем строки и высоту прокрученной таблицы.
      state.loader = !preservePosition;
      if (!preservePosition) clearPagination();

      const pages = await Promise.all(
        Array.from({ length: lastPage + 1 }, (_, page) => getData(userId, page))
      );

      // Фильтры или ресурс могли измениться, пока перечитывались страницы.
      if (revision !== requestRevision) return;

      state.data = pages[0];
      state.itemsCount = state.data.count || 0;
      state.page = pages.reduce(
        (last, data, page) => (data.positions?.length ? page : last),
        0
      );

      // Применяем все страницы одновременно: промежуточного пустого списка нет.
      state.positions = pages.flatMap(
        data => data.positions?.map(getProductionTaskProps) || []
      );
      setTotalTime();
    } finally {
      // Старый запрос не снимает блокировку более нового обновления.
      if (revision === requestRevision) {
        state.loader = false;
        isRefreshing = false;
      }
    }
  };

  /** Скролл и переход к нарушению ожидают один запрос одной и той же страницы. */
  const loadNextPage = async (): Promise<void> => {
    if (paginationRequest) return paginationRequest;
    if (
      isRefreshing ||
      options.filters.boardTasksOnly ||
      state.positions.length >= state.itemsCount
    )
      return;

    const request = setData(Number(route.params.userId), state.page + 1);
    paginationRequest = request;
    try {
      // Номер страницы сохраняется только после успешного ответа.
      await request;
    } finally {
      if (paginationRequest === request) paginationRequest = null;
    }
  };

  /** Загружает страницы строго последовательно до указанной сервером операции/доли. */
  const loadUntilQueueViolation =
    async (): Promise<ResourceQueueRef | null> => {
      const target = queueViolation.value;
      if (!target || state.isLocatingQueueViolation || isRefreshing)
        return null;

      const revision = requestRevision;
      state.isLocatingQueueViolation = true;
      try {
        return await loadQueueViolationTarget({
          getTarget: () => queueViolation.value,
          getRows: () =>
            getExecutiveDisplayRows(
              state.positions,
              options.getAdditionalQueueRows?.() ?? [],
              sortByStartTime.value,
              state.positions.length < state.itemsCount,
              options.getQueueOrder?.()
            ).map(row =>
              row.kind === 'additional'
                ? { taskId: row.row.id, assignmentId: null }
                : {
                    operationPositionId: row.position.operationPositionId,
                    assignmentId: row.position.assignmentId ?? null
                  }
            ),
          getCount: () => state.itemsCount,
          getLoadedCount: () => state.positions.length,
          isCurrent: () => revision === requestRevision,
          loadNextPage,
          waitForScroll: () => scrollRequest
        });
      } finally {
        if (revision === requestRevision)
          state.isLocatingQueueViolation = false;
      }
    };

  /** Подгружает следующую страницу при обычной прокрутке таблицы. */
  const paginationFetch = async (): Promise<void> => {
    try {
      // Загружаем следующую страницу текущего пользователя.
      await loadNextPage();
    } catch {
      // Номер страницы меняется только после успешного ответа: доступен повтор.
    }
  };

  /**
   * Обрабатывает scroll таблицы и запускает пагинацию.
   * @param event - Scroll event из таблицы.
   */
  const callPagination = async (event: Event): Promise<void> => {
    // Не добавляем старую страницу во время перечитывания очереди.
    if (isRefreshing || state.isLocatingQueueViolation) return;
    if (scrollRequest) return scrollRequest;

    // Прокрутка задач досок не запрашивает дополнительные страницы ПЗ.
    if (options.filters.boardTasksOnly) return;

    // Общий helper сам проверяет достижение нижней границы.
    const request = handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsCount,
      itemsLength: state.positions.length,
      state,
      scrollElement: '.scroll-wrapper__slot'
    });
    scrollRequest = request;
    try {
      await request;
    } finally {
      if (scrollRequest === request) scrollRequest = null;
    }
  };

  /**
   * Обновляет текст поиска и перезагружает таблицу.
   * @param value - Новое значение поиска.
   */
  const handleSearch = async (value: string): Promise<void> => {
    // Сохраняем новое значение поиска.
    state.searchString = value;

    // Синхронизируем query текущей таблицы.
    setPath();

    // Перезагружаем только текущую таблицу.
    await reload(Number(route.params.userId));
  };

  /**
   * Обновляет сортировку таблицы и перезагружает первую страницу.
   * @param sort - Активные правила сортировки в порядке приоритета.
   */
  const handleSort = async (
    sort: ITableSortThItem<ProductionTaskResourceSortField>[]
  ): Promise<void> => {
    // Сохраняем правила сортировки текущей табличной секции.
    state.sort = sort;

    // Новая сортировка должна загрузить первую страницу.
    await reload(Number(route.params.userId));
  };

  /**
   * Обновляет диапазон дат и перезагружает таблицу.
   * @param newRange - Новый диапазон из календаря.
   */
  const handleRange = async (
    newRange?: IRangeForDatePicker | null
  ): Promise<void> => {
    // Передаем изменение в общий calendar composable.
    handleChangeRange(newRange);

    // Синхронизируем query текущей таблицы.
    setPath();
  };

  /**
   * Меняет исполнителя операции и перезагружает таблицу.
   * @param operationPosId - Id позиции операции.
   * @param userId - Id нового исполнителя.
   */
  const changeResponsible = async (
    operationPosId: number,
    userId: number,
    assignmentId?: number | null
  ): Promise<void> => {
    try {
      // Находим текущую строку в этой таблице.
      const task = state.positions.find(
        item =>
          item.operationPositionId === operationPosId &&
          (item.assignmentId ?? null) === (assignmentId ?? null)
      );

      // Если строка не принадлежит таблице, ничего не меняем.
      if (!task) return;

      // Если исполнитель уже выбран, запрос не нужен.
      if (task.responsibleUser?.id === userId) return;

      // Сохраняем нового исполнителя на сервере.
      await fetchSetResponsibleToProductionTaskItem(
        {
          productionPosId: operationPosId,
          userId
        },
        assignmentId
      );

      // Обновляем текущую таблицу после успешной смены.
      await reload(Number(route.params.userId));
    } catch (error) {
      // Клиентскую ошибку показываем пользователю.
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      // Неизвестную ошибку пробрасываем выше.
      throw error;
    }
  };

  /**
   * Сбрасывает состояние таблицы.
   */
  const reset = (): void => {
    // Запоздавшие запросы закрытой страницы больше не меняют её состояние.
    requestRevision++;
    paginationRequest = null;
    scrollRequest = null;
    state.isLocatingQueueViolation = false;
    isRefreshing = false;
    state.loader = false;

    // Сбрасываем сырой ответ.
    state.data = {
      positions: [],
      user: { login: '' } as ModelUser
    };

    // Сбрасываем строки и пагинацию.
    clearPagination();

    // Сбрасываем итоговую строку.
    state.totalInfo = createEmptyTotalInfo();
  };

  /** Сохраняет отдельный фильтр готовности и обновляет таблицу. */
  const handleRequiredReadyRange = async (
    newRange: IRangeForDatePicker | null
  ): Promise<void> => {
    // Начало работ и фильтры соседних разделов остаются независимыми.
    handleChangeRequiredReadyRange(newRange || { start: null, end: null });

    // Сохраняем выбранный диапазон в адресной строке.
    setPath();

    // Перезагружаем строки сразу после изменения фильтра.
    await reload(Number(route.params.userId));
  };

  return {
    queueViolation,
    sortByStartTime,
    requiredReadyRange,
    handleRequiredReadyRange,
    createExcelExportRequest,
    loadUntilQueueViolation,
    callPagination,
    changeResponsible,
    handleRange,
    handleSearch,
    handleSort,
    range,
    reload,
    reset,
    state
  };
};

export default useTaskByUserTable;
