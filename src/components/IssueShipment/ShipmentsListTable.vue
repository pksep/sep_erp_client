<template>
  <div>
    <div class="main" data-testid="ShipmentsListTable-main">
      <div class="main_container" :style="`width: ${props.width};`">
        <table>
          <thead>
            <tr>
              <th
                colspan="4"
                class="hide_td"
                @click="state.show_is = !state.show_is"
                style="width: 162px; height: 20px"
                data-testid="ShipmentsListTable-showTasksButton"
              >
                {{ state.show_is ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
              </th>
              <th
                @click="cleanSelectedShipments"
                class="hide_td"
                style="width: 162px; height: 20px"
                data-testid="ShipmentsListTable-resetFiltersButton"
              >
                Сбросить все фильтры
              </th>
            </tr>
          </thead>
        </table>
        <div
          ref="scrollRef"
          class="scroll_right shipment_container"
          v-if="state.show_is"
        >
          <MiniLoader
            v-if="state.loader"
            data-testid="ShipmentsListTable-loader"
          />
          <table v-else>
            <tbody>
              <tr>
                <th><unicon name="check" fill="royalblue" /></th>
                <th>Заказ покупателя из задач на отгрузку</th>
                <th>Дата по срочности</th>
                <th>Дата план. отгрузки</th>
                <th v-if="props.showProductName">Наименование Изделия</th>
                <th v-if="props.showBuyerName">Наименование Покупателя</th>
              </tr>
              <tr>
                <th colspan="4">
                  <Search
                    :placeholder="'Поиск по Номеру заказа'"
                    @unmount="keySearch"
                    data-testid="ShipmentsListTable-searchInput"
                  />
                </th>
              </tr>
              <tr
                v-for="order of props.byCustomer.includes(
                  OrderTypeEnum.buyer
                ) && state.getShipments
                  ? state.getShipments
                  : []"
                :key="order.number_order"
                class="tooltip"
                @mouseleave="mouseLeave"
                data-testid="ShipmentsListTable-orderRow"
              >
                <td data-testid="ShipmentsListTable-orderCheckbox">
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click="e => toSetOrders(order, e.target)"
                      data-testid="ShipmentsListTable-orderCheckboxBlock"
                    ></p>
                  </div>
                </td>
                <td
                  @mouseover="tooltipInfo(order)"
                  @click="openShipments(order.id)"
                  class="td-row"
                  data-testid="ShipmentsListTable-orderNumber"
                >
                  {{ order.number_order }}
                </td>
                <td
                  @click="openShipments(order.id)"
                  class="td-row"
                  data-testid="ShipmentsListTable-orderUrgencyDate"
                >
                  {{ dateToFormat(order.date_by_urgency) }}
                </td>
                <td
                  @click="openShipments(order.id)"
                  class="td-row"
                  data-testid="ShipmentsListTable-orderPlanDate"
                >
                  {{ dateToFormat(order.date_shipments) }}
                </td>
                <td
                  v-if="props.showProductName"
                  data-testid="ShipmentsListTable-orderProductName"
                >
                  {{ order?.product?.name }}
                </td>
                <td
                  v-if="props.showBuyerName"
                  data-testid="ShipmentsListTable-orderBuyerName"
                >
                  {{ order?.buyer?.name }}
                </td>
              </tr>
              <tr v-if="state.metalloworing && state.metalloworing.length">
                <td colspan="3" class="center">
                  <strong> Заказ склада Металообработка </strong>
                </td>
              </tr>
              <tr
                v-for="work of props.byCustomer.includes(OrderTypeEnum.sclad) &&
                state.getStockOrders
                  ? state.getStockOrders
                  : []"
                :key="work.id"
                @click="openScladShipments(work)"
                data-testid="ShipmentsListTable-stockOrderRow"
              >
                <td data-testid="ShipmentsListTable-stockOrderCheckbox">
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block"
                      @click.stop="e => toSetWorks(work, e.target)"
                      data-testid="ShipmentsListTable-stockOrderCheckboxBlock"
                    ></p>
                  </div>
                </td>
                <td
                  class="td-row"
                  data-testid="ShipmentsListTable-stockOrderNumber"
                >
                  {{ work.number_order }}
                </td>
                <td
                  class="td-row"
                  data-testid="ShipmentsListTable-stockOrderUrgencyDate"
                >
                  {{ '-' }}
                </td>
                <td
                  class="td-row"
                  data-testid="ShipmentsListTable-stockOrderPlanDate"
                >
                  {{ '-' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <td class="tooltiptext" v-if="state.miniData">
      <MiniLoader v-if="!state.shipments_info" />
      <table v-else>
        <thead>
          <tr>
            <th>Изделие</th>
            <th>Покупатель</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ state.shipments_info?.product?.name || 'нет изделия' }}</td>
            <td>{{ state.shipments_info?.buyer?.name || 'нет поставщика' }}</td>
          </tr>
        </tbody>
      </table>
    </td>
    <ModalShipments
      :key="state.key_modal_shipments"
      v-if="state.ship_id"
      :id_shipments="state.ship_id"
      @unmount_shpment="unmount_shpment"
      data-testid="ShipmentsListTable-modalShipments"
    />
    <ModalWorker
      :select-stock-order-id="state.select_worker_id"
      v-if="state.select_worker_id"
      :key="state.key_worker"
      data-testid="ShipmentsListTable-modalWorker"
    />
    <div
      class="container__out-btn-control"
      v-if="props.musiltiselect && state.multiSelectShipments.length"
    >
      <div class="btn-control out-btn-control wh_20p">
        <button
          class="btn-status btn-black"
          @click="sendEmitMultiselect"
          data-testid="ShipmentsListTable-applySelectedButton"
        >
          Применить выбранные
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { random } from 'lodash';
import { eSelectSpan, dateToFormat } from '@sep-erp-server/zod-shared';
import ModalShipments from '@/components/IssueShipment/ModalShipments';
import { handleScroll } from '@/utils/pagination';
import ModalWorker from '@/components/Sclad/ModalWorker';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useShipmentStore } from '@/stores/shipments';
import { useStockOrderStore } from '@/stores/stock-order';
import { IShipmentsListTableProps } from '@/components/IssueShipment/interfaces/interfaces';

