<template>
  <BasePage
    class="order-to-way"
    data-testid="OrderToWay"
    data-tour-id="OrderToWay-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $t('sclad.transit') }} </template>
    <template #default>
      <div class="order-to-way__main" data-testid="OrderToWay-Main">
        <YTooltip
          data-testid="OrderToWay-Main-Tooltip"
          hint="Дата создания"
          position="top-center"
        >
          <YCalendar
            class="order-to-way__calendar"
            data-testid="OrderToWay-Main-Tooltip-Calendar"
            is-range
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
              :default-value="selecteSwitchLabel"
              :disabled="isDiabledFilter"
              :items="switchType"
              @change="unmountSwitch"
            />
            <OrderToWayTable
              ref="table"
              class="order-to-way__table"
              data-testid="OrderToWay-Main-Content-TableWrapper-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPagination"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelect"
            />
          </div>
          <YButton
            class="order-to-way__button"
            data-testid="OrderToWay-Main-Content-Button"
            size="small"
            :disabled="!isCanPrint"
            @click="handlePrint"
            data-tour-id="OrderToWay-Button-Pechat-1"
          >
            <template #default>Печать</template>
            <template #left-icon>
              <YIcon
                class="order-to-way__icon"
                data-testid="OrderToWay-Main-Content-Button-Icon"
                heihgt="16"
                name="printer"
                width="16"
              />
            </template>
          </YButton>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { orderToWayTour } from './order-to-way.tour';import {  reactive,  onMounted,  computed,  useTemplateRef,  onUnmounted} from 'vue';import { useStockOrderStore } from '@/stores/stock-order';import BasePage from '@/components/BasePage/BasePage.vue';import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';import { ModelStockOrder } from '@pksep/zod-shared';import { IOrderToWayTableOrder } from '@/components/Sclad/OrderToWay/interface';const stockOrderStore = useStockOrderStore();const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;  type?: string;}>();const {  fetchOrderToWay,  callPagination,  range,  handleRange,  clearPagination,  printOrders,  unmountSearch,  switchType,  unmountSwitch,  selecteSwitchLabel,  state: stateTable} = useOrderToWayTable({  decorators: {    fetch: calle => {      return async (...args) => {        try {          const res = await calle(...args);          table.value?.resetSelect();          return res;        } finally {          stateTable.loader = false;        }      };    },    clearPagination: calle => {      return () => {        state.selectedIds = [];        table?.value?.resetSelect();        calle();      };    }  },  filters: {    q: props.q,    rangeStart: props.rangeStart      ? new Date(props.rangeStart)      : props.rangeStart === null        ? null        : undefined,    rangeEnd: props.rangeEnd      ? new Date(props.rangeEnd)      : props.rangeEnd === null        ? null        : undefined,    type: props.type ? Number(props.type) : undefined  }});const getStockOrders = computed<ModelStockOrder[]>(  () => stockOrderStore.getStockOrders);const isCanPrint = computed<boolean>(() => state.selectedIds.length !== 0);const isDiabledFilter = computed(  () => stateTable.loader || stateTable.isPagination);const state = reactive<{  selectedIds: number[];  orders: IOrderToWayTableOrder[];}>({  selectedIds: [],  orders: []});const table = useTemplateRef<InstanceType<typeof OrderToWayTable>>('table');const unmountSelect = (ids: number[]): void => {  state.selectedIds = ids;};const handlePrint = (): void => {  const orders = getStockOrders.value.filter(order =>    state.selectedIds.includes(order.id)  );  printOrders(orders);};const updateData = async () => {  await fetchOrderToWay();};/** * Повторно загружает текущую страницу заказов в пути после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами и текущей страницей.  await fetchOrderToWay();};onMounted(async () => {  stateTable.loader = true;  await updateData();});onUnmounted(() => {  clearPagination();});const { startThisTour } = useTour('order-to-way-tour', orderToWayTour);
