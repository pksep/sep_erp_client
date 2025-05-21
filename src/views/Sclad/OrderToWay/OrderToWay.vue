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
              ref="table"
              class="order-to-way__table"
              :orders="getStockOrders"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelect"
            />
          </div>

          <YButton
            :disabled="!isCanPrint"
            class="order-to-way__button"
            @click="handlePrint"
          >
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
import { reactive, onMounted, computed, useTemplateRef } from 'vue';
import { useMaterialStore } from '@/stores/material';
import { useStockOrderStore } from '@/stores/stock-order';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';
import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';
import { ModelStockOrder } from '@sep-erp-server/zod-shared';
import { IOrderToWayTableOrder } from '@/components/Sclad/OrderToWay/interface';

const stockOrderStore = useStockOrderStore();
const materialStore = useMaterialStore();

const {
  fetchOrderToWay,
  callPagination,
  state: stateOrderToWayTable,
  range,
  handleRange,
  printOrders
} = useOrderToWayTable({
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;
          const res = await calle(...args);
          table.value?.resetSelect();

          return res;
        } finally {
          state.loader = false;
        }
      };
    },
    clearPagination: calle => {
      return () => {
        state.selectedIds = [];
        table?.value?.resetSelect();
        calle();
      };
    }
  }
});
const getStockOrders = computed<ModelStockOrder[]>(
  () => stockOrderStore.getStockOrders
);

const isCanPrint = computed<boolean>(() => state.selectedIds.length !== 0);

const state = reactive<{
  loader: boolean;
  selectedIds: number[];
  orders: IOrderToWayTableOrder[];
}>({
  loader: false,
  selectedIds: [],
  orders: []
});

const table = useTemplateRef<InstanceType<typeof OrderToWayTable>>('table');

const unmountSearch = (value: string): void => {
  stateOrderToWayTable.searchString = value;
};

const unmountSelect = (ids: number[]): void => {
  state.selectedIds = ids;
};

const handlePrint = (): void => {
  const orders = getStockOrders.value.filter(order =>
    state.selectedIds.includes(order.id)
  );

  printOrders(orders);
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
  max-height: calc(100vh - 290px);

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
  min-height: auto;
}
</style>
