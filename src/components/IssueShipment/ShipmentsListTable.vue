<template>
  <div>
    <div class="main">
      <div class="main_container" :style="`width: ${props.width};`">
        <table>
          <thead>
            <tr>
              <th
                colspan="4"
                class="hide_td"
                @click="state.showIs = !state.showIs"
                style="width: 162px; height: 20px"
              >
                {{ state.showIs ? 'Скрыть' : 'Показать' }} Задачи на отгрузку
              </th>
              <th
                @click="cleanSelectedShipments"
                class="hide_td"
                style="width: 162px; height: 20px"
              >
                Сбросить все фильтры
              </th>
            </tr>
          </thead>
        </table>
        <div
          ref="scrollRef"
          class="scroll_right shipment_container"
          v-if="state.showIs"
        >
          <MiniLoader v-if="state.loader" />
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
                  />
                </th>
              </tr>
              <tr
                v-for="order of props.byCustomer.includes(
                  OrderTypeEnum.buyer
                ) && state.getShipments
                  ? state.getShipments
                  : []"
                :key="order.id"
                class="tooltip"
                @mouseleave="mouseLeave"
              >
                <td>
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      :class="{
                        checkbox_block: true,
                        checkbox_block_select: isSelectShipment(order.id)
                      }"
                      @click="e => toSetOrders(order)"
                    ></p>
                  </div>
                </td>
                <td
                  @mouseover="tooltipInfo(order)"
                  @click="openShipments(order.id)"
                  class="td-row"
                >
                  {{ order.number_order }}
                </td>
                <td @click="openShipments(order.id)" class="td-row">
                  {{ dateToFormat(order.date_by_urgency) }}
                </td>
                <td @click="openShipments(order.id)" class="td-row">
                  {{ dateToFormat(order.date_shipments) }}
                </td>
                <td v-if="props.showProductName">
                  {{ order?.product?.name }}
                </td>
                <td v-if="props.showBuyerName">{{ order?.buyer?.name }}</td>
              </tr>
              <tr v-if="state.metalloworing && state.metalloworing.length">
                <td colspan="3" class="center">
                  <strong> Заказ склада Металообработка </strong>
                </td>
              </tr>
              <tr
                v-for="stockOrder of props.byCustomer.includes(
                  OrderTypeEnum.sclad
                ) && state.getStockOrders
                  ? state.getStockOrders
                  : []"
                :key="stockOrder.id"
                @click="openScladShipments(stockOrder)"
              >
                <td>
                  <div
                    class="center_block checkbox_parent"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      :class="{
                        checkbox_block: true,
                        checkbox_block_select: isSelectStockOrder(stockOrder.id)
                      }"
                      @click.stop="e => toSetStockOrder(stockOrder)"
                    ></p>
                  </div>
                </td>
                <td class="td-row">{{ stockOrder.number_order }}</td>
                <td class="td-row">{{ '-' }}</td>
                <td class="td-row">{{ '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <td class="tooltiptext" v-if="state.miniData">
      <MiniLoader v-if="!state.shipmentsInfo" />
      <table v-else>
        <thead>
          <tr>
            <th>Изделие</th>
            <th>Поставщик</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{{ state.shipmentsInfo?.product?.name || 'нет изделия' }}</td>
            <td>{{ state.shipmentsInfo?.buyer?.name || 'нет поставщика' }}</td>
          </tr>
        </tbody>
      </table>
    </td>
    <ModalShipments
      :key="state.keyModalShipments"
      v-if="state.shipId && state.keyModalShipments"
      :id_shipments="state.shipId && state.keyModalShipments"
      @unmount_shpment="cleanSelectedShipments"
    />
    <ModalWorker
      :select-stock-order-id="state.stockOrderId"
      v-if="state.stockOrderId && state.keyStockOrderModal"
      :key="state.keyStockOrderModal"
    />
    <div
      class="container__out-btn-control"
      v-if="props.musiltiselect && state.multiSelectShipments.length"
    >
      <div class="btn-control out-btn-control wh_20p">
        <button class="btn-status btn-black" @click="sendEmitMultiselect">
          Применить выбранные
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { random } from 'lodash';
import { dateToFormat, ModelShipments } from '@sep-erp-server/zod-shared';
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
  showTooltip: true,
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
  serchDataShipment: '',
  metalloworing: [],
  loader: false,

  keyModalShipments: null,
  keyStockOrderModal: null,

  showIs: true,
  shipmentsInfo: null,
  miniData: false,

  getShipments: computed(() => shipmentsStore.getShipments),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getShipmentsCount: computed(() => shipmentsStore.getShipmentsCount),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount),

  multiSelectShipments: [],
  multiSelectStockOrders: [],

  stockOrderId: null,
  shipId: null
});
const scrollRef = ref(null);

