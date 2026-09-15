<template>
  <BasePage
    id="order-complect"
    class="order-complect"
    data-tour-id="OrderComplit-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $t('sclad.shipped') }} </template>
    <template #default>
      <main class="order-complect__main">
        <YCalendar
          class="order-complect__calendar"
          is-range
          :range
          @change="handleRange"
        />
        <div class="order-complect__content">
          <div class="order-complect__table-wrapper">
            <OrderComplitTable
              class="order-complect__table"
              :is-error-fetch="stateOrderComplitTable.isErrorFetch"
              :is-loading="stateOrderComplitTable.loader"
              :is-paginating="stateOrderComplitTable.isPaginating"
              :search-value="stateOrderComplitTable.searchString"
              :sh-complits="stateOrderComplitTable.items"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>
          <YButton
            class="order-complect__button"
            size="small"
            @click="printOrder"
            data-tour-id="OrderComplit-Button-Pechat-1"
          >
            <template #left-icon>
              <YIcon
                class="order-complect__icon"
                height="16"
                name="printer"
                width="16"
              />
            </template>
            <template #default> Печать </template>
          </YButton>
        </div>
      </main>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { orderComplitTour } from './order-complit.tour';import { onMounted, onUnmounted } from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import OrderComplitTable from '@/components/Sclad/OrderCompit/OrderComplitTable.vue';import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;}>();const {  fetchShComplitPagination,  callPagination,  clearPagination,  range,  handleRange,  state: stateOrderComplitTable,  printOrder,  unmountSearch} = useOrderComplitTable({  decorators: {    fetch: calle => {      return async (...args) => {        return await calle(...args);      };    }  },  filters: {    q: props.q,    range: {      start: props.rangeStart ? new Date(props.rangeStart) : null,      end: props.rangeEnd ? new Date(props.rangeEnd) : null    }  }});/** * Загружает отгрузки с текущими параметрами таблицы. */const updateData = async (): Promise<void> => {  // Выполняем запрос с сохраненными фильтрами и страницей.  await fetchShComplitPagination();};/** * Повторно загружает текущую страницу отгрузок после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateOrderComplitTable.loader = true;  // Повторяем запрос с сохраненными фильтрами и текущей страницей.  await updateData();};onMounted(async () => {  stateOrderComplitTable.loader = true;  await updateData();});onUnmounted(() => {  clearPagination();});const { startThisTour } = useTour('order-complit-tour', orderComplitTour);
</script>
<style scoped>
.order-complect__main,
.order-complect__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.order-complect__content {
  max-width: 1430px;
}
.order-complect__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.order-complect__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}
.order-complect__table {
  height: calc(100vh - 290px);
}
:deep(.order-complect__calendar button button) {
  min-height: auto;
  padding: 0;
}
button.order-complect__button {
  align-self: flex-end;
  padding: 8px 11.5px;
  height: 40px;
}
</style>
<template>
  <BasePage id="order-complect" class="order-complect">
    <template #title> {{ $t('sclad.shipped') }} </template>
    <template #default>
      <main class="order-complect__main">
        <YCalendar
          class="order-complect__calendar"
          is-range
          :range
          @change="handleRange"
        />
        <div class="order-complect__content">
          <div class="order-complect__table-wrapper">
            <OrderComplitTable
              class="order-complect__table"
              :is-error-fetch="stateOrderComplitTable.isErrorFetch"
              :is-loading="stateOrderComplitTable.loader"
              :is-paginating="stateOrderComplitTable.isPaginating"
              :search-value="stateOrderComplitTable.searchString"
              :selected-columns="selectedExcelColumns"
              :sh-complits="stateOrderComplitTable.items"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
            />
          </div>
          <div class="order-complect__buttons">
            <TableExcelExportControl
              class="order-complect__button"
              data-testid="OrderComplit-ExcelExport"
              side-panel-target=".order-complect__table-wrapper"
              side-panel
              :column-definitions="ShippedOrderExcelExportColumnDefinitions"
              :create-request="createExcelExportRequest"
              :disabled="
                stateOrderComplitTable.loader ||
                stateOrderComplitTable.isErrorFetch
              "
              @selection-change="selectedExcelColumns = $event"
            />
          </div>
        </div>
      </main>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import OrderComplitTable from '@/components/Sclad/OrderCompit/OrderComplitTable.vue';import useOrderComplitTable from '@/components/Sclad/OrderCompit/extensions/use-order-complit-table';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import {  ExcelExportReportType,  ShippedOrderExcelExportColumnDefinitions,  type CreateShippedOrderExcelExport} from '@pksep/zod-shared';import { getTimeForRequest } from '@/utils/date/default-date';const selectedExcelColumns = ref<Set<string>>(new Set());const props = defineProps<{  q?: string;  rangeStart?: string | null;  rangeEnd?: string | null;}>();const {  fetchShComplitPagination,  callPagination,  clearPagination,  range,  handleRange,  state: stateOrderComplitTable,  unmountSearch} = useOrderComplitTable({  decorators: {    fetch: calle => {      return async (...args) => {        return await calle(...args);      };    }  },  filters: {    q: props.q,    range: {      start: props.rangeStart ? new Date(props.rangeStart) : null,      end: props.rangeEnd ? new Date(props.rangeEnd) : null    }  }});/** Выгружает все отгрузки выбранного периода с текущим поиском. */const createExcelExportRequest = (  columns: string[]): CreateShippedOrderExcelExport => {  // Номер страницы не передаём: сервер последовательно прочитает всю выборку.  return {    reportType: ExcelExportReportType.shippedOrderList,    columns: columns as CreateShippedOrderExcelExport['columns'],    filters: {      searchString: stateOrderComplitTable.searchString,      dateRange: getTimeForRequest(range.value)    }  };};/** Загружает отгрузки с текущими параметрами таблицы. */const updateData = async (): Promise<void> => {  // Выполняем запрос с сохраненными фильтрами и страницей.  await fetchShComplitPagination();};/** * Повторно загружает текущую страницу отгрузок после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateOrderComplitTable.loader = true;  // Повторяем запрос с сохраненными фильтрами и текущей страницей.  await updateData();};onMounted(async () => {  stateOrderComplitTable.loader = true;  await updateData();});onUnmounted(() => {  clearPagination();});
</script>
<style scoped>
.order-complect__main,
.order-complect__content {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.order-complect__table-wrapper {
  padding: 12px;
  border-radius: 10px;
  background-color: var(--surface-overlay);
}
.order-complect__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}
.order-complect__table {
  height: calc(100vh - 290px);
}
:deep(.order-complect__calendar button button) {
  min-height: auto;
  padding: 0;
}
.order-complect__button {
  align-self: flex-end;
}
:deep(button.order-complect__button) {
  padding: 8px 11.5px;
  height: 40px;
} /* Панель занимает высоту таблицы и действий, не меняя верхние фильтры. */
.order-complect__content {
  position: relative;
  min-width: 0;
}
.order-complect__table-wrapper,
.order-complect__buttons {
  min-width: 0;
}
.order-complect__buttons {
  display: flex;
  justify-content: flex-end;
}
:global(
    .order-complect__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.order-complect__table-wrapper, .order-complect__buttons)
  ) {
  margin-right: 322px;
  min-width: 0;
  width: auto;
}
</style>
