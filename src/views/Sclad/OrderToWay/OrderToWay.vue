<template>
  <BasePage class="order-to-way" data-testid="OrderToWay">
    <template #title>
      {{ $t('sclad.transit') }}
    </template>

    <template #default>
      <div class="order-to-way__main" data-testid="OrderToWay-Main">
        <YTooltip
          hint="Дата создания"
          position="top-center"
          data-testid="OrderToWay-Main-Tooltip"
        >
          <YCalendar
            is-range
            class="order-to-way__calendar"
            data-testid="OrderToWay-Main-Tooltip-Calendar"
            :range
            @change="handleRange"
          />
        </YTooltip>

        <div
          class="order-to-way__content"
          data-testid="OrderToWay-Main-Content"
        >
          <div
            class="order-to-way__table-wrapper"
            data-testid="OrderToWay-Main-Content-TableWrapper"
          >
            <YSwitch
              class="order-to-way__switch"
              data-testid="OrderSuppliers-Main-Content-TableWrapper-Switch"
              theme="contrast"
              :items="switchType"
              :default-value="selecteSwitchLabel"
              @change="unmountSwitch"
            />

            <OrderToWayTable
              ref="table"
              class="order-to-way__table"
              data-testid="OrderToWay-Main-Content-TableWrapper-Table"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelect"
            />
          </div>

          <YButton
            :disabled="!isCanPrint"
            class="order-to-way__button"
            size="small"
            data-testid="OrderToWay-Main-Content-Button"
            @click="handlePrint"
          >
            <template #default>Печать</template>

            <template #left-icon>
              <YIcon
                class="order-to-way__icon"
                width="16"
                heihgt="16"
                name="printer"
                data-testid="OrderToWay-Main-Content-Button-Icon"
              />
            </template>
          </YButton>
        </div>
      </div>

      <Loader v-if="state.loader" data-testid="OrderToWay-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import {
  reactive,
  onMounted,
  computed,
  useTemplateRef,
  onUnmounted
} from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';
import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';
import { ModelStockOrder } from '@sep-erp-server/zod-shared';
import { IOrderToWayTableOrder } from '@/components/Sclad/OrderToWay/interface';

const stockOrderStore = useStockOrderStore();

const props = defineProps<{
  q?: string;
  rangeStart?: string | null;
  rangeEnd?: string | null;
  type?: string;
}>();

const {
  fetchOrderToWay,
  callPagination,
  range,
  handleRange,
  clearPagination,
  printOrders,
  unmountSearch,
  switchType,
  unmountSwitch,
  selecteSwitchLabel,
  state: stateTable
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
  },
  filters: {
    q: props.q,
    rangeStart: props.rangeStart
      ? new Date(props.rangeStart)
      : props.rangeStart === null
        ? null
        : undefined,
    rangeEnd: props.rangeEnd
      ? new Date(props.rangeEnd)
      : props.rangeEnd === null
        ? null
        : undefined,
    type: props.type ? Number(props.type) : undefined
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
  await updateData();
});

onUnmounted(() => {
  clearPagination();
});
</script>

<style scoped>
.order-to-way {
}

.order-to-way__content,
.order-to-way__main,
.order-to-way__table-wrapper {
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
  max-height: calc(100vh - 326px);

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

.order-to-way__switch {
  align-self: flex-start;
}
</style>