const mouseLeave = (): void => {
  state.miniData = false;
};

const sendEmitMultiselect = (): void =>
  emit('unmountMultiselect', state.multiSelectShipments);

const fetchData = async (): Promise<void> => {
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

const tooltipInfo = async (order: any): Promise<void> => {
  if (!props.showTooltip) return;

  state.miniData = true;
  state.shipmentsInfo = null;
  setTimeout(async () => {
    if (!state.miniData) return;

    const res = await shipmentsStore.fetchIncludesFolderSh({
      id: order.id,
      includes: ['product', 'buyer']
    });
    if (res) state.shipmentsInfo = res;
  }, 1000);
};

const openShipments = (_id: number): void => {
  state.miniData = false;
  state.shipId = _id;
  state.keyModalShipments = random(1, 999);
};

const isSelectShipment = (shipmentId: number): void =>
  props.musiltiselect
    ? state.multiSelectShipments.find(ship => ship.id === shipmentId)
    : shipmentId === state.shipId;

const isSelectStockOrder = (stockOrderId: number): void =>
  props.musiltiselect
    ? state.multiSelectStockOrders.find(item => item.id === stockOrderId)
    : stockOrderId === state.stockOrderId;

const toSetOrders = async (shipments: ModelShipments): Promise<void> => {
  state.miniData = false;

  if (props.musiltiselect) {
    const findShipments = state.multiSelectShipments.find(
      ship => ship.id === shipments.id
    );
    if (findShipments) {
      state.multiSelectShipments = state.multiSelectShipments.filter(
        ship => ship.id !== shipments.id
      );
      return;
    }
  } else {
    if (state.shipId === shipments.id) {
      state.shipId = null;

      return;
    }

    state.shipId = shipments.id;
  }

  state.loader = true;
  const res = await shipmentsStore.fetchAllIzdToShipments(shipments.id);
  state.loader = false;

  res.cbed_ids = res.cbeds.map(cbed => cbed?.id).filter(Boolean);
  res.detal_ids = res.detals.map(detal => detal?.id).filter(Boolean);
  res.product_id = res?.productId;

  if (props.musiltiselect) {
    state.multiSelectShipments.push(res);
    return;
  }

  emit('unmount_set', res);
  if (shipments.number_order) await keySearch(shipments.number_order, false);
};

const keySearch = async (str: string, filterByOrder = false): Promise<void> => {
  state.loader = true;
  state.serchDataShipment = str;
  state.currentPageShipments = 1;
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();
  if (filterByOrder) emit('update_data');
  await fetchData();
  state.loader = false;
};

const toSetStockOrder = (stockOrder: any): void => {
  if (props.musiltiselect) {
    const findStockOrder = state.multiSelectStockOrders.find(
      ship => ship.id === stockOrder.id
    );
    if (findStockOrder) {
      state.multiSelectStockOrders = state.multiSelectStockOrders.filter(
        ship => ship.id !== stockOrder.id
      );

      return;
    }
  } else {
    if (stockOrder.id === state.stockOrderId) {
      state.stockOrderId = null;
      return;
    }

    state.stockOrderId = stockOrder.id;
  }

  stockOrder.cbed_ids = stockOrder.items
    .map(item => item?.cbed_id)
    .filter(Boolean);

  stockOrder.detal_ids = stockOrder.items
    .map(item => item?.detal_id)
    .filter(Boolean);

  stockOrder.product_ids = stockOrder.items
    .map(item => item?.product_id)
    .filter(Boolean);

  if (props.musiltiselect) {
    state.multiSelectStockOrders.push(stockOrder);
    return;
  }

  emit('unmount_set_work', stockOrder);
};

const clearFilter = async (): Promise<void> => {
  shipmentsStore.clearShipments();
  stockOrderStore.clearStockOrders();

  state.serchDataShipment = '';
  state.currentPageShipments = 1;
  state.keyModalShipments = null;
  state.stockOrderId = null;
  state.shipId = null;
  state.multiSelectShipments = [];
  state.multiSelectStockOrders = [];

  state.keyModalShipments = null;
  state.keyStockOrderModal = null;

  state.loader = true;
  await fetchData();
  state.loader = false;

  emit('clear_sets');
};

const cleanSelectedShipments = async (): Promise<void> => {
  await clearFilter();
  emit('update_data');
};

const openScladShipments = ({ id }): void => {
  if (!id) return;
  state.stockOrderId = id;
  state.keyStockOrderModal = random(1, 999);
};

const paginationFetch = async (): Promise<void> => {
  state.loader = true;
  state.currentPageShipments++;
  await fetchData();
  state.loader = false;
};

const callPagination = (event: any): void => {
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
