<template>
  <BasePage
    class="complect-cbed"
    data-testid="CompletCbed"
    data-tour-id="CompletCbed-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Комплектация сборок на план </template>
    <template #default>
      <div class="complect-cbed__content" data-testid="CompletCbed-Content">
        <OrderFilter
          class="complect-cbed__order"
          data-testid="CompletCbed-Content-OrderFilter"
          :selected-ids="staticSelectOrderIds"
          :subtype-entity="[IzdType.cbed]"
          :type-entity="stateTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
          data-tour-id="CompletCbed-Filter-Filtr1-1"
        />
        <ParentFilter
          class="complect-cbed__filter"
          data-testid="CompletCbed-Content-ParentFilter"
          multiple
          :initial-ids="initialParentIds"
          :is-show-detal="false"
          @unmount-select="unmountParent"
          data-tour-id="CompletCbed-Filter-Filtr2-2"
        />
        <div
          class="complect-cbed__table-wrapper"
          data-testid="CompletCbed-Content-Table"
        >
          <div
            class="complect-cbed__chips"
            data-testid="CompletCbed-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>
            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>
          <TableComplect
            class="complect-cbed__table"
            data-testid="CompletCbed-Content-Table-Table"
            :is-error-fetch="stateTable.isErrorFetch"
            :is-loading="stateTable.loader"
            :is-paginating="stateTable.isPaginating"
            :items="stateTable.items"
            :search-value="stateTable.searchString"
            :type="IzdType.cbed"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
            @unmount-sort="unmountChangeSortTh"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { completCbedTour } from './complet-cbed.tour';
