<template>
  <div data-testid="OrderSuppliers-Title-Заказано у поставщиков">
    <h3>Заказано у поставщиков</h3>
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
      data-testid="OrderSuppliers-MiniNavigation-Navigation"
      @unmount="filterType"
      :key="state.update_mini_nav"
      :arrData="[
        'От Поставщика',
        'Только Сборки',
        'Только Металлообработка',
        !state.arhives ? 'Архив' : 'Не Архив'
      ]"
    />

    <div style="width: fit-content">
      <div
        data-testid="OrderSuppliers-ScrollTable-TableContainer"
        class="scroll-table"
        @scroll="callPagination"
        style="width: 99%; height: 550px"
      >
        <table data-testid="OrderSuppliers-Table-OrderTable">
          <thead>
            <tr class="fixed_table">
              <th>№ Заказа</th>
              <th>Дата создания</th>
              <th>Наименование поставщика</th>
              <th>№ счета и Дата</th>
              <th>Сумма, руб.</th>
              <th>Дата прихода</th>
              <th>Статус</th>
              <th>Подробнее</th>
            </tr>
            <tr>
              <td colspan="4">
                <Search
                  data-testid="OrderSuppliers-Search-SearchInput"
                  :placeholder="'Поиск по Наименованию или Артиклу'"
                  @unmount="keySearch"
                />
              </td>
            </tr>
          </thead>
          <tbody
            v-for="item of state.items"
            :key="item"
            data-testid="OrderSuppliers-Tbody-OrderRows"
          >
            <tr
              data-testid="OrderSuppliers-Tr-DeliveryOrder"
              class="td-row"
              v-if="
                state.showDev && item.modelType === ActionObjectTypes.deliveries
              "
              @click="
                e => selectOrder(item, (e.target as HTMLElement).parentElement)
              "
            >
              <td class="center">{{ item.name }}</td>
              <td class="center">
                {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
              </td>
              <td>
                {{ item.provider ? item.provider.name : 'Нет поставщика' }}
              </td>
              <td class="center">{{ item.number_check }}</td>
              <td class="center">{{ item.count }}</td>
              <td class="center">
                {{ new Date(item.date_shipments).toLocaleDateString('ru-RU') }}
              </td>
              <td>{{ item.status }}</td>
              <td
                class="center tooltip"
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
                >
                  <table>
                    <thead>
                      <tr>
                        <th>Обозначение</th>
                        <th>Наименование</th>
                        <th>ЕИ</th>
                        <th>Кол-во</th>
                        <th>Сумма, руб (за шт.)</th>
                        <th>Примечание</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="pos of state.detals_order"
                        :key="pos?.id"
                        class="td-row"
                        data-testid="OrderSuppliers-Tr-DetailOrder"
                      >
                        <td class="center">{{ pos.designation }}</td>
                        <td class="center">{{ pos.name }}</td>
                        <td class="center">
                          <span v-if="pos.units_type == 1">шт</span>
                          <span v-if="pos.units_type == 2">л</span>
                          <span v-if="pos.units_type == 3">кг</span>
                          <span v-if="pos.units_type == 4">м</span>
                          <span v-if="pos.units_type == 5">м.куб</span>
                        </td>
                        <td class="center">{{ pos.kol }}</td>
                        <td class="center">
                          {{ pos.sum }}
                        </td>
                        <td>{{ pos.description }}</td>
                      </tr>
                      <tr colspan="6">
                        <td colspan="6">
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
                  atl="Показать"
                />
              </td>
            </tr>
            <tr
              data-testid="OrderSuppliers-Tr-StockOrder"
              v-if="item.modelType === ActionObjectTypes.stock_order"
              :class="{ 'td-row': true, archived: item.ban }"
              @click="openWorkers(item)"
            >
              <td class="center">
                {{ item.type == 'ass' ? 'C' : 'M' }}{{ item.number_order }}
              </td>
              <!-- Номер заказа -->
              <td class="center">{{ dateToFormat(item.date_order) }}</td>
              <!-- Дата заказа -->
              <td class="center">
                {{ item.type == 'ass' ? 'Сборка' : 'Металлообработка' }}
              </td>
              <!-- Поставщик -->
              <td class="center">{{ dateToFormat(item.date_order) }}</td>
              <!-- Номер счета и дата -->
              <td class="center">-</td>
              <!-- Сумма -->
              <td class="center">-</td>
              <!-- Дата прихода -->
              <td>В работе</td>
              <!-- Статус -->
              <td
                class="center tooltip"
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
                >
                  <table>
                    <thead>
                      <tr>
                        <th>Обозначение</th>
                        <th>Наименование</th>
                        <th>Кол-во</th>
                        <th>Примечание</th>
                      </tr>
                    </thead>
                    <tbody
                      v-for="stockOrderItem of item.items"
                      :key="stockOrderItem"
                      data-testid="OrderSuppliers-Tr-StockOrderItem"
                    >
                      <tr>
                        <td>
                          {{
                            stockOrderItem.detal?.designation ||
                            stockOrderItem.cbed?.designation ||
                            stockOrderItem.product?.articl
                          }}
                        </td>
                        <td>
                          {{
                            stockOrderItem.detal?.name ||
                            stockOrderItem.cbed?.name ||
                            stockOrderItem.product?.name
                          }}
                        </td>
                        <td>{{ stockOrderItem.count_shipments }}</td>
                        <td>{{ stockOrderItem.description }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <img
                  src="@/assets/img/link.jpg"
                  class="link_img"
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
        data-testid="OrderSuppliers-Div-CreateOrderButton"
      >
        <button class="btn-small btn-add" @click="addOrder">
          Создать заказ
        </button>
      </div>
    </div>

    <ModalAddOrder
      v-if="state.showAddOrder"
      :key="state.AddOrderKey"
      @unmount="unmountOrder"
      data-testid="OrderSuppliers-ModalAddOrder-AddOrderModal"
    />
    <ModalWorker
      :select-stock-order-id="state.selectWorkerId"
      v-if="state.showWorker && state.selectWorkerId"
      :acess="state.hasAcess"
      :key="state.keyWorker"
      data-testid="OrderSuppliers-ModalWorker-WorkerModal"
    />
    <Loader
      v-if="state.loader"
      data-testid="OrderSuppliers-Loader-LoadingIndicator"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder';
import ModalWorker from '@/components/Sclad/ModalWorker';
import { ActionObjectTypes, eSelectSpan } from '@sep-erp-server/zod-shared';
import DatePicterRange from '@/UI/DatePicterRange';
import { useProvidersStore } from '@/stores/providers';
import { useAuthStore } from '@/stores/auth';
import { reactive, computed, watch, onMounted } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import { handleScroll } from '@/utils/pagination';
import {
  dateToFormat,
  dateToTimestampFormat
} from '@sep-erp-server/zod-shared';

const stockOrderStore = useStockOrderStore();
const authStore = useAuthStore();
const providerStore = useProvidersStore();
const state = reactive({
  currentPage: 1,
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
  top: 0,
  left: 0,

  showAddOrder: false,
  AddOrderKey: random(1, 999),

  detals_order: [],
  span: null,
  order: null,

  loader: false,

  showDev: true,
  showWork: true,

  selectWorkerId: null,
  showWorker: false,
  keyWorker: random(1, 999),
  arhives: false,

  update_mini_nav: 0,
  getAllDeliveriesCount: computed(() => providerStore.getAllDeliveriesCount),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount),
  getAllDeliveries: computed(() => providerStore.getAllDeliveries),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  items: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess(
      'sclad',
      'changeEverything',
      'orderingSuppliers',
      true
    )
  )
});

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
      providerStore.clearDelivery();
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
  providerStore.clearDelivery();
  stockOrderStore.clearStockOrders();
  await updateData();
  state.loader = false;
};

