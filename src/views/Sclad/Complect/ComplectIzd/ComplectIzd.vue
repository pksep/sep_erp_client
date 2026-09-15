<template>
  <BasePage
    class="complect-idz"
    data-testid="CompletIzd"
    data-tour-id="ComplectIzd-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Комплектация изделий на план </template>
    <template #default>
      <div class="complect-idz__content" data-testid="CompletIzd-Content">
        <OrderFilter
          class="complect-idz__order"
          data-testid="CompletIzd-Content-OrderFilter"
          :selected-ids="staticSelectOrderIds"
          :subtype-entity="[IzdType.product]"
          :type-entity="stateTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
          data-tour-id="ComplectIzd-Filter-Filtr1-1"
        />
        <div
          class="complect-idz__table-wrapper"
          data-testid="CompletIzd-Content-Table"
        >
          <div
            class="complect-idz__chips"
            data-testid="CompletIzd-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>
            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>
          <div class="complect-idz__table-overflow">
            <TableComplect
              class="complect-idz__table"
              data-testid="CompletIzd-Content-Table-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPaginating"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              :type="IzdType.product"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-sort="unmountChangeSortTh"
            />
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { complectIzdTour } from './complect-izd.tour';
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import { onMounted } from 'vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import Chip from '@/UI/Chips/Chip.vue';
const props = defineProps<{
  q?: string;
  ordersIds?: string;
  type?: 'all' | 'changed';
  orderType?: OrderTypeEnum;
  typeOperationId?: string;
}>();
const {
  fetchComplects,
  state: stateTable,
  callPagination,
  staticSelectOrderIds,
  unmountChangeSortTh
} = useAssembleComplectTable(IzdType.product, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        return await calle(...args);
      };
    }
  },
  filters: {
    q: props.q,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    typeEntity: props.orderType,
    type: props.type
  }
}); // Ввод поискаconst unmountSearch = async (value: string): Promise<void> => {  stateTable.searchString = value;};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateTable.typeEntity = type;};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateTable.typeEntity) {    case OrderTypeEnum.buyer:      stateTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateTable.stockIds = ids;      break;  }};/** * Повторно загружает текущую страницу комплектации изделий. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchComplects();};onMounted(async () => {  stateTable.loader = true;  await fetchComplects();});const { startThisTour } = useTour('complect-izd-tour', complectIzdTour);
</script>
<style scoped>
.complect-idz__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}
.complect-idz__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}
.complect-idz__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}
.complect-idz :deep(.select-list-yui-kit__current) {
  width: 400px;
}
:deep(.parent-filter) {
  --width: 400px;
}
.complect-idz__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px;
  gap: 10px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.complect-idz__table-overflow {
  overflow: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scrollbar-width: none; /* Firefox */
}
.complect-idz__table-overflow::-webkit-scrollbar {
  display: none;
}
.complect-idz__chips {
  display: flex;
  gap: 10px;
}
.complect-idz__table {
  height: calc(100vh - 310px);
}
</style>
<template>
  <BasePage
    class="complect-idz"
    data-testid="CompletIzd"
    @unmount-support="startCalculatedStartDelayTour"
  >
    <template #title> Комплектация изделий на план </template>
    <template #default>
      <div class="complect-idz__content" data-testid="CompletIzd-Content">
        <OrderFilter
          class="complect-idz__order"
          data-testid="CompletIzd-Content-OrderFilter"
          :selected-ids="staticSelectOrderIds"
          :subtype-entity="[IzdType.product]"
          :type-entity="stateTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />
        <div
          class="complect-idz__table-wrapper"
          data-testid="CompletIzd-Content-Table"
        >
          <div
            class="complect-idz__chips"
            data-testid="CompletIzd-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>
            <Chip
              v-model="stateTable.type"
              class="complect-idz__chip"
              data-testid="CompletIzd-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>
          <div class="complect-idz__table-overflow">
            <TableComplect
              class="complect-idz__table"
              data-testid="CompletIzd-Content-Table-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPaginating"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              :type="IzdType.product"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-sort="unmountChangeSortTh"
            />
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { calculatedStartDelayTour } from './calculated-start-delay.tour';
const { startThisTour: startCalculatedStartDelayTour } = useTour(
  'ComplectIzd-calculated-start-delay',
  calculatedStartDelayTour
);
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import { onMounted } from 'vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import Chip from '@/UI/Chips/Chip.vue';
const props = defineProps<{
  q?: string;
  ordersIds?: string;
  type?: 'all' | 'changed';
  orderType?: OrderTypeEnum;
  typeOperationId?: string;
}>();
const {
  fetchComplects,
  state: stateTable,
  callPagination,
  staticSelectOrderIds,
  unmountChangeSortTh
} = useAssembleComplectTable(IzdType.product, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        return await calle(...args);
      };
    }
  },
  filters: {
    q: props.q,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    typeEntity: props.orderType,
    type: props.type
  }
}); // Ввод поискаconst unmountSearch = async (value: string): Promise<void> => {  stateTable.searchString = value;};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateTable.typeEntity = type;};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateTable.typeEntity) {    case OrderTypeEnum.buyer:      stateTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateTable.stockIds = ids;      break;  }};/** * Повторно загружает текущую страницу комплектации изделий. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchComplects();};onMounted(async () => {  stateTable.loader = true;  await fetchComplects();});
</script>
<style scoped>
.complect-idz__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}
.complect-idz__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}
.complect-idz__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}
.complect-idz :deep(.select-list-yui-kit__current) {
  width: 400px;
}
:deep(.parent-filter) {
  --width: 400px;
}
.complect-idz__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px;
  gap: 10px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.complect-idz__table-overflow {
  overflow: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scrollbar-width: none; /* Firefox */
}
.complect-idz__table-overflow::-webkit-scrollbar {
  display: none;
}
.complect-idz__chips {
  display: flex;
  gap: 10px;
}
.complect-idz__table {
  height: calc(100vh - 310px);
}
</style>