import { onMounted } from 'vue';
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import Chip from '@/UI/Chips/Chip.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
const props = defineProps<{
  q?: string;
  parentIds?: string;
  ordersIds?: string;
  type?: 'all' | 'changed';
  orderType?: OrderTypeEnum;
  typeOperationId?: string;
}>();
const initialParentIds = parseInitialParentIds(props.parentIds);
const {
  fetchComplects,
  state: stateTable,
  callPagination,
  unmountParent,
  staticSelectOrderIds,
  unmountChangeSortTh
} = useAssembleComplectTable(IzdType.cbed, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        return await calle(...args);
      };
    }
  },
  filters: {
    byParents: getInitialByParents(props.parentIds),
    q: props.q,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    typeEntity: props.orderType,
    type: props.type
  }
}); // Ввод поискаconst unmountSearch = async (value: string): Promise<void> => {  stateTable.searchString = value;};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateTable.typeEntity = type;};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateTable.typeEntity) {    case OrderTypeEnum.buyer:      stateTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateTable.stockIds = ids;      break;  }};/** * Повторно загружает текущую страницу комплектации сборочных единиц. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchComplects();};onMounted(async () => {  stateTable.loader = true;  await fetchComplects();});const { startThisTour } = useTour('complet-cbed-tour', completCbedTour);
</script>
<style scoped>
.complect-cbed__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}
.complect-cbed__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}
.complect-cbed__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}
.complect-cbed :deep(.select-list-yui-kit__current) {
  width: 400px;
}
:deep(.parent-filter) {
  --width: 400px;
}
.complect-cbed__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  overflow-y: hidden;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px 10px 10px 10px;
  gap: 10px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.complect-cbed__chips {
  display: flex;
  gap: 10px;
}
.complect-cbed__table {
  overflow: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 250px);
}
@media screen and (width < 990px) {
  .complect-cbed__content {
    grid-template-areas: 'order order' 'filter filter' 'table table';
  }
  .complect-cbed__content:has(.order-filter_open) {
    grid-template-areas: 'order filter' 'order filter' 'order table';
  }
}
</style>
<template>
  <BasePage
    class="complect-cbed"
    data-testid="CompletCbed"
    @unmount-support="startCalculatedStartDelayTour"
  >
    <template #title> Комплектация сборок на план </template>
    <template #default>
      <div class="complect-cbed__content" data-testid="CompletCbed-Content">
        <OrderFilter
          class="complect-cbed__order"
          data-testid="CompletCbed-Content-OrderFilter"
          :selected-ids="staticSelectOrderIds"
          :subtype-entity="[IzdType.cbed]"
          :type-entity="stateTable.typeEntity"
          @unmount-select="unmountSelectOrderFilter"
          @unmount-type="unmountChangeTypeOrderFilter"
        />
        <ParentFilter
          class="complect-cbed__filter"
          data-testid="CompletCbed-Content-ParentFilter"
          multiple
          :initial-ids="initialParentIds"
          :is-show-detal="false"
          @unmount-select="unmountParent"
        />
        <div
          class="complect-cbed__table-wrapper"
          data-testid="CompletCbed-Content-Table"
        >
          <div
            class="complect-cbed__chips"
            data-testid="CompletCbed-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-All"
              name="kits"
              type="radio"
              value="all"
            >
              Все наборы
            </Chip>
            <Chip
              v-model="stateTable.type"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-Changed"
              name="kits"
              type="radio"
              value="changed"
              variant="danger"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>
          <TableComplect
            class="complect-cbed__table"
            data-testid="CompletCbed-Content-Table-Table"
            :is-error-fetch="stateTable.isErrorFetch"
            :is-loading="stateTable.loader"
            :is-paginating="stateTable.isPaginating"
            :items="stateTable.items"
            :search-value="stateTable.searchString"
            :type="IzdType.cbed"
            @unmount-refresh="unmountRefresh"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
            @unmount-sort="unmountChangeSortTh"
          />
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { calculatedStartDelayTour } from './calculated-start-delay.tour';
const { startThisTour: startCalculatedStartDelayTour } = useTour(
  'CompletCbed-calculated-start-delay',
  calculatedStartDelayTour
);
import { onMounted } from 'vue';
import { IzdType, OrderTypeEnum } from '@pksep/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import Chip from '@/UI/Chips/Chip.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import TableComplect from '@/components/Sclad/Complect/TableComplect.vue';
import getInitialByParents from '@/utils/filters/get-initial-by-parents';
import parseInitialParentIds from '@/utils/filters/parse-initial-parent-ids';
const props = defineProps<{
  q?: string;
  parentIds?: string;
  ordersIds?: string;
  type?: 'all' | 'changed';
  orderType?: OrderTypeEnum;
  typeOperationId?: string;
}>();
const initialParentIds = parseInitialParentIds(props.parentIds);
const {
  fetchComplects,
  state: stateTable,
  callPagination,
  unmountParent,
  staticSelectOrderIds,
  unmountChangeSortTh
} = useAssembleComplectTable(IzdType.cbed, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        return await calle(...args);
      };
    }
  },
  filters: {
    byParents: getInitialByParents(props.parentIds),
    q: props.q,
    ordersIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    typeEntity: props.orderType,
    type: props.type
  }
}); // Ввод поискаconst unmountSearch = async (value: string): Promise<void> => {  stateTable.searchString = value;};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateTable.typeEntity = type;};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateTable.typeEntity) {    case OrderTypeEnum.buyer:      stateTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateTable.stockIds = ids;      break;  }};/** * Повторно загружает текущую страницу комплектации сборочных единиц. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchComplects();};onMounted(async () => {  stateTable.loader = true;  await fetchComplects();});
</script>
<style scoped>
.complect-cbed__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}
.complect-cbed__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}
.complect-cbed__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}
.complect-cbed :deep(.select-list-yui-kit__current) {
  width: 400px;
}
:deep(.parent-filter) {
  --width: 400px;
}
.complect-cbed__table-wrapper {
  width: 100%;
  display: grid;
  align-content: start;
  overflow-y: hidden;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px 10px 10px 10px;
  gap: 10px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.complect-cbed__chips {
  display: flex;
  gap: 10px;
}
.complect-cbed__table {
  overflow: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 250px);
}
@media screen and (width < 990px) {
  .complect-cbed__content {
    grid-template-areas: 'order order' 'filter filter' 'table table';
  }
  .complect-cbed__content:has(.order-filter_open) {
    grid-template-areas: 'order filter' 'order filter' 'order table';
  }
}
</style>
