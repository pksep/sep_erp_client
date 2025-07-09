import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableItem
} from '@/components/Sclad/MetalloworkingSclad/interface';
import { useMetalworkingStore } from '@/stores/metaloworking';
import useSelectTablePrint from '@/UI/Table/extensions/use-select-table-print';
import { ISelectColumnTable } from '@/UI/Table/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
  ModelMetaloworking,
  ModelTechProcess,
  moreMinusNum,
  ParentType,
  precentWorksAsOperation,
  returnDificit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { reactive, ref, watch } from 'vue';

const useMetalloworkinScladTable = (options?: IExtenstionOptions) => {
  const metalWorkingStore = useMetalworkingStore();

  const {
    isOpen: isOpenSelectTablePrint,
    handleClose: handleCloseSelectTablePrint,
    handleOpen: handleOpenSelectTablePrint
  } = useSelectTablePrint();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);

  const state = reactive<{
    isScrolling: boolean;
    optionsSelectColumn: ISelectColumnTable<
      keyof IMetalloworkingScladTableItem
    >[];
    items: IMetalloworkingScladExtensionTableItem[];
    page: number;
    shipmentId: number | null;
    parentData: {
      parentId: number | null;
      parentType: ParentType;
    };
    childrenByProductionTaskIds: number[];
    detalIds: number[];
    searchString: string;
    responsibleUserId: number | null;
  }>({
    isScrolling: false,
    items: [],
    page: 0,
    childrenByProductionTaskIds: [],
    parentData: {
      parentId: null,
      parentType: null
    },
    shipmentId: null,
    detalIds: [],
    responsibleUserId: null,
    searchString: '',
    optionsSelectColumn: [
      {
        label: '№',
        value: 'number'
      },

      {
        label: 'Изображение',
        value: 'image'
      },

      {
        label: 'Обозначение',
        value: 'designation'
      },

      {
        label: 'Наименование',
        value: 'name'
      },

      {
        label: 'Заказано по ПЗ',
        value: 'orderedByProduction'
      },

      {
        label: 'Заказано',
        value: 'ordered'
      },

      {
        label: 'Дата по срочности',
        value: 'dateByUrgency'
      },

      {
        label: 'Дата плановой отгрузки',
        value: 'dateShipment'
      },

      {
        label: 'Потребность по заказам склада',
        value: 'demand'
      },

      {
        label: 'Дефицит с учтом минимального остатка',
        value: 'minRemainingDeficit'
      },

      {
        label: 'Кол-во на складе',
        value: 'countOnWarehouse'
      },

      {
        label: 'Операции',
        value: 'operations'
      },

      {
        label: 'Готовность в %',
        value: 'readness'
      }
    ]
  });

  /**
   * Используем ref из-за конфликта reactive с generic (автоматическая обертка value в unwrapRef)
   */
  const selectColumns = ref<
    ISelectColumnTable<keyof IMetalloworkingScladTableItem>[]
  >([]);

  const unmountUpdateByDetalId = async (detalId: number): Promise<void> => {
    const item = state.items.find(item => item.entityId === detalId);

    const newMetalloworking =
      await metalWorkingStore.fetchMetalloworkingByDetalIdLight(detalId);

    const newItemWithAdditionalData = {
      ...newMetalloworking,
      precentCreated: String(precentWorksAsOperation(newMetalloworking)),
      tech_process: newMetalloworking.detal.techProcesses
    };

    const formtedItem = getMetalloworkingScladExtensionTableItem(
      newItemWithAdditionalData
    );

    Object.assign(item, formtedItem);
  };

  watch(
    () => state.searchString,
    async () => {
      clearPagination();
      await fetchOrderPagination();
    }
  );

  const fetchOrderPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const res = await metalWorkingStore.fetchMetaloworkingPagination({
        page: state.page,
        isBan: false,
        shipmentId: state.shipmentId,
        parentData: state.parentData,
        childrenByProductionTaskIds: state.childrenByProductionTaskIds,
        detalIds: state.detalIds,
        searchString: state.searchString,
        responsibleUserId: state.responsibleUserId
      });

      state.items = getMetalloworkingScladExtensionTableItems(
        getMetaloworkings.value
      );

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (getMetaloworkings.value.length) {
      state.page += 1;
      await fetchOrderPagination();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      state.page = 0;
      metalWorkingStore.clearMetallworking();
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
      itemsCount: getMetaloworkingsCount.value,
      itemsLength: getMetaloworkings.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const getMetalloworkingScladExtensionTableItems = (
    items: (ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated: string;
    })[]
  ): IMetalloworkingScladExtensionTableItem[] =>
    items.map(item => getMetalloworkingScladExtensionTableItem(item));

  const getMetalloworkingScladExtensionTableItem = (
    item: ModelMetaloworking & {
      tech_process?: ModelTechProcess;
      precentCreated: string;
    }
  ): IMetalloworkingScladExtensionTableItem => {
    const productionOperationTas =
      item.production_task?.[0]?.production_operation_pos?.find(
        operation => operation.id === item.id
      );

    const orderedByProduction = productionOperationTas?.quantity || 0;
    return {
      countOnWarehouse: item?.detal?.quantity || 0,
      dateByUrgency: item?.shipment?.date_by_urgency
        ? dateToFormat(item?.shipment.date_by_urgency)
        : '-',
      dateShipment: item?.shipment?.date_shipments
        ? dateToFormat(item?.shipment.date_shipments)
        : '-',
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
      readness: Number(item?.precentCreated)
    };
  };

  function unmountSelectColumn(
    items: ISelectColumnTable<keyof IMetalloworkingScladTableItem>[]
  ): void {
    selectColumns.value = items;
  }

  const unmountSearch = (value: string): void => {
    state.searchString = value;
  };

  const unmountCloseSelectTablePrint = (): void => {
    selectColumns.value = [];
    handleCloseSelectTablePrint();
  };

  const handlePrint = (): void => {
    let items: Partial<IMetalloworkingScladTableItem>[] = state.items;

    if (selectColumns.value.some(column => column.value === 'number'))
      items = items.map((item, idx) => ({
        ...item,
        number: idx + 1
      }));
    printJS({
      printable: items,
      properties: selectColumns.value.map(column => ({
        field: column.value,
        displayName: column.label
      })),
      type: 'json',
      documentTitle: 'Заказ склада на металлобработку',
      onPrintDialogClose: () => unmountCloseSelectTablePrint()
    });
  };

  return {
    state,
    selectColumns,
    isOpenSelectTablePrint,
    unmountSelectColumn,
    unmountCloseSelectTablePrint,
    unmountSearch,
    unmountUpdateByDetalId,
    handleOpenSelectTablePrint,
    handlePrint,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    paginationFetch
  };
};

export default useMetalloworkinScladTable;
