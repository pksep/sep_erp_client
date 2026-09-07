import { IOptionWithHint } from '@/components/interface';
import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableItem
} from '@/components/Sclad/MetalloworkingSclad/interface';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import { showMessage } from '@/utils';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';
import { handleScroll } from '@/utils/pagination';
import numword from '@/utils/word/numword';
import {
  getQueryBoolean,
  setQueryBoolean
} from '@/extensions/filters/query-filter-utils';
import useFilters from '@/extensions/filters/use-filter';
import {
  EntityTypes,
  IFiltersByByOrder,
  IFiltersByParents,
  ModelMetaloworking,
  ModelProductionOperationPos,
  ModelTechProcess,
  moreMinusNum,
  OrderTypeEnum,
  ProductionPlanSortField,
  returnDificit
} from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import printJS from 'print-js';
import { getLocalDate } from '@/utils/date/date-to-locale';
import useSignal from '@/extensions/use-signal';
import useMetalloworking from '@/api/metalloworking';
import type { LocationQueryValue } from 'vue-router';
import { isClientError } from '@pksep/reqi';
import {
  getWarehouseReadinessDateFilter,
  getWarehouseReadinessDateFilterQuery,
  WarehouseReadinessDateFilterEnum
} from '@/utils/filters/warehouse-readiness-date-filter';

