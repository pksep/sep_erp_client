<template>
  <BasePage class="order-to-way">
    <template #title>
      {{ $t('sclad.transit') }}
    </template>

    <template #default>
      <main class="order-to-way__main">
        <YCalendar
          is-range
          :range
          @change="handleRange"
          class="order-to-way__calendar"
        />

        <div class="order-to-way__content">
          <div class="order-to-way__table-wrapper">
            <OrderToWayTable
              class="order-to-way__table"
              :orders="state.getStockOrders"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>

          <YButton class="order-to-way__button">
            <template #default>Печать</template>

            <template #left-icon>
              <YIcon
                class="order-to-way__icon"
                width="16"
                heihgt="16"
                name="printer"
              />
            </template>
          </YButton>
        </div>
      </main>

      <Loader
        v-if="state.loader"
        data-testid="OrderToWay-Loader-LoadingIndicator"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { reactive, onMounted, computed } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useStockOrderStore } from '@/stores/stock-order';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';
import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';

const stockOrderStore = useStockOrderStore();
const materialStore = useMaterialStore();

const {
  fetchOrderToWay,
  callPagination,
  state: stateOrderToWayTable,
  range,
  handleRange
} = useOrderToWayTable({
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;
          const res = await calle(...args);

          return res;
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive({
  currentPage: 0,
  isScrolling: false,

  span: null,

  material: null,
  span_material: null,

  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(1, 999),

  loader: false,

  inxMet: 0,
  inxWork: 0,
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getStockOrders: computed(() => stockOrderStore.getStockOrders),
  getStockOrdersCount: computed(() => stockOrderStore.getStockOrdersCount)
});

const unmountSearch = (value: string): void => {
  stateOrderToWayTable.searchString = value;
};

const updateData = async () => {
  await fetchOrderToWay();
};

onMounted(async () => {
  state.loader = true;

  materialStore.clearCascheMaterial();
  await materialStore.fetchGetAllShipmentsMaterial();

  await updateData();
  state.loader = false;
});
</script>

<style scoped>
.tooltiptext {
  margin-top: 40px;
}
.table_material {
  display: flex;
}
table {
  height: fit-content;
}
.main {
  width: fit-content;
}
.else {
  font-size: 30px;
  margin: 60px;
}

.scroll-table {
  user-select: none;
  width: 100%;
  height: 90vh !important;
  overflow-y: scroll;
}
/* ///////// */
.order-to-way {
}

.order-to-way__content,
.order-to-way__main {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-to-way__content {
  max-width: 1220px;
}

.order-to-way__table-wrapper {
  padding: 12px;
  background-color: var(--white);
}
.order-to-way__table {
  max-height: calc(100vh - 268px);

  border-radius: 10px;
}

.order-to-way__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 1px 12px 12px;
}

button.order-to-way__button {
  align-self: flex-end;
  padding: 8px 10px;
}

:deep(.order-to-way__calendar button.small) {
  padding: 0;
}
</style>
