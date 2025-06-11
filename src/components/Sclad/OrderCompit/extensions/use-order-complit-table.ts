import { IPrintableOrderComplit } from '@/components/Sclad/OrderCompit/interface';
import useCalendar from '@/extensions/use-calendar';
import useTransate from '@/extensions/use-translate';
import { useShipmentStore } from '@/stores/shipments';
import { getUTCDate } from '@/utils/date/get-utc-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { handleScroll } from '@/utils/pagination';
import {
  DateRangeType,
  dateToFormat,
  ModelShComplit
} from '@sep-erp-server/zod-shared';
import { storeToRefs } from 'pinia';
import printJS from 'print-js';
import { reactive, watch } from 'vue';

const useOrderComplitTable = (options?: IExtenstionOptions) => {
  const shipmentsStore = useShipmentStore();

  const { $tt } = useTransate();

  const { range, handleChange: handleRange } = useCalendar({
    defaultRange: {
      start: new Date(2020, 0, 1),
      end: new Date()
    }
  });

  const { getShComplits, getShComplitsCount } = storeToRefs(shipmentsStore);

  const state = reactive<{
    isScrolling: boolean;
    page: number;
    searchString: string;
  }>({
    isScrolling: false,
    page: 0,
    searchString: ''
  });

  watch(
    () => state.searchString,
    async newSearchString => {
      state.searchString = newSearchString;
      state.page = 0;
      clearPagination();
      await fetchShComplitPagination();
    }
  );

  watch(
    range,
    async () => {
      state.page = 0;
      clearPagination();
      await fetchShComplitPagination();
    },
    {
      deep: true
    }
  );

  const fetchShComplitPagination = async (): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const date: DateRangeType = {
        start: range.value.start
          ? getUTCDate(range.value.start)
          : getUTCDate(new Date(2000, 0, 1)),
        end: range.value.end
          ? getUTCDate(range.value.end)
          : getUTCDate(new Date(2100, 0, 1))
      };

      const res = await shipmentsStore.fetchShComplitPagination({
        page: state.page,
        searchString: state.searchString,
        dateRange: date
      });

      return res;
    };

    if (options.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const paginationFetch = async (): Promise<void> => {
    if (getShComplits.value.length) {
      state.page += 1;
      await fetchShComplitPagination();
    }
  };

  const clearPagination = (): void => {
    const func = (): void => {
      shipmentsStore.clearShipmentsComplit();
    };

    if (options.decorators?.clearPagination) {
      options.decorators.clearPagination(func)();
      return;
    }

    func();
  };

  const callPagination = (event: Event): void => {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: getShComplitsCount.value,
      allFilesLength: getShComplits.value.length,
      state: state,
      scrollElement: '.scroll-wrapper__slot'
    });
  };

  const printOrder = (orders?: ModelShComplit[]): void => {
    if (!orders || orders instanceof Event) orders = getShComplits.value;

    const printableOrders = getPrintableArr(orders);

    printJS({
      printable: printableOrders,
      type: 'json',
      properties: [
        {
          field: 'idx',
          displayName: '№'
        },
        {
          field: 'actualShipmentDate',
          displayName: $tt('orderComplit.table.headers.dateShipment')
        },
        {
          field: 'number_complit',
          displayName: $tt('orderComplit.table.headers.numberShipment')
        },
        {
          field: 'buyerName',
          displayName: $tt('orderComplit.table.headers.buyer')
        },
        {
          field: 'number_order',
          displayName: $tt('orderComplit.table.headers.numberOrder')
        },
        {
          field: 'productArticle',
          displayName: $tt('orderComplit.table.headers.article')
        },
        {
          field: 'productName',
          displayName: $tt('orderComplit.table.headers.name')
        }
      ],
      style: `
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 6px;
        }
        td:empty {
          border: none !important;
        }
        td:empty:first-child {
          border-left: 1px solid #e0e0e0 !important
        }
        tr:last-child td:empty {
          border-bottom: 1px solid #e0e0e0 !important
        }
      `
    });
  };

  const getPrintableArr = (
    orders: ModelShComplit[]
  ): IPrintableOrderComplit[] => {
    const result: IPrintableOrderComplit[][] = orders.map((order, idx) => {
      const row: IPrintableOrderComplit = {
        actualShipmentDate: getActulaShipmentDate(order.date_shipments_fakt),
        idx: idx + 1,
        number_complit: order.number_complit,
        number_order: order?.shipments[0]?.number_order || '',
        buyerName:
          order?.shipments[0]?.buyer?.name ||
          order?.shipments[0]?.company?.name ||
          'На склад',
        productArticle: order?.shipments[0]?.product?.articl || '',
        productName: order?.shipments[0]?.product?.name || ''
      };

      const orderRows: IPrintableOrderComplit[] = [row];

      if (order.shipments) {
        const shiftShipments = order.shipments.slice(1);

        shiftShipments.forEach(shipment => {
          const row: IPrintableOrderComplit = {
            idx: '',
            actualShipmentDate: '',
            number_complit: '',
            number_order: shipment.number_order || '',
            buyerName: shipment.buyer?.name || '',
            productArticle: shipment.product?.articl || '',
            productName: shipment.product?.name || ''
          };

          orderRows.push(row);
        });
      }

      return orderRows;
    });

    return result.flat();
  };

  const getActulaShipmentDate = (date: Date): string =>
    date ? dateToFormat(date) : '-';

  return {
    state,
    fetchShComplitPagination,
    paginationFetch,
    clearPagination,
    callPagination,
    range,
    handleRange,
    getActulaShipmentDate,
    printOrder
  };
};

export default useOrderComplitTable;
