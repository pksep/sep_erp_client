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
  ModelProductionOperationPos,
  ProductionTaskDeficitFilterEnum,
  SortReadinesEnum
} from '@pksep/zod-shared';
import { useFormatPosition } from '@/extensions/production-task/use-format-position';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { IRangeForDatePicker } from '@pksep/yui';
import useSwitch from '@/extensions/use-switch';
import { ISwitchEmitItem, ISwtichItem } from '@/extensions/interface/interface';
import useProductionTask from '@/api/production-task';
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

export interface ICreateProductionTaskFunctionsOptions {
  state: ICreateProductionTaskState;
  props: ICreateProductionTask;
  emits: (event: 'unmount-add-position') => void;
}

export const useCreateProductionTaskFunctions = (
  options: ICreateProductionTaskFunctionsOptions
) => {
  const { state, props, emits } = options;

  const { fetchAddingProductionTaskPosition } = useProductionTask();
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

  // Храним независимый снимок фильтров, меняющих серверную рекомендацию.
  let quantityRecommendationFilterKey: string | null = null;

  const getProductionTask = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMo
      : productionTaskStore.getProductionTaskAss
  );

  const getProductionTaskCount = computed(() =>
    state.productionOperationType === StockOrderType.metall
      ? productionTaskStore.getProductionTaskMoCount
      : productionTaskStore.getProductionTaskAssCount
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

  const unmountPosition = (selectedItems: IProductionTaskItem[]): void => {
    state.items = selectedItems;
  };

  const handleAddPositions = (): void => {
    state.selectedPositionPO = state.selectedPositionPO.concat(
      state.items.filter(item => item.isSelected)
    );
    state.items = state.items.map(item => ({ ...item, isSelected: false }));
  };

  const deletePosition = (selectedItems: IProductionTaskItem[]): void => {
    state.selectedPositionPO = selectedItems.filter(item => item.isSelected);
  };

  const unmountOpenOrderFilter = (open: boolean): void => {
    state.openOrderFilter = open;
  };

  const unmountRefreshFilter = async (
    filters: IFilterObjectProdTask,
    newPage = 0
  ): Promise<void> => {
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

      const res = await productionTaskStore.fetchPlanForProductionTask(
        state.filterObject as PlanForProductionTaskDtoZodType
      );

      if (!res) {
        // Показываем штатное уведомление вместо создания искусственной ошибки.
        showMessage('', 'Не удалось загрузить позиции для ПЗ', 'e');

        // Сохраняем текущие строки и включаем возможность повторного запроса.
        state.isErrorFetch = true;
        return;
      }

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

          state.items = getProductionTask.value.map(item => {
            // Предыдущее состояние строки нужно для выделения и ручного количества.
            const previousItem = previousItemsById.get(item.id);

            return {
              ...item,
              isSelected: previousItem?.isSelected ?? false,
              myQuantity: shouldPreserveManualQuantity
                ? previousItem?.myQuantity ?? item.myQuantity
                : item.myQuantity,
              typeIzd: item.type_izd || EntityTypes.detal
            };
          });
          state.allCount = getProductionTaskCount.value;
        }
      }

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

  const saveProductionTask = async (
    isNew: boolean = true,
    operations: ModelProductionOperationPos
  ): Promise<any> => {
    if (state.isFectching) return;
    state.isFectching = true;
    const productionOperationPos = useFormatPosition(
      state.selectedPositionPO.map((el, idx) => ({ ...el, idx })),
      operations
    ).map(({ id, idx, myQuantity, operationPositions }) => {
      let formatedOperations = operationPositions.map(operPos => {
        const extraAssignments = operPos.extraAssignments || [];
        const primaryQuantity =
          Number(operPos.quantity) -
          extraAssignments.reduce(
            (sum, assignment) => sum + Number(assignment.quantity),
            0
          );

        return {
          operationId: operPos.id,
          employeeId: operPos.employeeIds[0],
          equipmentId: operPos.equipmentIds[0],
          ...(extraAssignments.length
            ? {
                assignments: [
                  {
                    userId: operPos.employeeIds[0],
                    equipmentId: operPos.equipmentIds[0] || null,
                    quantity: primaryQuantity
                  },
                  ...extraAssignments.map(assignment => ({
                    userId: assignment.userId,
                    equipmentId: assignment.equipmentId || null,
                    quantity: Number(assignment.quantity)
                  }))
                ]
              }
            : {})
        };
      });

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
        operationPositions: formatedOperations
      };
    });

    for (const pos of productionOperationPos) {
      const usedEquipmentIds = new Set<number>();

      for (const element of pos.operationPositions) {
        if (element.assignments?.length) {
          if (!PARALLEL_ASSIGNMENTS_ENABLED) {
            state.isFectching = false;
            return showMessage('', 'Разделение операции ещё не доступно', 'e');
          }

          if (
            element.assignments.some(
              assignment =>
                !assignment.userId ||
                !Number.isInteger(assignment.quantity) ||
                assignment.quantity < 1 ||
                (state.productionOperationType === StockOrderType.metall &&
                  !assignment.equipmentId)
            ) ||
            element.assignments.reduce(
              (sum, assignment) => sum + assignment.quantity,
              0
            ) !== pos.quantity
          ) {
            state.isFectching = false;
            return showMessage(
              '',
              'Проверьте исполнителей и распределённое количество',
              'e'
            );
          }
        }

        if (!element.employeeId) {
          state.isFectching = false;
          return showMessage('', 'Выберите исполнителя для операций', 'e');
        }

        if (state.productionOperationType === StockOrderType.metall) {
          if (!element.equipmentId) {
            state.isFectching = false;
            return showMessage('', 'Выберите оборудование для операций', 'e');
          }

          const equipmentIds = element.assignments?.length
            ? element.assignments.map(assignment => assignment.equipmentId)
            : [element.equipmentId];

          for (const equipmentId of equipmentIds) {
            if (usedEquipmentIds.has(equipmentId)) {
              state.isFectching = false;
              return showMessage(
                '',
                'Оборудование повторяется внутри производственной позиции',
                'e'
              );
            }

            usedEquipmentIds.add(equipmentId);
          }
        }
      }
    }

    const data = isNew
      ? {
          dueDate: state.dueDate,
          typeWork: state.productionOperationType,
          details_filters: state.historySearch,
          description: state.description,
          productionOperationPos
        }
      : { productionTaskId: props.productionTaskId, productionOperationPos };

    state.loader = true;

    let result: any = false;

    if (isNew) {
      result = await productionTaskStore.fetchCreateProductionTask(data);
      if (result) {
        showMessage('', 'Производственное задание успешно создано', 's');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        showMessage('', 'Ошибка при создании', 'e');
      }
    } else {
      try {
        const promises = data.productionOperationPos.map(pos =>
          fetchAddingProductionTaskPosition({
            type: state.productionOperationType,
            production_task_id: data.productionTaskId,
            operation_positions: pos.operationPositions,
            quantity: pos.quantity,
            idx: pos.idx,
            ass_id: pos.id,
            metall_id: pos.id
          })
        );

        await Promise.all(promises);

        showMessage('', 'Позиция успешно создано', 's');
        emits('unmount-add-position');
      } catch (error) {
        if (isClientError(error)) {
          showMessage('', error.message, 'e');
          return;
        }

        throw error;
      } finally {
        state.isFectching = false;
      }
    }

    setTimeout(() => (state.loader = false), 1000);
    state.isFectching = false;

    return result;
  };

  // Использование:
  const createProductionTask = (
    operations: ModelProductionOperationPos
  ): Promise<boolean> => saveProductionTask(true, operations);

  const addingProductionTask = (
    operations: ModelProductionOperationPos
  ): Promise<boolean> => saveProductionTask(false, operations);

  const updateOperationList = (): void => {
    state.uniqueOperationsAss.length = 0;
    state.uniqueOperationsMo.length = 0;

    const useArrayOperations = arrayByWorkType(state.productionOperationType);

    for (const item of state.selectedPositionPO) {
      const opers = item.entity?.techProcesses?.operations;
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
    unmountOpenOrderFilter,
    unmountRefreshFilter,
    handleSearch,
    saveProductionTask,
    createProductionTask,
    addingProductionTask,
    updateOperationList,
    clearAllState,
    handleSwitch,
    selectedSwitchLabel,
    arrayByWorkType,
    types
  };
};
