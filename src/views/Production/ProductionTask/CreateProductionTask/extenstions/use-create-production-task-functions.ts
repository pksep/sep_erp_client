import { computed } from 'vue';
import {
  IDescriptionFilters,
  IFilterObjectProdTask
} from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import {
  ICreateProductionTaskState,
  IProductionTaskItem,
  IUniqueOperation
} from '../interfaces/production-task-extenstions';
import { ICreateProductionTask } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';
import { useProductionTaskStore } from '@/stores/production-task';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import {
  StockOrderType,
  copyObject,
  EntityTypes,
  PlanForProductionTaskDtoZodType,
  ModelOperation,
  OperationSchema,
  ProductionTaskDeficitFilterEnum,
  SortReadinesEnum
} from '@pksep/zod-shared';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import { IRangeForDatePicker } from '@pksep/yui';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import useProductionTask from '@/api/production-task';
import useTechProcess from '@/api/tech-process';
import { isClientError } from '@pksep/reqi';
import { getTimeForRequest } from '@/utils/date/default-date';
import { getDefaultProductionTaskPlanSort } from '../interfaces/common-table';
import { CreateProductionTaskMode } from '../interfaces/interface';
import useFilters from '@/extensions/filters/use-filter';
import {
  setQueryBoolean,
  setQueryNumberArray,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import type { IOperationResourceSelection } from '../../interfaces/parallel-assignment';
import { useTableRows } from '@/extensions/use-table-rows';
import type { TProductionTaskPlanRow } from '@/api/interface/production-task-plan.interface';

export interface ICreateProductionTaskFunctionsOptions {
  state: ICreateProductionTaskState;
  props: ICreateProductionTask;
  emits: (event: 'unmount-add-position', positionIds: number[]) => void;
}

export const useCreateProductionTaskFunctions = (
  options: ICreateProductionTaskFunctionsOptions
) => {
  const { state, props, emits } = options;

  const { fetchAddingProductionTaskPosition } = useProductionTask();
  const { fetchGetTechProcess } = useTechProcess();
  const { setQueries } = useFilters();

  // Массив для элементов свитча
  const switchItem: ISwtichItem<ProductionTaskDeficitFilterEnum>[] = [
    {
      label: 'Все',
      value: ProductionTaskDeficitFilterEnum.all
    },

    {
      label: 'Дефициты по ЗО',
      value: ProductionTaskDeficitFilterEnum.shipmentDeficit
    }
  ];

  // Если это металлообработка, то добавляем дополнительные дефициты
  if (state.productionOperationType === StockOrderType.metall) {
    switchItem.push({
      label: 'Дефицит по ПЗ Сборки',
      value: ProductionTaskDeficitFilterEnum.assembleDeficit
    });
  }

  // Инициализация функционала switch
  const {
    types,
    handleSwitch: switchAction,
    getLabelByValue
  } = useSwitch(switchItem);

  /**
   * Возвращает подпись активного фильтра дефицитов для YSwitch.
   * @returns Label текущего фильтра дефицитов.
   */
  const selectedSwitchLabel = computed((): string => {
    // YSwitch ожидает отображаемую подпись, а не enum-значение.
    return getLabelByValue(state.deficitFilter);
  });

  const productionTaskStore = useProductionTaskStore();
  const metalworkingPlan = useTableRows<TProductionTaskPlanRow>();
  const assemblyPlan = useTableRows<TProductionTaskPlanRow>();
  const productionTaskApi = useProductionTask();

  // Храним независимый снимок фильтров, меняющих серверную рекомендацию.
  let quantityRecommendationFilterKey: string | null = null;

  const getProductionTask = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? metalworkingPlan.rows.value
      : assemblyPlan.rows.value
  );

  const getProductionTaskCount = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? metalworkingPlan.count.value
      : assemblyPlan.count.value
  );

  /**
   * Возвращает массив выбранных заказов из объекта фильтра.
   * @param filters Текущие фильтры страницы создания ПЗ.
   * @returns Массив числовых идентификаторов заказов.
   */
  const getOrderIds = (filters: IFilterObjectProdTask): number[] => {
    // В фильтре заказ может храниться одиночным значением или массивом.
    const orderIds = filters.byOrder?.orderId;

    // Пустое значение означает отсутствие фильтра по заказам.
    if (!orderIds) return [];

    // Нормализуем значение к массиву для единой сериализации query.
    return (Array.isArray(orderIds) ? orderIds : [orderIds]).filter(
      (orderId): orderId is number => typeof orderId === 'number'
    );
  };

  /**
   * Возвращает query-значение даты из фильтра периода.
   * @param value Значение границы периода из календаря или подготовленного DTO.
   * @returns ISO-строка даты или undefined для очистки query.
   */
  const getRangeDateQueryValue = (value: unknown): string | undefined => {
    // Пустую границу периода не сохраняем в URL.
    if (!value) return undefined;

    // Date сериализуем стабильно, чтобы восстановление работало после reload.
    if (value instanceof Date) {
      return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
    }

    // Подготовленный DTO может содержать уже сериализованную строку даты.
    if (typeof value === 'string') return value || undefined;

    // Остальные форматы в query не пишем.
    return undefined;
  };

  /**
   * Сохраняет активные фильтры создания ПЗ в query-параметры URL.
   * @param filters Текущие фильтры страницы создания ПЗ.
   */
  const setPath = (filters: IFilterObjectProdTask): void => {
    // Модальные сценарии не должны переписывать URL основной страницы.
    if (
      props.mode === CreateProductionTaskMode.decomposition ||
      state.inModal
    ) {
      return;
    }

    // Родительские объекты сохраняются в формате, который понимает ParentFilter.
    const parentIds: IParentItems[] = [
      ...(filters.byParents?.cbedIds ?? []).map(id => ({
        id,
        type: EntityTypes.cbed
      })),
      ...(filters.byParents?.productIds ?? []).map(id => ({
        id,
        type: EntityTypes.product
      })),
      ...(filters.byParents?.detalIds ?? []).map(id => ({
        id,
        type: EntityTypes.detal
      }))
    ];

    // Выбранные заказы сериализуются отдельно от типа заказа.
    const ordersIds = getOrderIds(filters);

    // Query хранит только активные фильтры, чтобы очистка UI очищала URL.
    setQueries({
      q: setQueryString(state.searchStr),
      parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,
      ordersIds: setQueryNumberArray(ordersIds),
      orderType: ordersIds.length ? filters.byOrder?.customer : undefined,
      typeOperationIds: setQueryNumberArray(filters.typeOperationIds),
      productionTaskIds: setQueryNumberArray(
        filters.childrenByProductionTaskIds
      ),
      rangeStart: getRangeDateQueryValue(filters.range?.start),
      rangeEnd: getRangeDateQueryValue(filters.range?.end),
      sortReadiness:
        filters.sortReadiness && filters.sortReadiness !== SortReadinesEnum.any
          ? filters.sortReadiness
          : undefined,
      deficitFilter:
        state.deficitFilter !== ProductionTaskDeficitFilterEnum.all
          ? state.deficitFilter
          : undefined,
      shouldReadinessToComplectation: setQueryBoolean(
        Boolean(filters.shouldReadinessToComplectation)
      )
    });
  };

  const arrayByWorkType = (typeWork: StockOrderType): IUniqueOperation[] =>
    typeWork === StockOrderType.ass
      ? state.uniqueOperationsAss
      : state.uniqueOperationsMo;

  /** Обновляет отметки видимых строк, сохраняя выбор скрытых позиций. */
  const unmountPosition = (selectedItems: IProductionTaskItem[]): void => {
    // Выбор хранится отдельно от результата текущего фильтра и страниц сервера.
    const selectedById = new Map(
      state.selectedAvailablePositions.map(item => [item.id, item])
    );

    for (const item of selectedItems) {
      // Только явное снятие галочки у загруженной строки отменяет её выбор.
      if (item.isSelected) {
        selectedById.set(item.id, item);
      } else {
        selectedById.delete(item.id);
      }
    }

    state.selectedAvailablePositions = [...selectedById.values()];
    state.items = selectedItems;
  };

  /** Переносит весь выбор первого шага, включая невидимые сейчас позиции. */
  const handleAddPositions = (): void => {
    // Прямой выбор единственной позиции при разделении также проходит этим путём.
    unmountPosition(state.items);

    const addedById = new Map(
      state.selectedPositionPO.map(item => [item.id, item])
    );

    // Сохраняем порядок видимых строк, затем добавляем скрытые, исключая дубли.
    for (const item of [
      ...state.items.filter(item => item.isSelected),
      ...state.selectedAvailablePositions
    ]) {
      if (!addedById.has(item.id)) addedById.set(item.id, item);
    }

    state.selectedPositionPO = [...addedById.values()];

    // Добавленные позиции больше не являются ожидающим выбором первого шага.
    state.selectedAvailablePositions = [];
    state.items = state.items.map(item => ({ ...item, isSelected: false }));
  };

  const deletePosition = (selectedItems: IProductionTaskItem[]): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  const unmountRefreshFilter = async (
    filters: IFilterObjectProdTask,
    newPage = 0
  ): Promise<void> => {
    // Фиксируем выбор до замены списка первой страницей нового результата.
    unmountPosition(state.items);

    // Скрываем предыдущую ошибку перед новой попыткой загрузки.
    state.isErrorFetch = false;

    clearAllState();

    if (newPage === 0) {
      state.currentPage = 0;
    }

    state.isLoading = newPage === 0;
    state.isPaginating = newPage > 0;

    const range =
      filters.range?.end || filters.range?.start
        ? getTimeForRequest(filters.range as IRangeForDatePicker)
        : {
            start: null,
            end: null
          };

    // Порядок выбора ЗО не должен считаться изменением набора фильтров.
    const orderIds = (
      Array.isArray(filters.byOrder?.orderId)
        ? [...filters.byOrder.orderId]
        : [filters.byOrder?.orderId]
    )
      .filter((orderId): orderId is number => typeof orderId === 'number')
      .sort((firstOrderId, secondOrderId) => firstOrderId - secondOrderId);

    // Фиксируем только параметры, от которых зависит рекомендованное количество.
    const requestedQuantityRecommendationFilterKey = JSON.stringify({
      deficitFilteringType: state.deficitFilter,
      orderCustomer: filters.byOrder?.customer ?? null,
      orderIds
    });

    // Ручной ввод допустимо переносить только в том же контексте потребности.
    const shouldPreserveManualQuantity =
      quantityRecommendationFilterKey ===
      requestedQuantityRecommendationFilterKey;

    try {
      // Поиск приходит из HeadFilter при инициализации query и из таблицы при вводе.
      state.searchStr = filters.searchStr ?? state.searchStr;

      state.filterObject = {
        byParents: filters?.byParents,
        byOrder: filters?.byOrder,
        onlyDeficit: state.onlyDeficit,
        page: newPage,
        workingType: state.productionOperationType,
        childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
        searchStr: state.searchStr,

        range,
        sortReadiness: filters.sortReadiness,
        typeOperationIds: filters.typeOperationIds,
        excludeIds: props.excludeIds,
        assembleIds: filters.shouldReadinessToComplectation
          ? state.readinesstoComplectationIds
          : [],
        deficitFilteringType: state.deficitFilter,
        sort:
          filters.sort ??
          state.filterObject?.sort ??
          getDefaultProductionTaskPlanSort(state.productionOperationType)
      };

      setPath({
        ...filters,
        range: state.filterObject.range,
        searchStr: state.searchStr
      });

      const detailSorting: IDescriptionFilters = {
        byOrder: filters.byOrder,
        onlyDeficit: state.onlyDeficit,
        childrenByProductionTaskIds: filters.childrenByProductionTaskIds,
        byParents: {
          cbedIds: filters.byParents.cbedIds,
          productIds: filters.byParents.productIds
        },
        typeOperationIds: filters.typeOperationIds
      };

      state.historySearch = detailSorting;

      const res = await productionTaskApi.fetchPlanForProductionTask(
        state.filterObject as PlanForProductionTaskDtoZodType
      );

      if (!res) {
        // Показываем штатное уведомление вместо создания искусственной ошибки.
        showMessage('', 'Не удалось загрузить позиции для ПЗ', 'e');

        // Сохраняем текущие строки и включаем возможность повторного запроса.
        state.isErrorFetch = true;
        return;
      }

      // План хранится внутри текущей формы, отдельно для каждого вида работ.
      const plan =
        state.productionOperationType === StockOrderType.metall
          ? metalworkingPlan
          : assemblyPlan;
      plan.rows.value = state.filterObject.page
        ? plan.rows.value.concat(res.rows)
        : res.rows;
      // Как и прежде, общее количество фиксируется на первой странице.
      if (!state.filterObject.page) plan.count.value = res.count;

      state.countReadinessToComplectation = res.complect?.length || 0;
      state.readinesstoComplectationIds = res.complect;

      if (
        filters.shouldReadinessToComplectation &&
        state.countReadinessToComplectation === 0
      ) {
        state.items = [];
      } else {
        if (getProductionTask?.value) {
          // Индекс строки меняется после фильтрации и сортировки, поэтому ищем по id.
          const previousItemsById = new Map(
            state.items.map(item => [item.id, item])
          );
          const selectedIds = new Set(
            state.selectedAvailablePositions.map(item => item.id)
          );

          state.items = getProductionTask.value.map(item => {
            // Количество переносим по прежним правилам, выбор берём из общего списка.
            const previousItem = previousItemsById.get(item.id);

            return {
              ...item,
              isSelected: selectedIds.has(item.id),
              myQuantity: shouldPreserveManualQuantity
                ? previousItem?.myQuantity ?? item.myQuantity
                : item.myQuantity,
              typeIzd: item.type_izd || EntityTypes.detal
            };
          });
          state.allCount = getProductionTaskCount.value;
        }
      }

      // Обновляем снимки отмеченных строк актуальными данными и количеством сервера.
      unmountPosition(state.items);

      // Обновляем снимок только после успешного ответа и применения новых строк.
      quantityRecommendationFilterKey =
        requestedQuantityRecommendationFilterKey;
    } catch (error) {
      // Отмененный запрос не должен отображаться как ошибка таблицы.
      if (!isAbortError(error)) {
        // Сохраняем текущие строки и показываем возможность повторной загрузки.
        state.isErrorFetch = true;
      }
    } finally {
      state.isLoading = false;
      state.isPaginating = false;
    }
  };

  /**
   * Перезагружает список доступных позиций по строке поиска.
   * @param searchStr Строка поиска из таблицы.
   */
  const handleSearch = async (searchStr: string): Promise<void> => {
    // Строка поиска хранится отдельно, потому что серверный DTO собирается ниже.
    state.searchStr = searchStr;
    await unmountRefreshFilter({ ...state.filterObject, searchStr });
  };

  /**
   * Сравнивает настройки операции по полям общего контракта операций.
   * @param expected Независимый снимок с начала назначения исполнителей.
   * @param current Актуальная операция техпроцесса.
   * @returns true для новой операции или изменённых переданных настроек.
   */
  const isOperationChanged = (
    expected: ModelOperation | undefined,
    current: ModelOperation
  ): boolean => {
    if (!expected) return true;

    // Как на сервере, расчётные поля и отметки не относятся к настройкам операции.
    return OperationSchema.keyof().options.some(field => {
      if (
        [
          'ban',
          'startTime',
          'calculatedStartTime',
          'calculateNeedsTime',
          'planReadyDate',
          'startTimeDelay',
          'calculatedStartTimeDelay',
          'workStartReadinessDelay',
          'marks'
        ].includes(field)
      ) {
        return false;
      }

      // План может содержать сокращённые операции; отсутствующие поля не сравниваем.
      return (
        expected[field] !== undefined && expected[field] !== current[field]
      );
    });
  };

  /**
   * Обновляет техпроцессы, сохраняя назначения неизменённых операций.
   * @param onlyIfChanged Сохраняет открытое назначение, если настройки не менялись.
   * @returns true, если новые или изменённые операции требуют назначения.
   */
  const refreshSelectedOperations = async (
    onlyIfChanged: boolean = false
  ): Promise<boolean> => {
    // Грузим общий техпроцесс один раз, даже если он относится к нескольким строкам.
    const techProcessIds = new Set<number>();
    const previousOperations = new Map<string, ModelOperation>();
    const previousAssignments = new Map<string, IOperationResourceSelection>();

    for (const item of state.selectedPositionPO) {
      const techProcessId = item.entity?.techProcesses?.id;

      if (!techProcessId) throw new Error('Не найден техпроцесс позиции');

      techProcessIds.add(techProcessId);

      for (const operation of item.expectedOperations || []) {
        previousOperations.set(`${item.id}:${operation.id}`, operation);
      }
    }

    // Один тип операции может объединять разные сущности и несколько операций.
    for (const operation of arrayByWorkType(state.productionOperationType)) {
      for (const position of operation.productionOperatioins) {
        previousAssignments.set(`${position.id}:${position.operationId}`, {
          selectedUsers: [...(position.selectedUsers || [])],
          selectedEquipments: [...(position.selectedEquipments || [])]
        });
      }
    }

    const refreshedProcesses = new Map<
      number,
      Awaited<ReturnType<typeof fetchGetTechProcess>>
    >();

    // Последовательное чтение не создаёт всплеска запросов при большом ПЗ.
    for (const id of techProcessIds) {
      const techProcess = await fetchGetTechProcess(id);

      if (!techProcess) throw new Error('Не удалось загрузить техпроцесс');

      refreshedProcesses.set(id, techProcess);
    }

    // Проверка при возврате из карточки не должна пересоздавать неизменённые строки.
    if (
      onlyIfChanged &&
      state.selectedPositionPO.every(item => {
        const process = refreshedProcesses.get(
          item.entity?.techProcesses?.id || 0
        );

        if (!process) return false;

        const current = process.ban
          ? []
          : (process.operations || []).filter(operation => !operation.ban);
        const expected = item.expectedOperations || [];

        return (
          current.length === expected.length &&
          current.every(
            operation =>
              !isOperationChanged(
                expected.find(previous => previous.id === operation.id),
                operation
              )
          )
        );
      })
    ) {
      return false;
    }

    // Применяем только полный результат, чтобы ошибка чтения не обновила часть снимков.
    for (const item of [...state.items, ...state.selectedPositionPO]) {
      const techProcessId = item.entity?.techProcesses?.id;
      const techProcess = techProcessId
        ? refreshedProcesses.get(techProcessId)
        : null;

      if (!techProcess) continue;

      item.entity.techProcesses = {
        ...copyObject(techProcess),
        operations: techProcess.ban
          ? []
          : copyObject(techProcess.operations || []).filter(
              operation => !operation.ban
            )
      };
      item.selectedUsers = [];
      item.selectedEquipments = [];
    }

    state.userPositions = [];
    // Штатная сборка обновляет снимки и удаляет отсутствующие операции.
    updateOperationList();

    let needsReassignment = false;

    for (const operation of arrayByWorkType(state.productionOperationType)) {
      for (const position of operation.productionOperatioins) {
        const key = `${position.id}:${position.operationId}`;
        const current = position.entity.techProcesses.operations.find(
          item => item.id === position.operationId
        );
        const previousAssignment = previousAssignments.get(key);

        if (
          !previousAssignment ||
          isOperationChanged(previousOperations.get(key), current)
        ) {
          needsReassignment = true;
          continue;
        }

        // Переносим только эту операцию этой позиции, а не весь общий тип операции.
        position.selectedUsers = [...previousAssignment.selectedUsers];
        position.selectedEquipments = [
          ...previousAssignment.selectedEquipments
        ];
      }
    }

    return needsReassignment;
  };

  /** Сохраняет ПЗ или обновляет операции при конфликте актуальности. */
  const saveProductionTask = async (
    isNew: boolean = true,
    operations: IUniqueOperation[]
  ): Promise<any> => {
    if (state.isFectching) return;

    // После удаления всех операций нельзя отправлять позицию без назначений.
    if (
      state.selectedPositionPO.some(
        item => item.expectedOperations?.length === 0
      )
    ) {
      showMessage(
        '',
        'У выбранной позиции нет активных операций. Измените выбранные позиции или добавьте операции в техпроцесс.',
        'w'
      );
      return false;
    }

    state.isFectching = true;
    const productionOperationPos = useFormatPosition(
      state.selectedPositionPO.map((el, idx) => ({ ...el, idx })),
      operations
    ).map(({ id, idx, myQuantity, operationPositions, expectedOperations }) => {
      let formatedOperations = operationPositions.map(operPos => ({
        operationId: operPos.id,
        employeeId: operPos.employeeIds[0],
        equipmentId: operPos.equipmentIds[0]
      }));

      // Где-то появляются дубликаты, я не смог найти (правда, очень старался)
      // Отсекаем дубликаты операций
      const duplicateIds = [];
      formatedOperations = formatedOperations.filter(el => {
        if (duplicateIds.includes(el.operationId)) {
          return false;
        } else {
          duplicateIds.push(el.operationId);
          return true;
        }
      });

      return {
        id,
        idx,
        quantity: Number(myQuantity),
        operationPositions: formatedOperations,
        // Снимок берём с начала назначения, а не из изменяемой карточки сущности.
        expectedOperations
      };
    });

    for (const pos of productionOperationPos) {
      const usedEquipmentIds = new Set<number>();

      for (const element of pos.operationPositions) {
        if (!element.employeeId) {
          state.isFectching = false;
          return showMessage('', 'Выберите исполнителя для операций', 'e');
        }

        if (state.productionOperationType === StockOrderType.metall) {
          if (!element.equipmentId) {
            state.isFectching = false;
            return showMessage('', 'Выберите оборудование для операций', 'e');
          }

          if (usedEquipmentIds.has(element.equipmentId)) {
            state.isFectching = false;
            return showMessage(
              '',
              'Оборудование повторяется внутри производственной позиции',
              'e'
            );
          }

          usedEquipmentIds.add(element.equipmentId);
        }
      }
    }

    const data = {
      productionTaskId: props.productionTaskId,
      productionOperationPos
    };

    state.loader = true;

    let result: any = false;

    try {
      if (isNew) {
        result = await productionTaskStore.fetchCreateProductionTask({
          // Сохраняем ISO-формат, который ранее получался при JSON.stringify(Date).
          dueDate:
            state.dueDate instanceof Date
              ? state.dueDate.toISOString()
              : state.dueDate,
          typeWork: state.productionOperationType,
          details_filters: state.historySearch,
          description: state.description,
          productionOperationPos
        });
        if (result) {
          showMessage('', 'Производственное задание успешно создано', 's');
          setTimeout(() => window.location.reload(), 1000);
        } else {
          showMessage('', 'Ошибка при создании', 'e');
        }
      } else {
        const promises = data.productionOperationPos.map(pos =>
          fetchAddingProductionTaskPosition({
            type: state.productionOperationType,
            production_task_id: data.productionTaskId,
            operation_positions: pos.operationPositions,
            expectedOperations: pos.expectedOperations,
            quantity: pos.quantity,
            idx: pos.idx,
            ass_id: pos.id,
            metall_id: pos.id
          })
        );

        await Promise.all(promises);

        // Ответ подтверждает постановку в очередь; карточка дождётся сохранения всех позиций.
        emits(
          'unmount-add-position',
          data.productionOperationPos.map(pos => pos.id)
        );
      }
    } catch (error) {
      if (
        isClientError(error) &&
        error.status === 409 &&
        error.message.startsWith(
          'Операции технологического процесса были изменены.'
        )
      ) {
        try {
          const needsReassignment = await refreshSelectedOperations();
          showMessage(
            '',
            needsReassignment
              ? 'Операции технологического процесса изменились. Данные обновлены. Назначьте исполнителей и оборудование для новых и изменённых операций. Назначения остальных операций сохранены.'
              : 'Операции технологического процесса изменились. Данные обновлены, назначения оставшихся операций сохранены.',
            'w'
          );
        } catch {
          // Сохраняем прежний снимок: следующая попытка снова проверит его на сервере.
          showMessage(
            '',
            'Операции технологического процесса изменились, но не удалось обновить данные. Повторите сохранение, чтобы загрузить актуальные операции.',
            'e'
          );
        }
      } else if (isNew || isClientError(error)) {
        // Другие конфликты и сетевые ошибки сохраняют текущие назначения.
        showMessage(
          '',
          isClientError(error) ? error.message : 'Ошибка при создании',
          'e'
        );
      } else {
        throw error;
      }
    } finally {
      // После создания удерживаем блокировку до reload: повторный клик создаст ещё одно ПЗ.
      if (isNew) {
        state.loader = Boolean(result);
      } else {
        setTimeout(() => (state.loader = false), 1000);
      }

      // Ошибка разрешает исправление и повторную попытку с прежними назначениями.
      if (!isNew || !result) state.isFectching = false;
    }

    return result;
  };

  /** Создаёт ПЗ через общий обработчик сохранения и его блокировку. */
  const createProductionTask = (
    operations: IUniqueOperation[]
  ): Promise<boolean> => saveProductionTask(true, operations);

  /** Добавляет позиции через тот же обработчик сохранения. */
  const addingProductionTask = (
    operations: IUniqueOperation[]
  ): Promise<boolean> => saveProductionTask(false, operations);

  /** Формирует назначения и фиксирует исходные операции каждой выбранной сущности. */
  const updateOperationList = (): void => {
    state.uniqueOperationsAss.length = 0;
    state.uniqueOperationsMo.length = 0;

    const useArrayOperations = arrayByWorkType(state.productionOperationType);

    for (const item of state.selectedPositionPO) {
      const opers = item.entity?.techProcesses?.operations;
      // Глубокая копия не изменится при редактировании открытой карточки техпроцесса.
      item.expectedOperations = copyObject(
        (opers || []).filter(operation => !operation.ban)
      );
      if (!opers) continue;

      // Формируем список уникальных операций
      for (const operation of opers) {
        if (operation.ban) continue;
        const findOper = useArrayOperations.find(
          el => el.tOperationId === operation.tOperationId
        );

        // При разделении наследуем текущие назначения исходной операции.
        const inheritedAssignment =
          props.mode === CreateProductionTaskMode.decomposition
            ? item.decompositionOperationAssignments?.[operation.id]
            : null;

        item.selectedUsers = inheritedAssignment?.userId
          ? [inheritedAssignment.userId]
          : [];
        item.selectedEquipments = inheritedAssignment?.equipmentId
          ? [inheritedAssignment.equipmentId]
          : [];
        item.operationId = operation.id;

        if (!findOper) {
          useArrayOperations.push({
            ...operation,
            counts: 1,
            productionOperatioins: copyObject([item])
          });
        } else {
          findOper.counts += 1;
          findOper.productionOperatioins.push(copyObject(item));
        }
      }
    }
  };

  const clearAllState = (): void => {
    state.uniqueOperationsAss.length = 0;
    state.uniqueOperationsMo.length = 0;
  };

  const handleSwitch = async (
    item: ISwitchEmitItem<ProductionTaskDeficitFilterEnum>
  ): Promise<void> => {
    const value = switchAction(item);

    if (!value) return;

    state.deficitFilter = value;

    if (!state.filterObject) return;

    await unmountRefreshFilter(state.filterObject);
  };

  return {
    unmountPosition,
    handleAddPositions,
    deletePosition,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    updateOperationList,
    refreshSelectedOperations,
    clearAllState,
    handleSwitch,
    selectedSwitchLabel,
    arrayByWorkType,
    types
  };
};
