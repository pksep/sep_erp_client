import { IOptionWithHint } from '@/components/interface';
import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableItem
} from '@/components/Sclad/MetalloworkingSclad/interface';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import useSelectTablePrint from '@/UI/Table/extensions/use-select-table-print';
import { ISelectColumnTable } from '@/UI/Table/interface';
import { showMessage } from '@/utils';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import numword from '@/utils/word/numword';
import {
  dateToFormat,
  ModelMetaloworking,
  ModelTechProcess,
  moreMinusNum,
  OrderTypeEnum,
  ParentType,
  ParentTypeEnum,
  precentWorksAsOperation,
  returnDificit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { reactive, ref, watch } from 'vue';

const useMetalloworkinScladTable = (options?: {
  decorators: IExtensionDecorators & {
    archive?: <T extends () => any>(calle: T) => () => Promise<void>;
  };
}) => {
  const metalWorkingStore = useMetalworkingStore();
  const shipmentStore = useShipmentStore();
  const stockOrderStore = useStockOrderStore();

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
    shipmentsIds: number[] | null;
    childrenByProductionTaskIds: number[];
    stockIds: number[];
    searchString: string;
    typeEntity: OrderTypeEnum | null;
    isCanWatch: boolean;
    usersOptions: IOptionWithHint[];
    usersId: string[];
    parentData: {
      parentId: number;
      parentType: ParentType;
    } | null;
  }>({
    isScrolling: false,
    items: [],
    page: 0,
    childrenByProductionTaskIds: [],
    shipmentsIds: [],
    stockIds: [],
    searchString: '',
    typeEntity: OrderTypeEnum.buyer,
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
    ],
    isCanWatch: true,
    usersOptions: [],
    usersId: [],
    parentData: null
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
    [
      () => state.searchString,
      () => state.stockIds,
      () => state.shipmentsIds,
      () => state.usersId,
      () => state.parentData
    ],
    async () => {
      if (!state.isCanWatch) return;
      clearPagination();
      await fetchOrderPagination();
    }
  );

  watch(
    () => state.typeEntity,
    async () => {
      clearPagination();
      state.isCanWatch = false;
      state.shipmentsIds = [];
      state.stockIds = [];
      await fetchOrderPagination();
      state.isCanWatch = true;
    }
  );

  const fetchOrderPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      let detalsIds = [];
      let shipmentsIds = null;

      if (state.typeEntity === OrderTypeEnum.buyer) {
        detalsIds = shipmentStore.getShipments
          .filter(
            shipment =>
              state.shipmentsIds.includes(shipment.id) && shipment.detals
          )
          .flatMap(shipment => shipment.detals.map(detal => detal.id));

        shipmentsIds = state.shipmentsIds;

        if (state.shipmentsIds.length && !detalsIds.length) {
          clearPagination();
          return null;
        }
      } else if (state.typeEntity === OrderTypeEnum.sclad) {
        detalsIds = stockOrderStore.getStockOrders
          .filter(
            stock =>
              state.stockIds.includes(stock.id) &&
              stock.items.some(item => item.detal_id)
          )
          .flatMap(stock => stock.items.map(item => item.detal_id));

        detalsIds = detalsIds.flat();

        if (state.stockIds.length && !detalsIds.length) {
          clearPagination();
          return null;
        }
      }

      const userId = state.usersId[0] ? Number(state.usersId[0]) : null;

      const res = await metalWorkingStore.fetchMetaloworkingPagination({
        page: state.page,
        isBan: false,
        shipmentId: shipmentsIds,
        childrenByProductionTaskIds: state.childrenByProductionTaskIds,
        detalIds: detalsIds,
        searchString: state.searchString,
        parentData: state.parentData || undefined,

        responsibleUserId: userId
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

  const unmountChangePrantData = (
    value: IParentItems | IParentItems[]
  ): void => {
    if (Array.isArray(value)) {
      if (value.length === 0) {
        state.parentData = null;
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

  const unmountArchive = async (metalloworkingIds: number[]): Promise<void> => {
    const func = async (): Promise<void> => {
      const promises = [];

      for (const id of metalloworkingIds) {
        const func = async (): Promise<number> => {
          const res = await metalWorkingStore.fetchMetalloworkingDelete(id);

          return res.id;
        };

        promises.push(func());
      }

      const res = await Promise.allSettled(promises);

      for (const response of res) {
        if (response.status === 'fulfilled') {
          state.items = state.items.filter(item => item.id !== response.value);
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
      await options.decorators.archive(func)();
    }

    await func();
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
    unmountChangePrantData,
    handlePrint,
    callPagination,
    clearPagination,
    fetchOrderPagination,
    paginationFetch,
    unmountArchive
  };
};

export default useMetalloworkinScladTable;
