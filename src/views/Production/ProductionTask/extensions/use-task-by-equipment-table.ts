import { loadQueueViolationTarget } from '@/components/ProductionTask/utils/load-queue-violation-target';
import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import { getManualStartTimeAdditionalHours } from '@/utils/date/get-manual-start-time-editor-value';
import {
  CreateProductionTaskEquipmentExcelExportSchema,
  ExcelExportReportType,
  type CreateProductionTaskEquipmentExcelExport
} from '@pksep/zod-shared';
import {
  IExecutiveBodyTotalProps,
  IExecutiveMark,
  IExecutiveTableItem,
  IShortOperationItem
} from '@/components/ProductionTask/interface';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useProductionTask from '@/api/production-task';
import useFilters from '@/extensions/filters/use-filter';
import useCalendar from '@/extensions/use-calendar';
import { showMessage } from '@/utils';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  getOptionalTimeForRequest,
  getTimeHoursFromMinutes
} from '@/utils/date/default-date';
import { IRangeForDatePicker } from '@/utils/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromHour, getTimeFromMinute } from '@/utils/time';
import { isClientError } from '@pksep/reqi';
import {
  IzdType,
  MaterialCharacteristicsItem,
  ModelEquipment,
  ModelMarks,
  ModelOperation,
  ProductionOperationType,
  ProductionTaskResourceSortField,
  StockOrderType,
  tablesEnumConfig,
  worksHors
} from '@pksep/zod-shared';
import { defaultExecutiveSort } from '@/components/ProductionTask/composables/use-executive-sorting';
import { reactive } from 'vue';
import { useRoute } from 'vue-router';
import {
  ITaskByEquipmentResponse,
  ITaskByEquipmentTableOptions,
  TaskByEquipmentRequest,
  TaskByEquipmentOperation,
  TaskByEquipmentPosition
} from '@/views/Production/ProductionTask/interfaces/task-by-equipment-table';
import { ProductTypeEnum } from '@/utils/enums';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { useUsersStore } from '@/stores/users';

/**
 * Создает независимую модель таблицы заданий по оборудованию.
 * @param options - Настройки фильтра расчета и query-ключей.
 * @returns State и методы управления одной таблицей.
 */
