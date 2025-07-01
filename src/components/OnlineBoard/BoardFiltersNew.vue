<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <YCalendar
          is-range
          @change="unmountDatepickerRange"
          :data-testid="`BoardFilters-Calendar`"
        />
        <YSelectFilter
          style="width: 146px"
          :options="[]"
          title="Сотрудники:"
          no-option-text="Все"
        />
        <YSelectFilter
          style="width: 161px"
          :options="state.operations"
          title="Вид операции:"
          no-option-text="Все"
          @change="unmountWorkingOperation"
        />
      </div>
      <div>
        <OrderFilter
          class="board-filters__order-filter"
          data-testid="BoardFilters-OrderFilter"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="typeOrderFiltering"
        />
        <MiniNavigation
          data-testid="BoardFilters-productionNavigation"
          @unmount="unmountNavOrder"
          :arrData="
            ['По плану'].concat(
              props.type !== OnlineBoardEnum.onlineBoardProduction
                ? ['По производственному заданию']
                : []
            )
          "
          :default_item="false"
          :key="randomUUID"
        />
        <SmalProductionTable
          v-if="state.selectProductionTasks?.length"
          :items="state.selectProductionTasks"
        />
        <SelectObject
          data-testid="BoardFilters-selectObject"
          :is-show-detal="false"
          :selectIsMany="true"
          @unmount="unmountSelectObjects"
        />
      </div>
    </div>

    <ModalUsersList
      v-if="state.showModalUser"
      @close="state.showModalUser = false"
      :open-modal="state.showModalUser"
      :users-list="[state.filterObject.employeId]"
      :get-one="true"
      @unmount="unmountUserModal"
      :data-testid="`BoardFilters-ModalUsersList${state.keyModalUser}`"
    />

    <ModalProductionTask
      :key="state.productionTaskModalKey"
      :production-operation-type="StockOrderType.ass"
      v-if="state.productionTaskModalKey"
      @select="selectProductionTask"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import SelectObject from '@/UI/SelectObject';
import {
  IBoardFilterProps,
  IStateBoardFilter
} from '@/components/OnlineBoard/interfaces/interface';
import MiniNavigation from '@/UI/MiniNavigation';
import ModalUsersList from '@/components/Users/ModalListUser';
import { useRoute } from 'vue-router';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  DateMethods,
  ModelOperation,
  ModelProductionTask,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { OnlineBoardEnum } from '@/utils/enums';
import { random } from 'lodash';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';
import { useOperationStore } from '@/stores/operation';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';

const route = useRoute();
const userStore = useUsersStore();
const operationStore = useOperationStore();
const dateMethods = new DateMethods();

const emit = defineEmits(['unmount']);
const props = withDefaults(defineProps<IBoardFilterProps>(), {
  modelsInclude: () => []
});

const state = reactive<IStateBoardFilter>({
  operationModalKey: null,
  productionTaskModalKey: null,
  keyModalUser: null,
  showModalUser: false,
  filterObject: {
    range: { start: null, end: null },
    productionWorkType: StockOrderType.metall,
    typeOperationId: null,
    employeId: null,
    searchStr: '',
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: null,
      orderId: null
    },
    userByProductioinTask: {
      filterIt: !!route.params.userIdByProductionTask,
      userId: Number(route.params.userIdByProductionTask),
      productionTaskIds: []
    },
    childrenByProductionTaskIds: []
  },
  selectProductionTasks: [],
  userInformation: null,
  operations: []
});

const randomUUID = () => uuidv4();

const unmountWorkingOperation = (oper: ModelOperation) => {
  state.filterObject.typeOperationId =
    state.operations.find(operation => operation.key === oper)?.id || null;
  emit('unmount', state.filterObject);
};

const selectProductionTask = (productionTask: ModelProductionTask): void => {
  if (!productionTask) return;
  state.selectProductionTasks = [productionTask];
  state.filterObject.childrenByProductionTaskIds = [productionTask?.id];
  state.productionTaskModalKey = null;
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

const unmountUserModal = result => {
  state.filterObject.employeId = result.id || null;
  emit('unmount', state.filterObject);
  state.keyModalUser = null;
};

const unmountNavOrder = result => {
  state.filterObject.byOrder = {
    customer: null,
    orderId: null
  };

  switch (result) {
    case 2:
      state.productionTaskModalKey = random(1, 999);
      break;
    default:
      return emit('unmount', state.filterObject);
  }
};

const unmountSelectOrderFilter = (ids: number[]): void => {
  state.filterObject.byOrder.orderId = ids.length ? ids : null;
  emit('unmount', state.filterObject);
};

const typeOrderFiltering = (filter: OrderTypeEnum): void => {
  state.filterObject.byOrder.customer = filter;
  state.filterObject.byOrder.orderId = null;
  emit('unmount', state.filterObject);
};

// const unmounEmployeOrOperation = result => {
//   state.filterObject.employeId = null;
//   state.filterObject.typeOperationId = null;
//
//   if (result === 2) {
//     state.keyModalUser = randomUUID();
//     state.showModalUser = true;
//   } else if (result === 3) state.operationModalKey = randomUUID();
//   else emit('unmount', state.filterObject);
// };
//
// const unmountByProductionType = result => {
//   state.filterObject.productionWorkType = [
//     StockOrderType.metall,
//     StockOrderType.ass
//   ][--result];
//
//   emit('unmount', state.filterObject);
// };

const unmountSelectObjects = result => {
  state.filterObject.byParents.productIds = result.products.map(el => el.id);
  state.filterObject.byParents.cbedIds = result.cbeds.map(el => el.id);
  state.filterObject.byParents.detalIds = result.detals.map(el => el.id);

  emit('unmount', state.filterObject);
};

onMounted(async () => {
  state.userInformation = Number(route.params.userIdByProductionTask)
    ? await userStore.getUserById(Number(route.params.userIdByProductionTask))
    : null;

  const operationResult = await operationStore.getAllTypeOperationsStatic({
    forWorking: state.filterObject.productionWorkType
  });
  state.operations = operationResult.map(operation => ({
    key: operation.name,
    value: operation.name,
    id: operation.id
  }));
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
    height: 44px;
  }
}

.board-filters__order-filter {
  min-width: 380px;
  width: 380px;
  z-index: 9;
  --order-filter-table-height: calc(100vh - 326px);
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
}
</style>
