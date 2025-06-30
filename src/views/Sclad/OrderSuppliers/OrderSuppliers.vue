<template>
  <BasePage class="order-suppliers">
    <template #title>{{ $t('sclad.suppliers') }}</template>

    <template #default>
      <div class="order-suppliers__main">
        <YCalendar
          is-range
          :range
          class="order-suppliers__calendar"
          @change="handleRange"
        />

        <div class="order-suppliers__content">
          <YSwitch
            class="order-suppliers__switch"
            :items="switchType"
            @change="unmountSwitch"
          />

          <div class="order-suppliers__table-wrapper">
            <OrderSuppliersTable
              class="order-suppliers__table"
              is-show-vertical-scroll
              :items="stateOrderSuppliersTable.items"
              @unmount-scroll="callPaginationOrderSuppliers"
            />
          </div>
        </div>

        <YButton
          class="order-suppliers__button"
          size="small"
          @click="handleOpenModalCreate"
        >
          <template #left-icon>
            <YIcon
              class="order-suppliers__icon"
              name="plus16"
              width="16"
              height="16"
            />
          </template>

          <template #default> Создать заказ </template>
        </YButton>
      </div>

      <!-- TODO При завершение разработки переименовать в ModalAddOrder или удалить старое модальное окно -->
      <ModalCreateOrderSuppliers
        :open="stateNew.isShowModalCreate"
        @unmount-close="unmountCloseModal"
        @unmount-create-stock-order="unmountCreateStockOrder"
        @unmount-create-delivery="unmountCreateDelivery"
      />

      <div data-testid="OrderSuppliers-Title-OrderedBySupplier">
        <div>
          <div class="block header_block">
            <DatePicterRange
              data-testid="OrderSuppliers-DatePicterRange-DateRange"
              @unmount_handler="changeDatePicterRange"
              :fromTodayTime="true"
            />
          </div>
        </div>

        <MiniNavigation
          @unmount="filterType"
          :key="state.update_mini_nav"
          :arrData="[
            'От Поставщика',
            'Только Сборки',
            'Только Металлообработка',
            !state.arhives ? 'Архив' : 'Не Архив'
          ]"
          :data-testid="`OrderSuppliers-MiniNavigation-Navigation${state.update_mini_nav}`"
        />

        <div style="width: fit-content">
          <div
            data-testid="OrderSuppliers-ScrollTable-TableContainer"
            class="scroll-table"
            @scroll="callPagination"
            style="width: 99%; height: 550px"
          >
            <table data-testid="OrderSuppliers-Table-OrderTable">
              <thead data-testid="OrderSuppliers-OrderSuppliersTable-Thead">
                <tr
                  class="fixed_table"
                  data-testid="OrderSuppliers-OrderSuppliersTable-HeaderRow"
                >
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-OrderNumberColumn"
                  >
                    № Заказа
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-CreationDateColumn"
                  >
                    Дата создания
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-SupplierNameColumn"
                  >
                    Наименование поставщика
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-InvoiceNumberDateColumn"
                  >
                    № счета и Дата
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-TotalAmountColumn"
                  >
                    Сумма, руб.
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-ArrivalDateColumn"
                  >
                    Дата прихода
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-StatusColumn"
                  >
                    Статус
                  </th>
                  <th
                    data-testid="OrderSuppliers-OrderSuppliersTable-DetailColumn"
                  >
                    Подробнее
                  </th>
                </tr>
                <tr data-testid="OrderSuppliers-OrderSuppliersTable-SearchRow">
                  <td
                    colspan="4"
                    data-testid="OrderSuppliers-OrderSuppliersTable-SearchCell"
                  >
                    <Search
                      data-testid="OrderSuppliers-OrderSuppliersTable-SearchInput"
                      :placeholder="'Поиск по Наименованию или Артиклу'"
                      @unmount="keySearch"
                    />
                  </td>
                </tr>
              </thead>
              <tbody
                v-for="item of state.items"
                :key="item.id"
                :data-testid="`OrderSuppliers-Tbody-OrderRows${item.id}`"
              >
                <tr
                  data-testid="OrderSuppliers-Tr-DeliveryOrder"
                  class="td-row"
                  v-if="
                    state.showDev &&
                    item.modelType === ActionEntityTypes.deliveries
                  "
                  @click="
                    e =>
                      selectOrder(item, (e.target as HTMLElement).parentElement)
                  "
                >
                  <td
                    class="center"
                    data-testid="OrderSuppliers-OrderSuppliersTable-NameCell"
                  >
                    {{ item.name }}
                  </td>
                  <td
                    class="center"
                    data-testid="OrderSuppliers-OrderSuppliersTable-CreationDateCell"
                  >
                    {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
                  </td>
                  <td
                    data-testid="OrderSuppliers-OrderSuppliersTable-SupplierNameCell"
                  >
                    {{ item.provider ? item.provider.name : 'Нет поставщика' }}
                  </td>
                  <td
                    class="center"
                    data-testid="OrderSuppliers-OrderSuppliersTable-InvoiceNumberDateCell"
                  >
                    {{ item.number_check }}
                  </td>
                  <td
                    class="center"
                    data-testid="OrderSuppliers-OrderSuppliersTable-CountCell"
                  >
                    {{ item.count }}
                  </td>
                  <td
                    class="center"
                    data-testid="OrderSuppliers-OrderSuppliersTable-ArrivalDateCell"
                  >
                    {{
                      new Date(item.date_shipments).toLocaleDateString('ru-RU')
                    }}
                  </td>
                  <td
                    data-testid="OrderSuppliers-OrderSuppliersTable-StatusCell"
                  >
                    {{ item.status }}
                  </td>
                  <td
                    class="center tooltip"
                    data-testid="OrderSuppliers-OrderSuppliersTable-DetailsCell"
                    @mousemove="
                      event => {
                        getDetals(event, item);
                      }
                    "
                  >
                    <div
                      class="tooltiptext"
                      :style="{
                        left: `${state.left}px`,
                        top: `${state.top}px`
                      }"
                      data-testid="OrderSuppliers-OrderSuppliersTable-Tooltip"
                    >
                      <table
                        data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTable"
                      >
                        <thead
                          data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeader"
                        >
                          <tr
                            data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableRow"
                          >
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderDesignation"
                            >
                              Обозначение
                            </th>
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderName"
                            >
                              Наименование
                            </th>
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderUnit"
                            >
                              ЕИ
                            </th>
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderQuantity"
                            >
                              Кол-во
                            </th>
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderSum"
                            >
                              Сумма, руб (за шт.)
                            </th>
                            <th
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableHeaderNote"
                            >
                              Примечание
                            </th>
                          </tr>
                        </thead>
                        <tbody
                          data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableBody"
                        >
                          <tr
                            v-for="pos of state.detals_order"
                            :key="pos?.id"
                            class="td-row"
                            :data-testid="`OrderSuppliers-OrderSuppliersTable-TooltipTableRow${pos.id}`"
                          >
                            <td
                              class="center"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCell-Designation"
                            >
                              ${pos.designation}
                            </td>
                            <td
                              class="center"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCell-Name"
                            >
                              ${pos.name}
                            </td>
                            <td
                              class="center"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCell-Unit"
                            >
                              <span v-if="pos.units_type == 1">шт</span>
                              <span v-if="pos.units_type == 2">л</span>
                              <span v-if="pos.units_type == 3">кг</span>
                              <span v-if="pos.units_type == 4">м</span>
                              <span v-if="pos.units_type == 5">м.куб</span>
                            </td>
                            <td
                              class="center"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCell-Quantity"
                            >
                              ${pos.kol}
                            </td>
                            <td
                              class="center"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCell-Sum"
                            >
                              ${pos.sum}
                            </td>
                            <td>${pos.description}</td>
                          </tr>
                          <tr
                            colspan="6"
                            data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableRowTotal"
                          >
                            <td
                              colspan="6"
                              data-testid="OrderSuppliers-OrderSuppliersTable-TooltipTableCellTotal"
                            >
                              Общая сумма:
                              {{
                                state.detals_order[0]?.kol
                                  ? Number(state.detals_order[0].kol) *
                                    Number(state.detals_order[0].sum)
                                  : 0
                              }}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      data-testid="OrderSuppliers-OrderSuppliersTable-Images"
                      atl="Показать"
                    />
                  </td>
                </tr>
                <tr
                  v-if="item.modelType === ActionEntityTypes.stock_order"
                  data-testid="OrderSuppliers-Tr-StockOrder"
                  :class="{ 'td-row': true, archived: item.ban }"
                  @click="openWorkers(item)"
                >
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-OrderNumberCell"
                  >
                    {{ item.type == 'ass' ? 'C' : 'M' }}{{ item.number_order }}
                  </td>
                  <!-- Номер заказа -->
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-OrderDateCell"
                  >
                    {{ dateToFormat(item.date_order) }}
                  </td>
                  <!-- Дата заказа -->
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-SupplierTypeCell"
                  >
                    {{ item.type == 'ass' ? 'Сборка' : 'Металлообработка' }}
                  </td>
                  <!-- Поставщик -->
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-InvoiceNumberDateCell"
                  >
                    {{ dateToFormat(item.date_order) }}
                  </td>
                  <!-- Номер счета и дата -->
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-SummaryCell"
                  >
                    -
                  </td>
                  <!-- Сумма -->
                  <td
                    class="center"
                    data-testid="OrderSuppliers-WorkTable-ArrivalDateCell"
                  >
                    -
                  </td>
                  <!-- Дата прихода -->
                  <td data-testid="OrderSuppliers-WorkTable-StatusCell">
                    В работе
                  </td>
                  <!-- Статус -->
                  <td
                    class="center tooltip"
                    data-testid="OrderSuppliers-WorkTable-DetailsCell"
                    @mousemove="
                      event => {
                        getWork(event);
                      }
                    "
                  >
                    <!-- Подробнее -->
                    <div
                      class="tooltiptext"
                      :style="{
                        left: `${state.left}px`,
                        top: `${state.top}px`
                      }"
                      data-testid="OrderSuppliers-WorkTable-Tooltip"
                    >
                      <table
                        data-testid="OrderSuppliers-WorkTable-TooltipTable"
                      >
                        <thead
                          data-testid="OrderSuppliers-WorkTable-TooltipTableHeader"
                        >
                          <tr
                            data-testid="OrderSuppliers-WorkTable-TooltipTableRow"
                          >
                            <th
                              data-testid="OrderSuppliers-WorkTable-TooltipTableHeaderDesignation"
                            >
                              Обозначение
                            </th>
                            <th
                              data-testid="OrderSuppliers-WorkTable-TooltipTableHeaderName"
                            >
                              Наименование
                            </th>
                            <th
                              data-testid="OrderSuppliers-WorkTable-TooltipTableHeaderQuantity"
                            >
                              Кол-во
                            </th>
                            <th
                              data-testid="OrderSuppliers-WorkTable-TooltipTableHeaderNote"
                            >
                              Примечание
                            </th>
                          </tr>
                        </thead>
                        <tbody
                          v-for="stockOrderItem of item.items"
                          :key="stockOrderItem"
                          :data-testid="`OrderSuppliers-WorkTable-TooltipTableRow-${stockOrderItem.id}`"
                        >
                          <tr
                            :data-testid="`OrderSuppliers-WorkTable-TooltipTableCell${stockOrderItem.id}`"
                          >
                            <td
                              :data-testid="`OrderSuppliers-WorkTable-Designation${stockOrderItem.id}`"
                            >
                              {{
                                stockOrderItem.detal?.designation ||
                                stockOrderItem.cbed?.designation ||
                                stockOrderItem.product?.articl
                              }}
                            </td>
                            <td
                              :data-testid="`OrderSuppliers-WorkTable-Name${stockOrderItem.id}`"
                            >
                              {{
                                stockOrderItem.detal?.name ||
                                stockOrderItem.cbed?.name ||
                                stockOrderItem.product?.name
                              }}
                            </td>
                            <td
                              :data-testid="`OrderSuppliers-WorkTable-CountShipments${stockOrderItem.id}`"
                            >
                              {{ stockOrderItem.count_shipments }}
                            </td>
                            <td
                              :data-testid="`OrderSuppliers-WorkTable-Description${stockOrderItem.id}`"
                            >
                              {{ stockOrderItem.description }}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <img
                      src="@/assets/img/link.jpg"
                      class="link_img"
                      data-testid="OrderSuppliers-LinkImage"
                      atl="Показать"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div
            class="btn-control"
            v-if="state.hasAcess"
            data-testid="OrderSuppliers-Div-CreateOrderBtnControl"
          >
            <button
              data-testid="OrderSuppliers-Div-CreateOrderButton"
              class="btn-small btn-add"
              @click="addOrder"
            >
              Создать заказ
            </button>
          </div>
        </div>
        <ModalAddOrder
          v-if="state.showAddOrder"
          :key="state.AddOrderKey"
          @unmount="unmountOrder"
          :data-testid="`OrderSuppliers-ModalAddOrder-AddOrderModal${state.AddOrderKey}`"
        />
        <ModalWorker
          :stock-order-id="state.selectWorkerId"
          :acess="state.hasAcess"
          :open="state.showWorker"
          :data-testid="`OrderSuppliers-ModalWorker-WorkerModal${state.selectWorkerId}`"
          @unmount-close="unmountCloseWorkerModal"
        />
        <Loader
          v-if="state.loader"
          data-testid="OrderSuppliers-Loader-LoadingIndicator"
        />
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder';
import ModalWorker from '@/components/Sclad/ModalWorker.vue';
import {
  ActionEntityTypes,
  eSelectSpan,
  ModelDeliveries,
  ModelStockOrder
} from '@sep-erp-server/zod-shared';
import DatePicterRange from '@/UI/DatePicterRange';
import { useAuthStore } from '@/stores/auth';
import { reactive, computed, watch, onMounted } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
  dateToTimestampFormat
} from '@sep-erp-server/zod-shared';
import { useDeliveriesStore } from '@/stores/deliveries';
import BasePage from '@/components/BasePage/BasePage.vue';
import useOrderSuppliersTable from '@/components/Sclad/OrderSuppliers/extensions/use-order-suppliers-table';
import ModalCreateOrderSuppliers from '@/components/Sclad/OrderSuppliers/ModalCreateOrderSuppliers.vue';
import OrderSuppliersTable from '@/components/Sclad/OrderSuppliers/OrderSuppliersTable.vue';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const deliveriesStore = useDeliveriesStore();