const useMetalloworkinScladTable = (options?: {
  decorators?: IExtensionDecorators & {
    archive?: <T extends () => any>(calle: T) => () => Promise<void>;
  };
  filters?: {
    isDiscontinued?: LocationQueryValue;
    warehouseReadinessDateFilter?: LocationQueryValue;
  };
}) => {
  const { fetchPagination, deleteMetalloworking } = useMetalloworking();
  const { setQueries } = useFilters();

  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: handleCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useExportTable();

  const { signal, createUpdateDataSignal } = useSignal();

  const state = reactive<{
    isScrolling: boolean;
    optionsSelectColumn: IExportTableItems<
      keyof IMetalloworkingScladTableItem
    >[];
    items: IMetalloworkingScladExtensionTableItem[];
    itemsCount: number;
    page: number;
    shipmentsIds: number[] | null;
    childrenByProductionTaskIds: number[];
    stockIds: number[];
    searchString: string;
    typeEntity: OrderTypeEnum | null;
    isCanWatch: boolean;
    usersOptions: IOptionWithHint[];
    usersId: string[];
    selectColumns: Set<keyof IMetalloworkingScladTableItem>;
    byParents: IFiltersByParents;
    loader: boolean;
    isErrorFetch: boolean;
    isPaginating: boolean;
    warehouseReadinessDateFilter: WarehouseReadinessDateFilterEnum;
    sortedThColumns: ITableSortThItem<ProductionPlanSortField>[];
    isDiscontinued: boolean;
  }>({
    isScrolling: false,
    items: [],
    itemsCount: 0,
    page: 0,
    childrenByProductionTaskIds: [],
    shipmentsIds: [],
    stockIds: [],
    searchString: '',
    typeEntity: OrderTypeEnum.buyer,
    selectColumns: new Set(),
    optionsSelectColumn: [
      { label: 'calculatedStartTimeDelay', field: 'calculatedStartTimeDelay' },
      {
        label: 'number',
        field: 'number'
      },

      {
        label: 'image',
        field: 'image'
      },

      {
        label: 'designation',
        field: 'designation'
      },

      {
        label: 'name',
        field: 'name'
      },
      {
        label: 'orderedByProduction',
        field: 'orderedByProduction'
      },
      {
        label: 'ordered',
        field: 'ordered'
      },

      {
        label: 'warehouseReadinessDate',
        field: 'warehouseReadinessDate'
      },

      {
        label: 'complectataionReadiness',
        field: 'complectataionReadiness'
      },

      {
        label: 'requiredDate',
        field: 'requiredDate'
      },

      {
        label: 'demand',
        field: 'demand'
      },

      {
        label: 'minRemainingDeficit',
        field: 'minRemainingDeficit'
      },

      {
        label: 'countOnWarehouse',
        field: 'countOnWarehouse'
      }
    ],
    isCanWatch: true,
    usersOptions: [],
    usersId: [],
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    loader: false,
    isErrorFetch: false,
    isPaginating: false,
    warehouseReadinessDateFilter: getWarehouseReadinessDateFilter(
      options?.filters?.warehouseReadinessDateFilter
    ),
    isDiscontinued: options?.filters?.isDiscontinued
      ? getQueryBoolean(options.filters.isDiscontinued)
      : false,
    sortedThColumns: [
      {
        sortField: ProductionPlanSortField.calculatedCreateTime,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.warehouseReadinessDate,
        sortDesc: false
      },
      {
        sortField: ProductionPlanSortField.orderedByProduction,
        sortDesc: undefined
      }
    ]
  });

  const unmountUpdateByDetalId = async (detalId: number): Promise<void> => {
    const item = state.items.find(item => item.entityId === detalId);

    if (!item) return;

    if (
      state.warehouseReadinessDateFilter !==
      WarehouseReadinessDateFilterEnum.all
    ) {
      // Повторно применяем фильтр после изменения вычисляемой складской даты.
      clearPagination();
      state.loader = true;
      await fetchOrderPagination();
      return;
    }

    let orderIds = [];

    if (state.typeEntity === OrderTypeEnum.buyer) {
      orderIds = state.shipmentsIds;
    } else if (state.typeEntity === OrderTypeEnum.sclad) {
      orderIds = state.stockIds;
    }

    const userId = state.usersId[0] ? Number(state.usersId[0]) : null;

    let byOrder: IFiltersByByOrder | undefined;
    if (orderIds.length) {
      byOrder = {
        orderId: orderIds,
        customer: state.typeEntity
      };
    }

    const newMetalloworking = await fetchPagination(
      {
        page: state.page,
        isBan: false,
        childrenByProductionTaskIds: state.childrenByProductionTaskIds,
        byOrder,
        searchString: state.searchString,
        byParents: state.byParents,
        responsibleUserId: userId,
        sort: state.sortedThColumns.filter(
          column => column.sortDesc !== undefined
        ),
        warehouseReadinessDateFilter: state.warehouseReadinessDateFilter,
        metalloworkingID: item.id,
        isDiscontinued: state.isDiscontinued
      },
      signal.value
    );

    const newItemWithAdditionalData = newMetalloworking.rows[0];

    if (newItemWithAdditionalData.id !== item.id) return;

    const formtedItem = getMetalloworkingScladExtensionTableItem(
      newItemWithAdditionalData
    );

    Object.assign(item, formtedItem);
  };

  watch(
    [
      () => state.searchString,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.usersId,
      () => state.byParents,
      () => state.sortedThColumns,
      () => state.warehouseReadinessDateFilter,
      () => state.isDiscontinued
    ],
    async () => {
      if (!state.isCanWatch) return;

      setPath();
      clearPagination();
      state.loader = true;
      await fetchOrderPagination();
    },
    {
      deep: true
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      clearPagination();
      state.isCanWatch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      state.loader = true;

      setPath();
      await fetchOrderPagination();
      state.isCanWatch = true;
    }
  );

  /**
   * Сохраняет фильтр снятых с производства позиций в query-параметры.
   */
  const setPath = (): void => {
    // Неактивный фильтр удаляется из адресной строки.
    setQueries({
      isDiscontinued: setQueryBoolean(state.isDiscontinued),
      warehouseReadinessDateFilter: getWarehouseReadinessDateFilterQuery(
        state.warehouseReadinessDateFilter
      )
    });
  };

  const fetchOrderPagination = async (): Promise<any | null> => {
    // Сбрасываем прошлую ошибку перед новым запросом складской металлообработки.
    state.isErrorFetch = false;

    const func = async (): Promise<any | null> => {
      // Создаем signal текущего запроса до try для проверки отмены в catch.
      const currentSignal = createUpdateDataSignal();

      // Сохраняем signal для отмены при запуске следующего запроса.
      signal.value = currentSignal;

      try {
        let orderIds = [];

        if (state.typeEntity === OrderTypeEnum.buyer) {
          orderIds = state.shipmentsIds;
        } else if (state.typeEntity === OrderTypeEnum.sclad) {
          orderIds = state.stockIds;
        }

        const userId = state.usersId[0] ? Number(state.usersId[0]) : null;

        let byOrder: IFiltersByByOrder | undefined;
        if (orderIds.length) {
          byOrder = {
            orderId: orderIds,
            customer: state.typeEntity
          };
        }

        const res = await fetchPagination(
          {
            page: state.page,
            isBan: false,
            childrenByProductionTaskIds: state.childrenByProductionTaskIds,
            byOrder,
            searchString: state.searchString,
            byParents: state.byParents,
            responsibleUserId: userId,
            sort: state.sortedThColumns.filter(
              column => column.sortDesc !== undefined
            ),
            warehouseReadinessDateFilter: state.warehouseReadinessDateFilter,
            isDiscontinued: state.isDiscontinued
          },
          currentSignal
        );

        // Не применяем результат отмененного запроса.
        if (currentSignal.aborted) return null;

        state.items = state.items.concat(
          getMetalloworkingScladExtensionTableItems(res.rows)
        );
        state.itemsCount = res.count;

        return res;
      } catch (error) {
        // Отмененный предыдущим запуском запрос не считается ошибкой загрузки.
        if (currentSignal.aborted) return null;

        // Переключаем таблицу в состояние ошибки и сохраняем текущие строки.
        state.isErrorFetch = true;

        if (isClientError(error)) {
          showMessage('', error.message, 'e');
        }

        return null;
      } finally {
        state.loader = false;
      }
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (state.items.length) {
      try {
        state.isPaginating = true;
        state.page += 1;
        await fetchOrderPagination();
      } catch {
        state.page -= 1;
      } finally {
        state.isPaginating = false;
      }
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      state.items = [];
      state.itemsCount = 0;
    };

    if (options?.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: state.itemsCount,
      itemsLength: state.items.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getMetalloworkingScladExtensionTableItems = (
    items: (ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated?: string;
      calculatedCreateTime?: string;
      calculateNeedsTime?: string;
      childrenCalculateNeedsTime?: string;
      isOrderedByStockOrder?: boolean;
      warehouseReadinessDate?: string;
      productionDelay?: number;
      calculatedStartTimeDelay?: number | null;
      production_operation_pos?: ModelProductionOperationPos[];
      production_task?: Array<{
        production_operation_pos?: ModelProductionOperationPos[];
      }>;
    })[]
  ): IMetalloworkingScladExtensionTableItem[] =>
    items.map(item => getMetalloworkingScladExtensionTableItem(item));

  const getMetalloworkingScladExtensionTableItem = (
    item: ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated?: string;
      calculatedCreateTime?: string;
      calculateNeedsTime?: string;
      childrenCalculateNeedsTime?: string;
      isOrderedByStockOrder?: boolean;
      warehouseReadinessDate?: string;
      productionDelay?: number;
      calculatedStartTimeDelay?: number | null;
      production_operation_pos?: ModelProductionOperationPos[];

      production_task?: Array<{
        production_operation_pos?: ModelProductionOperationPos[];
      }>;
    }
  ): IMetalloworkingScladExtensionTableItem => {
    let productionOperationPos: ModelProductionOperationPos[] = [];

    if (item.production_task) {
      const tasks = item.production_task?.[0]?.production_operation_pos?.filter(
        pos => pos.metall_id === item.id
      );

      productionOperationPos = tasks || [];
    } else {
      productionOperationPos = item.production_operation_pos || [];
    }

    const orderedByProduction = productionOperationPos.reduce(
      (sum: number, item: ModelProductionOperationPos) => sum + item.quantity,
      0
    );

    return {
      countOnWarehouse: item?.detal?.quantity || 0,
      discontinued: item?.detal?.discontinued || false,
      attention: item?.detal?.attention || false,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      description: item?.detal?.description || '',
      demand: item?.detal?.deficit_by_sclad || 0,
      designation: item?.detal?.designation || '-',
      name: item?.detal?.name || '-',
      entityId: item?.detal_id,
      id: item?.id,
      image: item?.detal?.ava_path || '',
      minRemainingDeficit: item?.detal
        ? returnDificit(item?.detal, item?.detal.quantity)
        : 0,
      operations: item?.tech_process?.operations?.length || 0,
      ordered: moreMinusNum(item?.kolvo_shipments - item?.kolvo_create),
      orderedByProduction,
      readness: Number(item?.precentCreated || 0),
      requiredDate: getLocalDate(item?.calculatedCreateTime, '-'),
      calculatedNeedTime: item.calculateNeedsTime || '',
      complectataionReadiness: item.childrenCalculateNeedsTime || '',
      delayProduction: item.productionDelay || 0,
      calculatedStartTimeDelay: item.calculatedStartTimeDelay ?? null,
      warehouseReadinessDateValue: item?.warehouseReadinessDate || null,
      warehouseReadinessDate: getLocalDate(item?.warehouseReadinessDate, '-')
    };
  };

  function unmountSelectColumn(
    items: Set<keyof IMetalloworkingScladTableItem>
  ): void {
    state.selectColumns = items;
  }

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  /**
   * Обновляет правила сортировки таблицы.
   * @param columns Список сортируемых колонок из компонента таблицы.
   */
  const unmountSort = (
    columns: ITableSortThItem<ProductionPlanSortField>[]
  ): void => {
    // Сохраняем полный список, чтобы watcher сбросил пагинацию и запросил данные заново.
    state.sortedThColumns = columns;
  };

  const unmountCloseSelectTablePrint = (): void => {
    state.selectColumns.clear();
    handleCloseSelectTablePrint();
  };

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[] | null
  ): void => {
    state.byParents = {
      cbedIds: [],
      detalIds: [],
      productIds: []
    };

    if (!value) return;

    const addToFilter = (value: IParentItems): void => {
      switch (value.type) {
        case EntityTypes.cbed:
          state.byParents.cbedIds.push(value.id);
          break;

        case EntityTypes.product:
          state.byParents.productIds.push(value.id);
          break;

        case EntityTypes.detal:
          state.byParents.detalIds.push(value.id);
          break;

        default:
          break;
      }
    };

    if (Array.isArray(value)) {
      for (const item of value) {
        addToFilter(item);
      }
    } else {
      addToFilter(value);
    }
  };

  const unmountArchive = async (metalloworkingIds: number[]): Promise<void> => {
    try {
      const func = async (): Promise<void> => {
        const promises = [];

        for (const id of metalloworkingIds) {
          const func = async (): Promise<number> => {
            const res = await deleteMetalloworking(id);

            state.items = state.items.filter(item => item.id !== id);

            return res.id;
          };

          promises.push(func());
        }

        const res = await Promise.allSettled(promises);

        for (const response of res) {
          if (response.status === 'fulfilled') {
            state.items = state.items.filter(
              item => item.id !== response.value
            );
          }
        }

        if (res.every(item => item.status === 'fulfilled')) {
          const label = numword(res.length, ['Заказ', 'Заказы', 'Заказы']);
          const action = numword(res.length, [
            'перемещен',
            'перемещены',
            'перемещены'
          ]);
          showMessage(
            '',
            `${label} склада на металлообработку ${action} в архив`,
            's'
          );
        }

        if (res.some(item => item.status === 'rejected')) {
          if (res.some(item => item.status === 'fulfilled')) {
            showMessage('', 'Не все выбранные заказы перемещены в архив', 'w');
          } else {
            showMessage('', 'Не удалось переместить заказы в архив', 'e');
          }
        }
      };

      if (options?.decorators?.archive) {
        return await options.decorators.archive(func)();
      }

      return await func();
    } catch (error) {
      if (isClientError(error)) {
        showMessage('', error.message, 'e');
        return;
      }

      throw error;
    }
  };

  const handlePrint = (id: string): void => {
    // Получаем все исппользуемые стили
    const styles = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map(node => node.outerHTML)
      .join('\n');
    printJS({
      printable: id || 'metalloworking-sclad-table',
      type: 'html',
      targetStyles: ['*'],
      documentTitle: 'Заказ склада на металлобработку',

      style: `
      ${styles}

      @page {
          size: A4 landscape !important;
          margin: 10mm
        }

      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          position: static !important;
        }
        body {
          zoom: 0.7;
        }

        body .link {

          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }

      }
    `
    });
  };

  return {
    state,
    isOpenSelectTablePrint,
    unmountSelectColumn,
    unmountCloseSelectTablePrint,
    unmountSearch,
    unmountSort,
    unmountUpdateByDetalId,
    handleOpenSelectTablePrint,
    unmountChangePrantData,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    paginationFetch,
    unmountArchive,
    handlePrint
  };
};

export default useMetalloworkinScladTable;
