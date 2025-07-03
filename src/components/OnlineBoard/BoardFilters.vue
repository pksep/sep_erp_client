<template>
  <div data-testid="BoardFilters-filter">
    <div class="filter">
      <div>
        <h4 data-testid="BoardFilters-formingList">
          Формируем список сборок/Деталей
        </h4>
        <MiniNavigation
          data-testid="BoardFilters-productionNavigation"
          @unmount="unmountNavOrder"
          :arrData="
            ['По плану', 'По заказу покупателя'].concat(
              props.type !== OnlineBoardEnum.onlineBoardProduction
                ? ['По задачам склада', 'По производственному заданию']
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
        <h4 data-testid="BoardFilters-sortByDateShipments">
          Дата планируемой отгрузки:
        </h4>
        <YCalendar
          is-range
          @change="unmountDatepickerRange"
          :data-testid="`BoardFilters-Calendar`"
        />
        <h4 data-testid="BoardFilters-sortByParents">
          Сортировка по родителям:
        </h4>
        <SelectObject
          data-testid="BoardFilters-selectObject"
          :is-show-detal="false"
          :selectIsMany="true"
          @unmount="unmountSelectObjects"
        />
      </div>
      <div v-if="Number(route.params.userIdByProductionTask)">
        <h4 data-testid="BoardFilters-sortByEmployee">
          Сортировка по ПЗ для сотрудника
        </h4>
        <p data-testid="BoardFilters-employeeFio">
          <strong>ФИО: </strong>
          <span>{{ state.userInformation?.initial }}</span>
        </p>
        <p data-testid="BoardFilters-employeeTabel">
          <strong>Табель: </strong>
          <span>{{ state.userInformation?.tabel }}</span>
        </p>
      </div>
      <div>
        <h4 data-testid="BoardFilters-sortByOperationOrEmployee">
          Сортировка по операции или сотруднику
        </h4>
        <MiniNavigation
          data-testid="BoardFilters-employeeOrOperationNavigation"
          @unmount="unmounEmployeOrOperation"
          :arrData="['По сотруднику', 'По операции']"
          :key="randomUUID"
        />
      </div>
    </div>

    <div>
      <h4 data-testid="BoardFilters-sortByMOOrAssembly">
        Сортировка по МО/Сборке
      </h4>
      <MiniNavigation
        data-testid="BoardFilters-moOrAssemblyNavigation"
        @unmount="unmountByProductionType"
        :arrData="['Металлообработка', 'Сборка']"
        :default_item="false"
        :key="randomUUID"
      />
    </div>
    <div data-testid="BoardFilters-search" class="search">
      <Search
        data-testid="BoardFilters-searchInput"
        :placeholder="'Поиск по Артиклу и Наименованию'"
        @unmount="unmountSearch"
      />
    </div>

    <ModalWorkingsOperations
      @unmount="unmountWorkingOperation"
      :only-selected="true"
      :key="state.operationModalKey"
      v-if="state.operationModalKey"
      :is_type="state.filterObject.productionWorkType"
      :data-testid="`BoardFilters-modalWorkingsOperations${state.operationModalKey}`"
    />
    <ModalUsersList
      v-if="state.showModalUser"
      @close="state.showModalUser = false"
      :open-modal="state.showModalUser"
      :users-list="[state.filterObject.employeId]"
      :get-one="true"
      @unmount="unmountUserModal"
      :data-testid="`BoardFilters-ModalUsersList${state.keyModalUser}`"
    />
    <ModalShipmentsList
      :key="state.shipmentsModalKey"
      v-if="state.shipmentsModalKey"
      :modelsInclude="props.modelsInclude"
      :showProductName="true"
      :musilti-select="true"
      :showBuyerName="true"
      :byCustomer="state.shipmentsCustomer"
      @unmount-multiselect="data => unmountShipments(OrderTypeEnum.buyer, data)"
      @unmount_set_work="data => unmountShipments(OrderTypeEnum.sclad, data)"
      :data-testid="`BoardFilters-ModalShipmentsList${state.shipmentsModalKey}`"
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
import ModalWorkingsOperations from '@/components/Sclad/ModalWorkingsOperations';
import ModalShipmentsList from '@/components/IssueShipment/ModalShipmentsList';
import { useRoute } from 'vue-router';
import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';
import { useUsersStore } from '@/stores/users';
import {
  DateMethods,
  ModelProductionTask,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { OnlineBoardEnum } from '@/utils/enums';
import { random } from 'lodash';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';

const route = useRoute();
const userStore = useUsersStore();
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
      filterIt: route.params.userIdByProductionTask ? true : false,
      userId: Number(route.params.userIdByProductionTask),
      productionTaskIds: []
    },
    childrenByProductionTaskIds: []
  },
  selectProductionTasks: [],
  shipmentsModalKey: null,
  shipmentsInclude: [],
  shipmentsCustomer: [OrderTypeEnum.sclad, OrderTypeEnum.buyer],
  userInformation: null
});

const randomUUID = () => uuidv4();

const unmountWorkingOperation = oper => {
  state.filterObject.typeOperationId = oper?.id || null;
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
      state.shipmentsCustomer = [OrderTypeEnum.buyer];
      state.shipmentsModalKey = randomUUID();
      break;
    case 3:
      state.shipmentsCustomer = [OrderTypeEnum.sclad];
      state.shipmentsModalKey = randomUUID();
      break;
    case 4:
      state.productionTaskModalKey = random(1, 999);
      break;
    default:
      return emit('unmount', state.filterObject);
  }
};

const unmounEmployeOrOperation = result => {
  state.filterObject.employeId = null;
  state.filterObject.typeOperationId = null;

  if (result === 2) {
    state.keyModalUser = randomUUID();
    state.showModalUser = true;
  } else if (result === 3) state.operationModalKey = randomUUID();
  else emit('unmount', state.filterObject);
};

const unmountByProductionType = result => {
  state.filterObject.productionWorkType = [
    StockOrderType.metall,
    StockOrderType.ass
  ][--result];

  emit('unmount', state.filterObject);
};

const unmountSelectObjects = result => {
  state.filterObject.byParents.productIds = result.products.map(el => el.id);
  state.filterObject.byParents.cbedIds = result.cbeds.map(el => el.id);
  state.filterObject.byParents.detalIds = result.detals.map(el => el.id);

  emit('unmount', state.filterObject);
};

const unmountSearch = str => {
  state.filterObject.searchStr = str.trim();
  emit('unmount', state.filterObject);
};

const unmountShipments = (type: OrderTypeEnum, data) => {
  state.filterObject.byOrder.orderId = data?.length
    ? data.map(shipment => shipment.id)
    : [];
  state.filterObject.byOrder.customer = state.shipmentsCustomer[0] || null;

  emit('unmount', state.filterObject);
};

onMounted(async () => {
  state.userInformation = Number(route.params.userIdByProductionTask)
    ? await userStore.getUserById(Number(route.params.userIdByProductionTask))
    : null;

  emit('unmount', state.filterObject);
});
</script>

<style scoped>
.filter {
  display: flex;
  width: 100%;
  justify-content: space-between;
}
.search {
  width: 500px;
}
</style>