const {
  state: stateOrderSuppliersTable,
  range,
  handleRange,
  switchType,
  unmountSwitch,
  fetchOrderSuppliers,
  callPagination: callPaginationOrderSuppliers,
  addOrderSupplyByStockOrder,
  addOrderSupplyByDelivery
} = useOrderSuppliersTable();

const stateNew = reactive<{
  isShowModalCreate: boolean;
}>({
  isShowModalCreate: false
});

const state = reactive({
  currentPage: 0,
  searchString: '',
  dateRange: {
    start: dateToTimestampFormat(
      `${new Date(new Date().setHours(6, 0, 0, 0))}`
    ),
    end: dateToTimestampFormat(
      `${new Date(new Date().setHours(23, 59, 59, 999))}`
    )
  },
  select_nav: 1,
  isScrolling: false,
  items: [],
  showAddOrder: false,
  AddOrderKey: random(1, 999),

  top: 0,
  left: 0,

  detals_order: [],
  span: null,
  order: null,
  orderParametr: null,

  loader: false,

  showDev: true,
  showWork: true,

  selectWorkerId: null,
  showWorker: false,
  arhives: false,

  update_mini_nav: 0,
  getAllDeliveriesCount: computed(() => deliveriesStore.getAllDeliveriesCount),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount),
  getAllDeliveries: computed(() => deliveriesStore.getAllDeliveries),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'orderingSuppliers',
      true
    )
  )
});

