<template>
  <BasePage class="order-suppliers" data-testId="OrderSuppliers">
    <template #title>{{ $t('sclad.suppliers') }}</template>

    <template #default>
      <div class="order-suppliers__main" data-testId="OrderSuppliers-Main">
        <YCalendar
          is-range
          :range
          class="order-suppliers__calendar"
          data-testId="OrderSuppliers-Main-Calendar"
          @change="handleRange"
        />

        <div
          class="order-suppliers__content"
          data-testId="OrderSuppliers-Main-Content"
        >
          <YSwitch
            class="order-suppliers__switch"
            data-testId="OrderSuppliers-Main-Content-Switch"
            :items="switchType"
            @change="unmountSwitch"
          />

          <div
            class="order-suppliers__table-wrapper"
            data-testId="OrderSuppliers-Main-Content-TableWrapper"
          >
            <OrderSuppliersTable
              class="order-suppliers__table"
              data-testId="OrderSuppliers-Main-Content-TableWrapper-Table"
              is-show-vertical-scroll
              :items="stateOrderSuppliersTable.items"
              @unmount-scroll="callPaginationOrderSuppliers"
              @unmount-delete-stock-order="unmountArchiveStockOrder"
              @unmount-search="unmountSearch"
            />
          </div>
        </div>

        <YButton
          class="order-suppliers__button"
          data-testId="OrderSuppliers-Main-Button"
          size="small"
          @click="handleOpenModalCreate"
        >
          <template #left-icon>
            <YIcon
              class="order-suppliers__icon"
              data-testId="OrderSuppliers-Main-Button-Icon"
              name="plus16"
              width="16"
              height="16"
            />
          </template>

          <template #default> Создать заказ </template>
        </YButton>
      </div>

      <ModalAddOrder
        :open="stateNew.isShowModalCreate"
        data-testId="OrderSuppliers-Modal-AddOrder"
        @unmount-close="unmountCloseModal"
        @unmount-create-stock-order="unmountCreateStockOrder"
        @unmount-create-delivery="unmountCreateDelivery"
      />

      <Loader
        v-if="state.loader"
        data-testid="OrderSuppliers-Loader-LoadingIndicator"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { ModelDeliveries, ModelStockOrder } from '@sep-erp-server/zod-shared';
import { useAuthStore } from '@/stores/auth';
import { reactive, computed, onMounted } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import { dateToTimestampFormat } from '@sep-erp-server/zod-shared';
import { useDeliveriesStore } from '@/stores/deliveries';
import BasePage from '@/components/BasePage/BasePage.vue';
import useOrderSuppliersTable from '@/components/Sclad/OrderSuppliers/extensions/use-order-suppliers-table';
import OrderSuppliersTable from '@/components/Sclad/OrderSuppliers/OrderSuppliersTable.vue';
import ModalAddOrder from '@/components/Sclad/OrderSuppliers/ModalAddOrder.vue';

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
  addOrderSupplyByDelivery,
  unmountArchiveStockOrder,
  unmountSearch
} = useOrderSuppliersTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;
          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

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

onMounted(async () => {
  await fetchOrderSuppliers();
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
