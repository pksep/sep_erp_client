<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YTooltip
          hint="Дата по срочности"
          position="top-center"
          style="z-index: 999"
        >
          <YCalendar
            is-range
            @change="unmountDatepickerRange"
            :data-testid="`BoardFilters-Calendar`"
          />
        </YTooltip>
        <YBaseFilter
          v-model="state.filterObject.typeOperationIds"
          default-option="Все"
          title="Вид операции:"
          :options="state.operations"
          is-search
          is-posible-to-clear
          data-testid="ModalOperationTeh-Content-Block-3-Filter"
          class="modal-operation-teh__filter"
          style="width: max-content"
          @change="unmountWorkingOperation"
        />
      </div>
      <div>
        <OrderFilter
          class="board-filters__order-filter"
          data-testid="BoardFilters-OrderFilter"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="typeOrderFiltering"
          @unmount-open="unmountOpenOrderFilter"
        />
        <ParentFilter
          @unmount-select="unmountParentFilter"
          class="board-filters__parent-filter"
          multiple
        />
        <ProductionFilter
          class="board-filters__production-filter"
          data-testid="BoardFilters-ProductionFilter"
          @unmount-select="selectProductionTask"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  DateMethods,
  EntityTypes,
  SortReadinesEnum
} from '@sep-erp-server/zod-shared';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ProductionFilter from '@/components/OnlineBoard/ProductionFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import type { IParentItems } from '@/UI/interfaces/parent-filter';
import { IProdTaskState } from '@/views/Production/ProductionTask/CreateProductionTask/interfaces/interface';

const userStore = useUsersStore();
const operationStore = useOperationStore();
const dateMethods = new DateMethods();

const emit = defineEmits(['unmount', 'unmount-open-order-filter']);

const state = reactive<IProdTaskState>({
  filterObject: {
    range: { start: null, end: null },
    typeOperationIds: [],
    searchStr: '',
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: OrderTypeEnum.buyer,
      orderId: []
    },
    childrenByProductionTaskIds: [],
    sortReadiness: SortReadinesEnum.any
  },
  operations: []
});

const fetchOperations = async (): Promise<void> => {
  const operationResult = await operationStore.getAllTypeOperations(true);

  state.operations = operationResult.map(operation => ({
    key: operation.id,
    value: operation.name
  }));
};

const unmountWorkingOperation = () => {
  emit('unmount', state.filterObject);
};

const selectProductionTask = (ids: number[]): void => {
  if (!ids) return;
  state.filterObject.childrenByProductionTaskIds = ids;
  return emit('unmount', state.filterObject);
};

const unmountDatepickerRange = range => {
  const newStart = range.start
    ? dateMethods.formatToPostgresTimeFromat(
        dateMethods.toJsDateFormat(range.start)
      )
    : null;

  const newEnd = range.end
    ? dateMethods.formatToPostgresTimeFromat(
        dateMethods.toJsDateFormat(range.end)
      )
    : null;

  state.filterObject.range = { start: newStart, end: newEnd };
  emit('unmount', state.filterObject);
};

const unmountSelectOrderFilter = (ids: number[]): void => {
  state.filterObject.byOrder.orderId = ids.length ? ids : [];
  if (!state.filterObject.byOrder.customer) {
    state.filterObject.byOrder.customer = OrderTypeEnum.buyer;
  }
  emit('unmount', state.filterObject);
};

const unmountOpenOrderFilter = (open: boolean): void => {
  emit('unmount-open-order-filter', open);
};

const unmountParentFilter = async (data: IParentItems[]): Promise<void> => {
  state.filterObject.byParents = {
    productIds: [],
    cbedIds: [],
    detalIds: []
  };

  data.forEach(item => {
    if (item.type === EntityTypes.product) {
      state.filterObject.byParents.productIds.push(item.id);
    } else if (item.type === EntityTypes.cbed) {
      state.filterObject.byParents.cbedIds.push(item.id);
    } else if (item.type === EntityTypes.detal) {
      state.filterObject.byParents.detalIds.push(item.id);
    }
  });

  emit('unmount', state.filterObject);
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filterObject.byOrder.customer = filter;
  state.filterObject.byOrder.orderId = [];
  emit('unmount', state.filterObject);
};

onMounted(async () => {
  await userStore.getAllUsers({ light: true, checkedCache: false });

  await fetchOperations();

  emit('unmount', state.filterObject);
});
</script>

<style scoped>
.filter {
  display: grid;
  gap: 10px;
  & > div {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;

    @media screen and (width <= 1500px) {
      flex-wrap: wrap-reverse;
    }
  }
}

.board-filters__order-filter {
  min-width: 380px;
  width: 380px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

.board-filters__production-filter {
  min-width: 410px;
  width: 410px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
}

:deep(.parent-filter) {
  --width: 400px;
  --background: var(--blue15);
  border-radius: 5px;
}

:deep(.production-filter) {
  --white: var(--blue15);
  border-color: transparent;
  border-radius: 5px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.order-filter {
  padding-block: 9px;
}

:deep(.filter__header) {
  height: 44px;
  max-width: 310px !important;
}
</style>