const unmountCloseModal = (): void => {
  stateNew.isShowModalCreate = false;
};

const unmountCreateStockOrder = async (
  stockOrder: ModelStockOrder
): Promise<void> => {
  addOrderSupplyByStockOrder(stockOrder);
};

const unmountCreateDelivery = async (
  deliver: ModelDeliveries
): Promise<void> => {
  addOrderSupplyByDelivery(deliver);
};

const handleOpenModalCreate = (): void => {
  stateNew.isShowModalCreate = true;
};

////////////////////////////
watch(
  () => state.dateRange,
  async (newVal, oldVal) => {
    if (
      String(newVal.end) !== String(oldVal?.end) ||
      String(newVal.start) !== String(oldVal?.start)
    ) {
      state.loader = true;
      clearPaginationData();
      state.arhives = false;
      deliveriesStore.clearDelivery();
      stockOrderStore.clearStockOrders();
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => [state.getAllDeliveries, state.getStockOrders],
  async () => {
    state.items = calculateItems();
  }
);

const unmountOrder = async (): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  stockOrderStore.clearStockOrders();
  await updateData();
  state.orderParametr = null;
  state.loader = false;
};

const addOrder = () => {
  state.showAddOrder = true;
  state.AddOrderKey = random(1, 999);

  state.orderParametr = null;
};

const calculateItems = (): any[] => {
  return [
    ...stockOrderStore.getStockOrders.map(stockOrder => {
      return { ...stockOrder, modelType: ActionEntityTypes.stock_order };
    }),
    ...deliveriesStore.getAllDeliveries.map(delivery => {
      return { ...delivery, modelType: ActionEntityTypes.deliveries };
    })
  ].sort((a, b) => {
    const aDate = a?.date_order || a?.date_shipments;
    const bDate = b?.date_order || b?.date_shipments;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
};

const getWork = event => {
  state.top = event.currentTarget.getBoundingClientRect().top + 40;
  state.left = event.currentTarget.getBoundingClientRect().left;
};

const getDetals = (event, order: any): void => {
  if (order.delivery_position_list) {
    state.detals_order = order.delivery_position_list;

    state.top = event.currentTarget.getBoundingClientRect().top + 40;
    state.left = event.currentTarget.getBoundingClientRect().left;
  }
};

const selectOrder = (order, span: HTMLElement): void => {
  state.order = order;
  state.span = eSelectSpan(state.span, span);
};

const changeDatePicterRange = (val: any): void => {
  state.dateRange = {
    start: dateToTimestampFormat(val.start, false),
    end: dateToTimestampFormat(val.end)
  };
};

const clearPaginationData = (): void => {
  state.currentPage = 0;
  state.searchString = '';
};

const filterType = async (number: number): Promise<void> => {
  if (number === state.select_nav && number !== 5) return;
  state.showWork = false;
  state.showDev = false;
  state.loader = true;
  if (number !== 5) {
    state.arhives = false;
  }
  clearPaginationData();

  deliveriesStore.clearDelivery();
  stockOrderStore.clearStockOrders();

  if (number === 1) {
    state.showWork = true;
    state.showDev = true;
  } else if (number === 2) {
    state.showDev = true;
  } else if (number < 5) {
    state.showWork = true;
  } else if (number === 5) {
    state.arhives = !state.arhives;
  }
  state.select_nav = number;
  await updateData();
  state.loader = false;
};

const updateData = async (): Promise<void> => {
  state.loader = true;
  if (state.select_nav <= 2 || state.select_nav === 5) {
    await deliveriesStore.fetchGetDeliveriesPagination({
      dateRange: state.dateRange,
      searchString: state.searchString,
      page: state.currentPage
    });
  }

  if (state.select_nav === 1 || state.select_nav > 2) {
    await stockOrderStore.fetchAllStockOrdersWithPagination({
      dateRange: state.dateRange,
      page: state.currentPage,
      searchString: state.searchString,
      typeFilter: state.select_nav,
      isArchive: state.arhives,
      modelsInclude: '[]'
    });
  }

  state.loader = false;
};

const openWorkers = entity => {
  state.selectWorkerId = entity.id;
  state.showWorker = true;
};

const unmountCloseWorkerModal = (): void => {
  state.showWorker = false;
};

const keySearch = async str => {
  state.loader = true;
  clearPaginationData();
  state.arhives = false;
  state.searchString = str;
  deliveriesStore.clearDelivery();
  stockOrderStore.clearStockOrders();
  await updateData();
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await updateData();
  state.loader = false;
};

const callPagination = event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAllDeliveriesCount + state.getStockOrdersCount,
    itemsLength: state.getAllDeliveries.length + state.getStockOrders.length,
    state: state,
    scrollElement: '.scroll-table'
  });

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  // deliveriesStore.clearDelivery();
  // stockOrderStore.clearStockOrders();
  // await updateData();

  await fetchOrderSuppliers();
  state.loader = false;
});
</script>

<style scoped>
.tooltip {
  position: relative;
  margin-top: 40px;
}

.tooltip .tooltiptext {
  visibility: hidden;
  background-color: #464646;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  position: fixed;
  z-index: 999;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
}

.tooltip:hover .tooltiptext {
  visibility: visible;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh;
  max-height: 650px;
  overflow-y: scroll;
}

.order-suppliers__main,
.order-suppliers__content {
  display: flex;
  flex-direction: column;
}

.order-suppliers__main {
  max-width: 1240px;
  gap: 15px;
}

.order-suppliers__content {
  gap: 10px;
}

.order-suppliers .order-suppliers__switch {
  width: max-content;
}

:deep(.order-suppliers__calendar button button) {
  padding: 0;
  min-height: auto;
}

.order-suppliers__table-wrapper {
  padding: 12px 3px 12px 12px;
  background-color: var(--white);
  border-radius: 10px;
}

.order-suppliers__table {
  max-height: calc(100vh - 350px);
}

.order-suppliers__button {
  align-self: flex-end;
}
</style>
