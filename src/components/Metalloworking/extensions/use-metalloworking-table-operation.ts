import {
  IMetalloworkingTableOperationItem,
  IMetalloworkingTableOperationItemExtenasion,
  IShortOperationItem
} from '@/components/Metalloworking/interfaces/interfaces';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import { IFilterTypeOption } from '@/UI/Filters/interface';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import { getTimeFromMinute } from '@/utils/time';
import {
  dateToFormat,
  leftToDoByMarks,
  MetalloworkingStatus,
  ModelMarks,
  ModelMetaloworkingByOperation,
  ModelOperation,
  moreMinusNum,
  OrderTypeEnum,
  ParentType,
  ParentTypeEnum,
  workingForMarks,
  worksHors
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { onMounted, onUnmounted, reactive, toValue, watch } from 'vue';

const useMetalloworkingTableOperation = (
  typeOperationId: () => number,
  options?: IExtenstionOptions
) => {
  const metalloworkinStore = useMetalworkingStore();
  const stockStore = useStockOrderStore();
  const shipmentStore = useShipmentStore();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalloworkinStore);

  const state = reactive<{
    isScrolling: boolean;
    items: IMetalloworkingTableOperationItemExtenasion[];
    page: number;
    searchString: string;
    status: MetalloworkingStatus[];
    isCanWatch: boolean;
    parentData: {
      parentId: number | null;
      parentType: ParentType | null;
    };
    typeOptions: IFilterTypeOption<MetalloworkingStatus>[];
    orderTypeEntity: OrderTypeEnum;
    shipmentsIds: number[];
    stockIds: number[];
    optionsSelectedColumns: IExportTableItems<
      keyof IMetalloworkingTableOperationItem
    >[];
    selectedColumns: Set<keyof IMetalloworkingTableOperationItem>;
  }>({
    isScrolling: false,
    page: 0,
    searchString: '',
    isCanWatch: true,
    items: [],
    status: [MetalloworkingStatus.all],
    parentData: {
      parentId: null,
      parentType: null
    },
    shipmentsIds: [],
    stockIds: [],
    orderTypeEntity: OrderTypeEnum.buyer,
    typeOptions: [
      {
        label: 'В очереди',
        type: 'orange',
        value: MetalloworkingStatus.calculating
      },
      {
        label: 'Выполняется',
        type: 'blue',
        value: MetalloworkingStatus.processing
      }
    ],
    selectedColumns: new Set(),
    optionsSelectedColumns: [
      {
        label: '№',
        field: 'number'
      },
      {
        label: 'Изображение',
        field: 'image'
      },
      {
        label: 'Обозначение',
        field: 'designation'
      },
      {
        label: 'Наименование',
        field: 'name'
      },
      {
        label: 'Кол-во, шт',
        field: 'count'
      },
      {
        label: 'Дата по срочности',
        field: 'dateUrgency'
      },
      {
        label: 'Дата плановой отгрузки',
        field: 'dateShipment'
      },
      {
        label: 'Параметры заготовки',
        field: 'parametrs'
      },
      {
        label: 'Заготовка',
        field: 'workpiece'
      },
      {
        label: 'Операции',
        field: 'operations'
      },
      {
        label: 'Предыдущая операция',
        field: 'prevOperation'
      },
      {
        label: 'Статус',
        field: 'status'
      },
      {
        label: 'Сделано, шт',
        field: 'complited'
      },
      {
        label: 'Осталось, шт',
        field: 'remaining'
      },
      {
        label: 'Норма времени',
        field: 'standartTime'
      },
      {
        label: 'Дата исполнения',
        field: 'dataExecution'
      },
      {
        label: 'Исполнитель',
        field: 'executer'
      },
      {
        label: 'Отработано, н.ч.',
        field: 'worked'
      },
      {
        label: 'Следущая операция',
        field: 'nextOperation'
      }
    ]
  });

  watch(
    [() => state.searchString, () => state.shipmentsIds, () => state.stockIds],
    async () => {
      if (state.isCanWatch) {
        clearPagination();
        await fetchOperations();
      }
    }
  );

  watch(
    [() => state.parentData, () => state.status],
    async () => {
      if (state.isCanWatch) {
        clearPagination();
        await fetchOperations();
      }
    },
    { deep: true }
  );

  watch(
    () => state.orderTypeEntity,
    async () => {
      try {
        state.isCanWatch = false;
        clearPagination();
        state.stockIds = [];
        state.shipmentsIds = [];
        await fetchOperations();
      } finally {
        state.isCanWatch = true;
      }
    }
  );

  const fetchOperations = async (): Promise<any | null> => {
    let detalIds = [];
    let shipmentsIds = null;

    if (state.orderTypeEntity === OrderTypeEnum.buyer) {
      detalIds = shipmentStore.getShipments.flatMap(shipment =>
        state.shipmentsIds.includes(shipment.id) && shipment.detals
          ? shipment.detals.map(detal => detal.id)
          : []
      );

      shipmentsIds = state.shipmentsIds;

      if (state.shipmentsIds.length && !detalIds.length) {
        clearPagination();
        return null;
      }
    } else if (state.orderTypeEntity === OrderTypeEnum.sclad) {
      detalIds = stockStore.getStockOrders
        .filter(
          stock =>
            state.stockIds.includes(stock.id) &&
            stock.items.some(item => item.detal_id)
        )
        .flatMap(stock => stock.items.map(item => item.detal_id));

      detalIds = detalIds.flat();

      if (state.stockIds.length && !detalIds.length) {
        clearPagination();
        return null;
      }
    }

    // функция запроса данных
    const func = async (): Promise<any | null> => {
      const res =
        await metalloworkinStore.fetchAllMetalloworkingOperationPagination({
          page: state.page,
          parentData: state.parentData,
          detalIds: detalIds,
          shipmentId: shipmentsIds,
          searchString: state.searchString,
          operationId: toValue(typeOperationId),
          status: state.status[0] || MetalloworkingStatus.all
        });

      if (res) {
        state.items = state.items.concat(
          res.rows.map(item => getOperationItems(item))
        );
        return res;
      }
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для loader
    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    const res = await func();

    return res;
  };

  const paginationFetch = async (): Promise<void> => {
    state.page = state.page + 1;

    await fetchOperations();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const clearPagination = (): void => {
    const func = () => {
      state.page = 0;
      state.items = [];
      metalloworkinStore.clearMetallworking();
    };

    // если передан декоратор, то оборачиваем функию запрос в нее
    // в основном для сброса других данных
    if (options?.decorators?.clearPagination) {
      return options?.decorators?.clearPagination(func)();
    }

    return func();
  };

  const resetFilters = (): void => {
    state.isCanWatch = false;
    state.searchString = '';
    state.isCanWatch = true;
  };

  const getOperationItems = (
    item: ModelMetaloworkingByOperation
  ): IMetalloworkingTableOperationItemExtenasion => {
    if (item.id === 251371) {
      console.log(workingForMarks(item.current, item.current.marks));
      console.log(item.current.marks);
    }

    const [status, statusBadgesType] = getStatus(item);
    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);
    return {
      id: item.id,
      shipmentId: item.shipment_id,
      attention: item.entity.attention,
      discontinued: item.entity.discontinued,
      complited: item.current.createCount,
      count: count,
      dataExecution: getDateExecuter(item),
      currentId: item.current.id,
      currentTypeId: item.current.tOperationId,
      dateShipment: item?.shipment?.date_shipments
        ? dateToFormat(item.shipment.date_shipments)
        : '-',
      dateUrgency: item?.shipment?.date_by_urgency
        ? dateToFormat(item.shipment.date_by_urgency)
        : '-',
      designation: item.entity.designation,
      executer: getUser(item),
      documents: item.entity?.documents || [],
      image: item.entity.ava_path || '',
      name: item.entity.name,
      descriptions: item.entity.description,
      operations: item?.entity?.techProcesses?.operations?.length || 0,
      parametrs: item.entity.workpiece_characterization,
      remaining: leftToDoByMarks(item.current, item),
      standartTime: getStandartTime(item),
      status,
      detalId: item.detal_id,
      worked: getTimeFromMinute(
        workingForMarks(item.current, item.current.marks)
      ),
      workpiece: item.entity?.mat_za_obj?.name || 'Нет заготовки',
      prevOperation: item.before ? getShortOperation(item, item.before) : null,
      nextOperation: item.after ? getShortOperation(item, item.after) : null,
      statusBadgesType
    };
  };

  const getStandartTime = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current) return `0 / 0`;

    const current = item.current;

    const count = moreMinusNum(item.kolvo_shipments - item.kolvo_create);

    const totalTime = worksHors(current) * count;

    return getTimeFromMinute(totalTime);
  };

  const getStatus = (
    item: ModelMetaloworkingByOperation
  ): [string, 'blue' | 'orange' | 'green'] => {
    const countShipment = item.kolvo_shipments - item.kolvo_create;

    const countCreate = item.current.createCount;

    if (countShipment - countCreate <= 0) return ['Готово', 'green'];
    else if (countCreate) return ['Выполняется', 'blue'];
    else return ['В очереди', 'orange'];
  };

  const getUser = (item: ModelMetaloworkingByOperation): string =>
    item?.current?.typeOperation?.users?.[0]?.login || '-';

  const getShortOperation = (
    item: ModelMetaloworkingByOperation,
    operation: ModelOperation
  ): IShortOperationItem => {
    const total = item.entity.production_ordered;
    let complited = 0;

    if (operation.marks) {
      for (const mark of operation.marks) {
        if (!mark.ban && !mark.brak)
          complited += mark.kol - mark.quantity_shipped;
      }
    }

    return {
      id: operation.id,
      tOperationId: operation.tOperationId,
      name: operation.full_name,
      total,
      complited
    };
  };

  const findMark = (
    operationId: number,
    marks: ModelMarks[]
  ): ModelMarks | null => {
    return marks.find(mark => mark.oper_id === operationId);
  };

  const getDateExecuter = (item: ModelMetaloworkingByOperation): string => {
    if (!item.current?.marks && !item.current?.marks.length) return '-';

    const mark = findMark(item.current.id, item.current.marks);
    if (!mark || !mark.date_build) return '-';

    return dateToFormat(mark.date_build);
  };

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[] | null
  ): void => {
    if (!value) {
      state.parentData = {
        parentId: null,
        parentType: null
      };

      return;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        state.parentData = {
          parentId: null,
          parentType: null
        };
      } else {
        state.parentData = {
          parentId: value[0].id,
          parentType: ParentTypeEnum[value[0].type]
        };
      }
    } else {
      state.parentData = {
        parentId: value.id,
        parentType: ParentTypeEnum[value.type]
      };
    }
  };

  // Получение id выбранных заказов в фильтре заказа
  const unmountSelectOrderFilter = (ids: number[]): void => {
    switch (state.orderTypeEntity) {
      case OrderTypeEnum.buyer:
        state.shipmentsIds = ids;
        break;

      case OrderTypeEnum.sclad:
        state.stockIds = ids;
        break;
    }
  };
  // Смена типа в фильтре заказов
  const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
    state.orderTypeEntity = type;
  };

  const unmountSelectColumns = (
    columns: Set<keyof IMetalloworkingTableOperationItem>
  ): void => {
    state.selectedColumns = columns;
  };

  const unmountPrint = (): void => {
    let items: Partial<IMetalloworkingTableOperationItem>[] = state.items;

    if (state.selectedColumns.has('number'))
      items = items.map((item, idx) => ({
        ...item,
        number: idx + 1
      }));

    const availableColumn = state.optionsSelectedColumns.filter(column =>
      state.selectedColumns.has(column.field)
    );

    const properties = availableColumn.map(column => ({
      field: column.field,
      displayName: column.label
    }));

    printJS({
      printable: items,
      properties,
      type: 'json'
    });
  };

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  onMounted(() => {
    clearPagination();
  });

  onUnmounted(() => {
    clearPagination();
  });

  return {
    state,
    resetFilters,
    clearPagination,
    callPagination,
    fetchOperations,
    paginationFetch,
    unmountChangePrantData,
    unmountChangeTypeOrderFilter,
    unmountSelectOrderFilter,
    unmountSelectColumns,
    unmountPrint,
    unmountSearch
  };
};

export default useMetalloworkingTableOperation;