const stockOrderStore = useStockOrderStore();
const shipmentsStore = useShipmentStore();

const props = withDefaults(defineProps<IShipmentsListTableProps>(), {
  modelsInclude: () => [],
  byCustomer: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad],
  showBuyerName: false,
  showProductName: false,
  musiltiselect: false,
  width: '350px'
});

const emit = defineEmits([
  'unmount_set',
  'unmount_set_work',
  'clear_sets',
  'update_data',
  'unmountMultiselect'
]);

const state = reactive({
  currentPageShipments: 1,
  isScrolling: false,
  serchDataShipment: '',
  metalloworing: [],
  loader: false,
  span_ship: null,

  key_modal_shipments: random(1, 999),
  ship_id: null,

  varShipment: [],
  show_is: true,
  shipments_info: null,
  miniData: false,

  select_worker_id: null,
  key_worker: random(1, 999),
  getShipments: computed(() => shipmentsStore.getShipments),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount),

  multiSelectShipments: []
});
const scrollRef = ref(null);

const unmount_shpment = async () => {
  state.loader = true;
  state.currentPageShipments = 1;
  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  await fetchData();
  state.loader = false;
};

const mouseLeave = () => {
  state.miniData = false;
};

const sendEmitMultiselect = () =>
  emit('unmountMultiselect', state.multiSelectShipments);

const fetchData = async () => {
  const attributes = [];
  if (props.showProductName) attributes.push('productName');
  if (props.showBuyerName) attributes.push('buyerName');
  await Promise.all([
    shipmentsStore.fetchAllShipmentsListPagination(
      {
        searchString: state.serchDataShipment,
        modelsInclude: JSON.stringify(props.modelsInclude),
        attributes: attributes,
        page: state.currentPageShipments
      },
      true
    ),
    await stockOrderStore.fetchAllStockOrdersPagination({
      searchString: state.serchDataShipment,
      modelsInclude: JSON.stringify(props.modelsInclude),
      currentPage: state.currentPageShipments
    })
  ]);
};