</script>
<style scoped>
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
  background-color: var(--surface-overlay);
}
.order-to-way__table {
  height: calc(100vh - 336px);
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
<template>
  <BasePage class="order-to-way" data-testid="OrderToWay">
    <template #title> {{ $t('sclad.transit') }} </template>
    <template #default>
      <div class="order-to-way__main" data-testid="OrderToWay-Main">
        <YTooltip
          data-testid="OrderToWay-Main-Tooltip"
          hint="Дата создания"
          position="top-center"
        >
          <YCalendar
            class="order-to-way__calendar"
            data-testid="OrderToWay-Main-Tooltip-Calendar"
            is-range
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
              :default-value="selecteSwitchLabel"
              :disabled="isDiabledFilter"
              :items="switchType"
              @change="unmountSwitch"
            />
            <OrderToWayTable
              ref="table"
              class="order-to-way__table"
              data-testid="OrderToWay-Main-Content-TableWrapper-Table"
              :is-error-fetch="stateTable.isErrorFetch"
              :is-loading="stateTable.loader"
              :is-paginating="stateTable.isPagination"
              :items="stateTable.items"
              :search-value="stateTable.searchString"
              :selected-columns="selectedExcelColumns"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelect"
            />
          </div>
          <div class="order-to-way__buttons">
            <TableExcelExportControl
              class="order-to-way__button"
              data-testid="OrderToWay-ExcelExport"
              side-panel-target=".order-to-way__table-wrapper"
              side-panel
              :column-definitions="OrderToWayExcelExportColumnDefinitions"
              :create-request="createExcelExportRequest"
              :disabled="stateTable.loader || stateTable.isErrorFetch"
              @selection-change="selectedExcelColumns = $event"
            />
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import {  ref,  reactive,  onMounted,  computed,  useTemplateRef,  onUnmounted} from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import OrderToWayTable from '@/components/Sclad/OrderToWay/OrderToWayTable.vue';import useOrderToWayTable from '@/components/Sclad/OrderToWay/extensions/use-order-to-way-table';import {  ExcelExportReportType,  OrderToWayExcelExportColumnDefinitions,  type CreateOrderToWayExcelExport} from '@pksep/zod-shared';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import { getTimeForRequest } from '@/utils/date/default-date';import { IOrderToWayTableOrder } from '@/components/Sclad/OrderToWay/interface';const selectedExcelColumns = ref<Set<string>>(new Set());const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;  type?: string;}>();const {  fetchOrderToWay,  callPagination,  range,  handleRange,  clearPagination,  unmountSearch,  switchType,  unmountSwitch,  selecteSwitchLabel,  state: stateTable} = useOrderToWayTable({  decorators: {    fetch: calle => {      return async (...args) => {        try {          const res = await calle(...args);          table.value?.resetSelect();          return res;        } finally {          stateTable.loader = false;        }      };    },    clearPagination: calle => {      return () => {        state.selectedIds = [];        table?.value?.resetSelect();        calle();      };    }  },  filters: {    q: props.q,    rangeStart: props.rangeStart      ? new Date(props.rangeStart)      : props.rangeStart === null        ? null        : undefined,    rangeEnd: props.rangeEnd      ? new Date(props.rangeEnd)      : props.rangeEnd === null        ? null        : undefined,    type: props.type ? Number(props.type) : undefined  }});const isDiabledFilter = computed(  () => stateTable.loader || stateTable.isPagination);const state = reactive<{  selectedIds: number[];  orders: IOrderToWayTableOrder[];}>({  selectedIds: [],  orders: []});const table = useTemplateRef<InstanceType<typeof OrderToWayTable>>('table');const unmountSelect = (ids: number[]): void => {  state.selectedIds = ids;};/** Выгружает отмеченные заказы, а без отметок — всю отфильтрованную выборку. */const createExcelExportRequest = (  columns: string[]): CreateOrderToWayExcelExport => {  // Передаём только идентификаторы; строки и порядок сервер получает штатным запросом.  return {    reportType: ExcelExportReportType.orderToWayList,    columns: columns as CreateOrderToWayExcelExport['columns'],    filters: {      searchString: stateTable.searchString,      dateRange: getTimeForRequest(range.value),      type: stateTable.type as CreateOrderToWayExcelExport['filters']['type'],      selectedIds: [...state.selectedIds]    }  };};const updateData = async () => {  await fetchOrderToWay();};/** * Повторно загружает текущую страницу заказов в пути после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateTable.loader = true;  // Повторяем запрос с сохраненными фильтрами и текущей страницей.  await fetchOrderToWay();};onMounted(async () => {  stateTable.loader = true;  await updateData();});onUnmounted(() => {  clearPagination();});
</script>
<style scoped>
.order-to-way__content,
.order-to-way__main,
.order-to-way__table-wrapper {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.order-to-way__content {
  --warehouse-table-max-width: 1220px;
  max-width: var(--warehouse-table-max-width);
} /* Сначала занимаем свободное место справа, сужаем таблицу только при его нехватке. */
:global(
    .order-to-way__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  max-width: calc(var(--warehouse-table-max-width) + 322px);
}
.order-to-way__table-wrapper {
  padding: 12px;
  background-color: var(--surface-overlay);
}
.order-to-way__table {
  height: calc(100vh - 336px);
  border-radius: 10px;
}
.order-to-way__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 1px 12px 12px;
}
.order-to-way__button {
  align-self: flex-end;
}
:deep(button.order-to-way__button) {
  padding: 8px 10px;
}
:deep(.order-to-way__calendar button.small) {
  padding: 0;
  min-height: auto;
}
.order-to-way__switch {
  align-self: flex-start;
} /* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.order-to-way__content {
  position: relative;
  min-width: 0;
}
.order-to-way__table-wrapper,
.order-to-way__buttons {
  min-width: 0;
}
.order-to-way__buttons {
  display: flex;
  justify-content: flex-end;
}
:global(
    .order-to-way__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.order-to-way__table-wrapper, .order-to-way__buttons)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}
</style>