const calculateItems = (): any[] => {
  return [
    ...stockOrderStore.getStockOrders.map(stockOrder => {
      return { ...stockOrder, modelType: ActionObjectTypes.stock_order };
    }),
    ...providerStore.getAllDeliveries.map(delivery => {
      return { ...delivery, modelType: ActionObjectTypes.deliveries };
    })
  ].sort((a, b) => {
    const aDate = a?.date_order || a?.date_shipments;
    const bDate = b?.date_order || b?.date_shipments;
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
};

const addOrder = () => {
  state.showAddOrder = true;
  state.AddOrderKey = random(1, 999);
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
  state.currentPage = 1;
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

  providerStore.clearDelivery();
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
    await providerStore.fetchGetDeliveriesPagination({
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
      isArchive: state.arhives
    });
  }

  state.loader = false;
};

const openWorkers = obj => {
  state.selectWorkerId = obj.id;
  state.showWorker = true;
  state.keyWorker = random(1, 999);
};

const keySearch = async str => {
  state.loader = true;
  clearPaginationData();
  state.arhives = false;
  state.searchString = str;
  providerStore.clearDelivery();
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
    filesCount: state.getAllDeliveriesCount + state.getStockOrdersCount,
    allFilesLength: state.getAllDeliveries.length + state.getStockOrders.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  providerStore.clearDelivery();
  stockOrderStore.clearStockOrders();
  await updateData();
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

.fixed_table_10 {
  z-index: 2;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 80vh;
  overflow-y: scroll;
}

.archived {
  background-color: rgb(255 39 39 / 62%);
}
</style>