const tooltipInfo = async order => {
  state.miniData = true;
  state.shipments_info = null;
  setTimeout(async () => {
    if (!state.miniData) return false;
    const res = await shipmentsStore.fetchIncludesFolderSh({
      id: order.id,
      includes: ['product', 'buyer']
    });
    if (res) state.shipments_info = res;
  }, 1000);
};

const openShipments = id => {
  state.miniData = false;
  state.ship_id = id;
  state.key_modal_shipments = random(1, 999);
};

const toSetOrders = async (shipments, e) => {
  state.miniData = false;
  state.loader = true;
  if (props.musiltiselect) {
    e.classList.toggle('checkbox_block_select');
    const findShipments = state.multiSelectShipments.find(
      ship => ship.id === shipments.id
    );
    if (findShipments) {
      state.multiSelectShipments = state.multiSelectShipments.filter(
        ship => ship.id !== shipments.id
      );
    }
  } else {
    state.span_ship = eSelectSpan(state.span_ship, e, 'checkbox_block_select');
  }

  const res = await shipmentsStore.fetchAllIzdToShipments(shipments.id);
  res.cbed_ids = res.cbeds.map(cbed => cbed?.id).filter(Boolean);
  res.detal_ids = res.detals.map(detal => detal?.id).filter(Boolean);
  res.product_id = res?.productId;

  if (props.musiltiselect) {
    state.multiSelectShipments.push(res);
    state.loader = false;
    return;
  }
  emit('unmount_set', res);
  if (shipments.number_order) await keySearch(shipments.number_order, false);
  state.loader = false;
};

const keySearch = async (str, filterByOrder = false) => {
  state.loader = true;
  state.serchDataShipment = str;
  state.currentPageShipments = 1;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  if (filterByOrder) emit('update_data');
  await fetchData();
  state.loader = false;
};

const toSetWorks = (work, e) => {
  state.span_ship = eSelectSpan(state.span_ship, e, 'checkbox_block_select');
  work.cbed_ids = work.items.map(item => item?.cbed_id).filter(Boolean);
  work.detal_ids = work.items.map(item => item?.detal_id).filter(Boolean);
  work.product_ids = work.items.map(item => item?.product_id).filter(Boolean);
  emit('unmount_set_work', work);
};

const clearFilter = async () => {
  state.loader = true;
  if (state.span_ship) {
    state.span_ship.classList.remove('checkbox_block_select');
    state.span_ship = null;
  }

  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  await fetchData();
  emit('clear_sets');
  state.loader = false;
};

const cleanSelectedShipments = async () => {
  await clearFilter();
  emit('update_data');
};

const openScladShipments = work => {
  if (!work?.id) return false;
  state.select_worker_id = work.id;
  state.key_worker = random(1, 999);
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPageShipments++;
  const res = await fetchData();
  state.loader = false;
  return res;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getShipmentsCount + state.getStockOrdersCount,
    allFilesLength: state.getShipments.length + state.getStockOrders.length,
    state: state,
    scrollElement: '.shipment_container',
    el: document
  });
};

onMounted(async () => {
  state.loader = true;
  state.varShipment = state.getShipments;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  await fetchData();
  scrollRef.value = document.querySelector('.shipment_container');
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
  state.loader = false;
});

onUnmounted(() => {
  state.miniData = false;
  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
defineExpose({
  clearFilter
});
</script>

<style scoped>
.main {
  top: 85px;
  position: sticky;
}
.float_btn {
  position: fixed;
  top: 30px;
}
.botton {
  position: absolute;
}
.scroll_right {
  height: 75vh;
}
.hide_td {
  cursor: pointer;
  font-size: 10px;
  padding: 1px !important;
  user-select: none;
}

.tooltiptext {
  background-color: #464646 !important;
  color: #fff;
  text-align: center;
  border-radius: 3px;
  padding: 5px 5px;
  z-index: 999;
  border-left: 3px solid rgba(61, 150, 34, 0.788);
  position: fixed;
  top: 100px;
}
</style>
