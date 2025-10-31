import { IOptionWithHint } from '@/components/interface';
import {
  IMetalloworkingScladExtensionTableItem,
  IMetalloworkingScladTableItem
} from '@/components/Sclad/MetalloworkingSclad/interface';
import { useMetalworkingStore } from '@/stores/metaloworking';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import useExportTable from '@/UI/ExportTable/extensions/use-export-table';
import { showMessage } from '@/utils';
import { IExtensionDecorators } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import print from 'print-js';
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
import { reactive, watch } from 'vue';
import { IExportTableItems } from '@/UI/ExportTable/interface/interface';
import printJS from 'print-js';
import { $tt } from '@/utils/translate';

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
  } = useExportTable();

  const { getMetaloworkings, getMetaloworkingsCount } =
    storeToRefs(metalWorkingStore);

  const state = reactive<{
    isScrolling: boolean;
    optionsSelectColumn: IExportTableItems<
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
    selectColumns: Set<keyof IMetalloworkingScladTableItem>;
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
    selectColumns: new Set(),
    optionsSelectColumn: [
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
        label: 'dateByUrgency',
        field: 'dateByUrgency'
      },

      {
        label: 'dateShipment',
        field: 'dateShipment'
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
      },

      {
        label: 'operations',
        field: 'operations'
      },

      {
        label: 'readness',
        field: 'readness'
      }
    ],
    isCanWatch: true,
    usersOptions: [],
    usersId: [],
    parentData: null
  });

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
      let shipmentsIds = undefined;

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
        shipmentIds: shipmentsIds,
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
      discontinued: item?.detal?.discontinued || false,
      attention: item?.detal?.attention || false,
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
      readness: Number(item?.precentCreated)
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

  const unmountCloseSelectTablePrint = (): void => {
    state.selectColumns.clear();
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
      if (!value) {
        state.parentData = null;
      } else {
        state.parentData = {
          parentId: value.id,
          parentType: ParentTypeEnum[value.type]
        };
      }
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
      documentTitle: 'Онлайн табло',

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
          color: black !important;
          text-decoration:none !important;
        }

        .no-print{
          display: none !important;
        }

      }
    `
    });
    // let items: Partial<IMetalloworkingScladTableItem>[] = state.items;

    // if (state.selectColumns.has('number'))
    //   items = items.map((item, idx) => ({
    //     ...item,
    //     number: idx + 1
    //   }));

    // const availableColumn = state.optionsSelectColumn.filter(column => {
    //   return state.selectColumns.has(column.field);
    // });
    // printJS({
    //   printable: items,
    //   properties: availableColumn.map(column => ({
    //     field: column.field,
    //     displayName: $tt(`metalloworkingTable.${column.label}`)
    //   })),
    //   type: 'json',
    //   documentTitle: 'Заказ склада на металлобработку',
    //   onPrintDialogClose: () => unmountCloseSelectTablePrint()
    // });
  };

  return {
    state,
    isOpenSelectTablePrint,
    unmountSelectColumn,
    unmountCloseSelectTablePrint,
    unmountSearch,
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