const useTaskByEquipmentTable = (options: ITaskByEquipmentTableOptions) => {
  const route = useRoute();
  const { setQueries } = useFilters();
  const { fetchGetTaskByEquipment, fetchSetEquipmentToProductionTaskItem } =
    useProductionTask();

  // Начальный диапазон читается из query конкретной таблицы.
  const defaultRange: IRangeForDatePicker = {
    start: options.filters.startDate
      ? new Date(options.filters.startDate)
      : null,
    end: options.filters.endDate ? new Date(options.filters.endDate) : null
  };

  // useCalendar хранит range и нормализует изменение календаря.
  const { range, handleChange: handleChangeRange } = useCalendar({
    defaultRange
  });

  /**
   * Создает пустой ответ таблицы оборудования.
   * @returns Структура ответа с безопасными fallback-значениями.
   */
  const createEmptyResponse = (): ITaskByEquipmentResponse => {
    // equipment.name нужен для заголовка страницы до первой загрузки.
    return {
      equipment: { name: '' } as ModelEquipment,
      positions: [],
      totalData: {
        calculatedProductionTime: 0,
        totalProductionTaskOrdered: 0,
        totalProductionTime: 0,
        totalRemaining: 0
      }
    };
  };

  /**
   * Создает пустые итоги для таблицы.
   * @returns Итоговые значения футера.
   */
  const createEmptyTotalInfo = (): IExecutiveBodyTotalProps => {
    // Новый объект не дает двум таблицам разделить одну ссылку.
    return {
      deficitTime: 0,
      remaining: 0,
      remainingForPt: 0,
      timeToPrepare: 0
    };
  };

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
    data: ITaskByEquipmentResponse;
    isScrolling: boolean;
    itemsCount: number;
    loader: boolean;
    isRefreshing: boolean;
    isLocatingQueueViolation: boolean;
    page: number;
    searchString: string;
    sort: ITableSortThItem<ProductionTaskResourceSortField>[];
    tasks: IExecutiveTableItem[];
    totalInfo: IExecutiveBodyTotalProps;
  }>({
    data: createEmptyResponse(),
    isScrolling: false,
    itemsCount: 0,
    loader: false,
    isRefreshing: false,
    isLocatingQueueViolation: false,
    page: 0,
    searchString: options.filters.q || '',
    sort: [{ ...defaultExecutiveSort }],
    tasks: [],
    totalInfo: createEmptyTotalInfo()
  });

  let requestRevision = 0;
  let paginationRequest: Promise<void> | null = null;
  let scrollRequest: Promise<void> | null = null;

  /**
   * Возвращает taskId из текущего маршрута.
   * @returns Id производственного задания или null.
   */
  const getTaskId = (): number | null => {
    // Строка null используется как отсутствие фильтра по ПЗ.
    if (route.params.taskId === 'null') return null;

    // Числовой id отправляем в API.
    return Number(route.params.taskId);
  };

  /**
   * Сохраняет фильтры текущей таблицы в query.
   */
  const setPath = (): void => {
    // Пишем только ключи этой таблицы, остальные query сохраняет useFilters.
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
    // Все поля получают fallback, чтобы пустой ответ не ломал футер.
    state.totalInfo = {
      deficitTime: state.data.totalData?.calculatedProductionTime || 0,
      remaining: state.data.totalData?.totalRemaining || 0,
      remainingForPt: state.data.totalData?.totalProductionTaskOrdered || 0,
      timeToPrepare: state.data.totalData?.totalProductionTime || 0
    };
  };

  /** Одна модель фильтров для загрузки таблицы и серверного экспорта. */
  const getTableFilters = (
    equipmentId: number
  ): Omit<TaskByEquipmentRequest, 'page'> => ({
    equipmentId,
    taskId: getTaskId(),
    range: range.value,
    requiredReadyRange: requiredReadyRange.value,
    searchString: state.searchString,
    sort: state.sort.length ? state.sort : undefined,
    workStartCalcTypeFilter: options.filters.workStartCalcTypeFilter,
    isShowCbed: options.filters.isShowCbed,
    includeAllEntityTypes: options.filters.includeAllEntityTypes
  });

  /** Выгружает все страницы текущего раздела, не только уже показанные строки. */
  const createExcelExportRequest = (
    columns: string[]
  ): CreateProductionTaskEquipmentExcelExport =>
    CreateProductionTaskEquipmentExcelExportSchema.parse({
      reportType: ExcelExportReportType.productionTaskEquipmentList,
      columns,
      filters: {
        ...getTableFilters(Number(route.params.equipmentId)),
        range: getOptionalTimeForRequest(range.value),
        requiredReadyRange: getOptionalTimeForRequest(requiredReadyRange.value)
      }
    });

  /** Загружает одну порцию строк для оборудования из маршрута. */
  const getData = async (
    equipmentId: number,
    page: number
  ): Promise<ITaskByEquipmentResponse> => {
    // Локальная переменная позволяет передать page без расширения shared DTO-типа.
    const requestData: TaskByEquipmentRequest = {
      ...getTableFilters(equipmentId),
      page
    };

    // Получаем данные только для фильтра расчета текущего accordion.
    const data = await fetchGetTaskByEquipment(requestData);

    // Старые серверы возвращают только userId, в том числе после переназначения.
    if (
      data.positions?.some(
        item => item.responsibleUser === undefined && item.userId != null
      )
    ) {
      // Переиспользуем тот же справочник и кеш, что и селектор исполнителя.
      const users = await useUsersStore().getAllUsers({
        light: true,
        checkedCache: true
      });
      const usersById = new Map(
        users.map(user => [user.id, { id: user.id, login: user.login }])
      );

      data.positions = data.positions.map(item => ({
        ...item,
        // Явный null нового API сохраняем: исполнитель действительно отсутствует.
        responsibleUser:
          item.responsibleUser === undefined
            ? usersById.get(item.userId) ?? null
            : item.responsibleUser
      }));
    }

    // Чтение не меняет видимые строки до завершения всей загрузки.
    return data;
  };

  /**
   * Добавляет строки таблицы по последнему ответу API.
   * @param equipmentId - Id оборудования из маршрута.
   */
  const setData = async (equipmentId: number, page: number): Promise<void> => {
    const revision = requestRevision;
    const data = await getData(equipmentId, page);

    // Ответ старой пагинации не добавляется к обновлённой очереди.
    if (revision !== requestRevision) return;

    // Нарушение проверяется первой страницей; дозагрузка строк сохраняет найденную цель.
    state.data = {
      ...data,
      queueViolation:
        page === 0
          ? data.queueViolation ?? null
          : state.data.queueViolation ?? null
    };
    state.itemsCount = data.count || 0;
    state.page = page;

    // Затем добавляем преобразованные позиции к уже загруженным строкам.
    state.tasks = state.tasks.concat(
      state.data.positions?.map(item =>
        getTaskByEquipmentItem(item, state.data.equipment as ModelEquipment)
      ) || []
    );

    // Итоги соответствуют текущему набору фильтров.
    setTotalTime();
  };

  /**
   * Сбрасывает данные пагинации.
   */
  const clearPagination = (): void => {
    // Очищаем строки текущей таблицы.
    state.tasks = [];

    // Сбрасываем общее количество строк.
    state.itemsCount = 0;

    // Возвращаем загрузку к первой странице.
    state.page = 0;
  };

  /**
   * Возвращает UI-тип сущности по entityType из API.
   * @param item - Строка производственного задания из API.
   * @returns Пара типа сущности и текстового обозначения.
   */
  const getType = (item: TaskByEquipmentPosition): [IzdType, string] => {
    // Деталь отображается короткой меткой Д.
    if (item.entityType === IzdType.detal)
      return [IzdType.detal, ProductTypeEnum.detal];

    // Изделие отображается короткой меткой ИЗД.
    if (item.entityType === IzdType.product)
      return [IzdType.product, ProductTypeEnum.product];

    // Сборочная единица отображается короткой меткой СБ.
    if (item.entityType === IzdType.cbed)
      return [IzdType.cbed, ProductTypeEnum.cbed];

    // Для неизвестного значения оставляем прежний безопасный fallback.
    return [IzdType.detal, ProductTypeEnum.detal];
  };

  /**
   * Преобразует операцию API в короткое описание для таблицы.
   * @param dataOperation - Операция из API.
   * @param myQuantity - Заказанное количество по ПЗ.
   * @param remaining - Остаток по операции.
   * @param isHasMaterial - Признак наличия материала.
   * @returns Описание операции для ExecutiveEquipment.
   */
  const getOperation = (
    dataOperation: TaskByEquipmentOperation,
    myQuantity: number,
    remaining: number,
    isHasMaterial: boolean
  ): IShortOperationItem => {
    // Собираем только поля, которые реально читает таблица.
    return {
      operationDelays: dataOperation,
      id: dataOperation.id,
      typeOperationId: Number(dataOperation.name),
      name: String(dataOperation.fullName || dataOperation.name),
      // UI не показывает выполнение сверх количества этой операции.
      complited: Math.min(dataOperation.countCreated || 0, myQuantity),
      total: myQuantity,
      dateExecute:
        dataOperation.calculateNeedsTime instanceof Date
          ? dataOperation.calculateNeedsTime.toISOString()
          : dataOperation.calculateNeedsTime,
      executionTime: worksHors(dataOperation as ModelOperation, remaining),
      mainTime: dataOperation.mainTime,
      isCorrectDate: !!dataOperation.isCorrectDate,
      isHasMaterial,
      startTime: dataOperation.startTime
    };
  };

  /**
   * Преобразует отметку API в формат таблицы.
   * @param mark - Отметка о выполнении.
   * @returns Отметка для строки ExecutiveEquipment.
   */
  const getMark = (mark: ModelMarks): IExecutiveMark => {
    // Поля отметки форматируются сразу для UI.
    return {
      id: mark.id,
      countComplited: mark.kol,
      dateExecution: getLocalDate(mark.date_build, '-'),
      timeExecution: getTimeFromHour(mark.execution_time),
      executionMinutes: mark.execution_time * 60
    };
  };

  /**
   * Возвращает нормализованную заготовку для строки оборудования.
   * @param item - Позиция производственного задания из API.
   * @returns Материал заготовки с подготовленными характеристиками или undefined.
   */
  const getMaterial = (
    item: TaskByEquipmentPosition
  ): IExecutiveTableItem['material'] => {
    // Берем материал из основного ожидаемого поля API.
    const material = (item.mainEntity as any)?.material;

    // Если материал не пришел, колонка покажет прочерк.
    if (!material) return undefined;

    // Если характеристик нет, возвращаем материал как есть.
    if (!material.characteristics) return material;

    const characteristics = {} as NonNullable<
      IExecutiveTableItem['material']
    >['characteristics'];

    for (const [key, value] of Object.entries(material.characteristics)) {
      // В таблице нужны только включенные характеристики.
      if (material.characteristics[key].used) {
        // Значение характеристики лежит в поле znach.
        characteristics[key] = (value as MaterialCharacteristicsItem).znach;
      }
    }

    // Возвращаем новый объект, чтобы не мутировать сырой ответ API.
    return {
      ...material,
      characteristics
    };
  };

  /**
   * Преобразует позицию API в строку таблицы задач по оборудованию.
   * @param item - Позиция производственного задания из API.
   * @param equipment - Текущее оборудование страницы.
   * @returns Строка для компонента ExecutiveEquipment.
   */
  const getTaskByEquipmentItem = (
    item: TaskByEquipmentPosition,
    equipment: ModelEquipment
  ): IExecutiveTableItem => {
    // Получаем тип и короткую метку для бейджа.
    const [type, typeLabel] = getType(item);

    // Связываем тип позиции API с типом производственной операции в UI.
    const operationTypeAssign = {
      [StockOrderType.ass]: ProductionOperationType.assembly,
      [StockOrderType.metall]: ProductionOperationType.metalworking
    };

    // Возвращаем полную модель строки таблицы.
    return {
      type,
      typeLabel,
      id: item.productionEntityId || item.mainEntity.id,
      entityId: item.mainEntity.id,
      description: item.mainEntity?.description,
      positionDescription: item.productionTaskDescription,
      shipmentId: item.mainShipment?.id || 0,
      designation: item.mainEntity?.designation,
      name: item.mainEntity?.name,
      attention: item.mainEntity?.attention || false,
      isOrderedByStockOrder: item.isOrderedByStockOrder,
      discontinued: item.mainEntity?.discontinued || false,
      image: item.mainEntity?.avaPath,
      material: getMaterial(item),
      // Для детали показываем параметры её заготовки из того же поля, что и карточка.
      workpieceCharacteristics:
        type === IzdType.detal
          ? item.mainEntity.workpiece_characterization ?? null
          : undefined,
      operationPosId: item.operationPostionsId || 0,
      idxByCurrentEquipment: item.detalIdx,
      entityCalculatedCreateTime: item.entityCalculatedCreateTime?.toString(),
      executerType: ExecutiveTypeEnum.equipment,
      responsibleUser: item.responsibleUser ?? undefined,
      executerEntity: {
        id: equipment.id,
        label: equipment.name
      },
      dateShipment: item.timeToPrepare
        ? getTimeFromMinute(item.timeToPrepare)
        : '-',
      dateExecution: getLocalDate(item.productionTaskDueData, '-'),
      countByProductionTask: item.orderedByCurrentTask,
      operation: item.operationQuantity || 0,
      operationArr:
        item.techProcess?.operations?.sort((a, b) => a.idx - b.idx) || [],
      remaining: item.remainingByProductionTask,
      transferableQuantity: item.transferableQuantity,
      parentProductionTaskId: item.parentProductionTaskId,
      currentOperation: item.mainOperation
        ? getOperation(
            item.mainOperation,
            item.orderedByCurrentTask,
            item.remainingByProductionTask,
            !!item.isHasMaterial
          )
        : null,
      prevOperation: item.prevOperation
        ? getOperation(
            item.prevOperation,
            item.productionPositionQuantity ?? item.orderedByCurrentTask,
            Math.max(
              0,
              (item.productionPositionQuantity ?? item.orderedByCurrentTask) -
                (item.prevOperation.countCreated || 0)
            ),
            !!item.isHasMaterial
          )
        : null,
      nextOperation: item.nextOperation
        ? getOperation(
            item.nextOperation,
            item.productionPositionQuantity ?? item.orderedByCurrentTask,
            Math.max(
              0,
              (item.productionPositionQuantity ?? item.orderedByCurrentTask) -
                (item.nextOperation.countCreated || 0)
            ),
            !!item.isHasMaterial
          )
        : null,
      marks: item.mainOperation?.marks?.map(getMark) || [],
      timeToPrepare: getTimeFromMinute(item.timeToPrepare),
      // Храним минуты отдельно: форматирование не меняет расчёты и старые строки.
      durationMinutes: {
        [tablesEnumConfig.timeToProduction]: item.timeToPrepare,
        [tablesEnumConfig.calculateAssembleTime]: item.timeToPrepare || null,
        [tablesEnumConfig.workStartReadinessDelay]:
          item.workStartReadinessDelay,
        [tablesEnumConfig.calculatedStartTimeDelay]:
          item.calculatedStartTimeDelay,
        [tablesEnumConfig.productionDelay]: item.productionDelay,
        [tablesEnumConfig.deltaTime]: item.deltaTime || 0
      },
      productionTaskId: item.productionTaskId,
      productionOperationType: operationTypeAssign[item.operationPosType],
      requiredTime: item.planReadyTime?.toString() || '',
      calculatedTime: item.calculatedCreateTime?.toString() || '',
      startTime: item.startTime
        ? getLocalDateAndTime(item.startTime, true)
        : '-',
      startTimeValue: item.startTime,
      calculatedStartTimeValue: item.calculatedStartTime,
      isManualStartTime: item.isManualStartTime,
      isCnc: 'isCnc' in item && item.isCnc === true,
      isManualQueuePosition: item.isManualQueuePosition,
      assignmentId: item.assignmentId ?? null,
      workStartCalcType: item.workStartCalcType,
      // Прибавка рассчитывается до округления просрочки для столбца таблицы.
      initialAdditionalHours: getManualStartTimeAdditionalHours(
        item.workStartReadinessDelay
      ),
      workStartReadinessDelay:
        item.workStartReadinessDelay == null
          ? '-'
          : getTimeHoursFromMinutes(item.workStartReadinessDelay),
      startTimeDelay:
        item.startTimeDelay == null
          ? '-'
          : getTimeHoursFromMinutes(item.startTimeDelay),
      calculatedStartTimeDelay:
        item.calculatedStartTimeDelay == null
          ? '-'
          : getTimeHoursFromMinutes(item.calculatedStartTimeDelay),
      productionDelay:
        item.productionDelay == null
          ? '-'
          : getTimeHoursFromMinutes(item.productionDelay),
      deltaTime: getTimeHoursFromMinutes(item.deltaTime || 0),
      usedEquipmentsId: item.equipmentIds || []
    };
  };

  /**
   * Перечитывает таблицу, сохраняя видимые строки при фоновом обновлении.
   * @param equipmentId - Id оборудования из маршрута.
   * @param preservePosition - Сохраняет строки и все подгруженные страницы.
   */
  const reload = async (
    equipmentId: number,
    preservePosition = false
  ): Promise<void> => {
    if (!equipmentId) return;

    const revision = ++requestRevision;
    const lastPage = preservePosition ? state.page : 0;
    paginationRequest = null;
    scrollRequest = null;
    state.isLocatingQueueViolation = false;
    state.data.queueViolation = null;
    state.isRefreshing = true;

    try {
      // При смене приоритета сохраняем строки и высоту прокрученной таблицы.
      state.loader = !preservePosition;
      if (!preservePosition) clearPagination();

      const pages = await Promise.all(
        Array.from({ length: lastPage + 1 }, (_, page) =>
          getData(equipmentId, page)
        )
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
      state.tasks = pages.flatMap(
        data =>
          data.positions?.map(item =>
            getTaskByEquipmentItem(item, data.equipment as ModelEquipment)
          ) || []
      );
      setTotalTime();
    } finally {
      // Старый запрос не снимает блокировку более нового обновления.
      if (revision === requestRevision) {
        state.loader = false;
        state.isRefreshing = false;
      }
    }
  };

  /** Скролл и переход к нарушению ожидают один запрос одной и той же страницы. */
  const loadNextPage = async (): Promise<void> => {
    if (paginationRequest) return paginationRequest;
    if (state.isRefreshing || state.tasks.length >= state.itemsCount) return;

    const request = setData(Number(route.params.equipmentId), state.page + 1);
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
      const target = state.data.queueViolation;
      if (!target || state.isLocatingQueueViolation || state.isRefreshing)
        return null;

      const revision = requestRevision;
      state.isLocatingQueueViolation = true;
      try {
        return await loadQueueViolationTarget({
          getTarget: () => state.data.queueViolation,
          getRows: () =>
            state.tasks.map(position => ({
              operationPositionId: position.operationPosId,
              assignmentId: position.assignmentId ?? null
            })),
          getCount: () => state.itemsCount,
          isCurrent: () => revision === requestRevision,
          loadNextPage,
          waitForScroll: () => scrollRequest
        });
      } finally {
        if (revision === requestRevision)
          state.isLocatingQueueViolation = false;
      }
    };

  /** Подгружает следующую страницу при прокрутке до конца списка. */
  const paginationFetch = async (): Promise<void> => {
    if (state.isLocatingQueueViolation) return;

    try {
      // Загружаем следующую страницу текущего оборудования.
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
    if (state.isRefreshing || state.isLocatingQueueViolation) return;
    if (scrollRequest) return scrollRequest;

    // Общий helper сам проверяет достижение нижней границы.
    const request = handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsCount,
      itemsLength: state.tasks.length,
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
   * Обновляет строку поиска и перезагружает таблицу.
   * @param value - Новое значение поиска.
   */
  const handleSearch = async (value: string): Promise<void> => {
    // Сохраняем поиск локально.
    state.searchString = value;

    // Синхронизируем query текущей таблицы.
    setPath();

    // Перезагружаем только текущую таблицу.
    await reload(Number(route.params.equipmentId));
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
    await reload(Number(route.params.equipmentId));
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

    // Сохраняем query только для этой таблицы.
    setPath();
  };

  /**
   * Меняет оборудование операции и перезагружает таблицу.
   * @param operationPosId - Id позиции операции.
   * @param equipmentId - Id нового оборудования.
   */
  const changeEquipment = async (
    operationPosId: number,
    equipmentId: number,
    assignmentId?: number | null
  ): Promise<void> => {
    try {
      // Находим строку только внутри текущей таблицы.
      const task = state.tasks.find(
        item =>
          item.operationPosId === operationPosId &&
          (item.assignmentId ?? null) === (assignmentId ?? null)
      );

      // Если строка не принадлежит таблице, ничего не меняем.
      if (!task?.operationPosId) return;

      // Если оборудование уже выбрано, запрос не нужен.
      if (equipmentId === task.executerEntity?.id) return;

      // Сохраняем оборудование на сервере.
      await fetchSetEquipmentToProductionTaskItem(
        task.operationPosId,
        equipmentId,
        assignmentId
      );

      // Переназначение обновляет загруженные страницы без очистки строк и прокрутки.
      await reload(Number(route.params.equipmentId), true);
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
   * Сбрасывает данные таблицы.
   */
  const reset = (): void => {
    // Запоздавшие запросы закрытой страницы больше не меняют её состояние.
    requestRevision++;
    paginationRequest = null;
    scrollRequest = null;
    state.isLocatingQueueViolation = false;
    state.isRefreshing = false;
    state.loader = false;

    // Возвращаем сырой ответ к начальному состоянию.
    state.data = createEmptyResponse();

    // Сбрасываем строки и пагинацию.
    clearPagination();

    // Сбрасываем итоги футера.
    state.totalInfo = createEmptyTotalInfo();
  };

  /** Сохраняет отдельный фильтр готовности; изменение query запускает загрузку. */
  const handleRequiredReadyRange = async (
    newRange: IRangeForDatePicker | null
  ): Promise<void> => {
    // Начало работ и фильтры соседних разделов остаются независимыми.
    handleChangeRequiredReadyRange(newRange || { start: null, end: null });
    setPath();

    // Перезагружаем строки сразу после изменения фильтра.
    await reload(Number(route.params.equipmentId));
  };

  return {
    requiredReadyRange,
    handleRequiredReadyRange,
    createExcelExportRequest,
    loadUntilQueueViolation,
    callPagination,
    paginationFetch,
    changeEquipment,
    handleRange,
    handleSearch,
    handleSort,
    range,
    reload,
    reset,
    state
  };
};

export default useTaskByEquipmentTable;
