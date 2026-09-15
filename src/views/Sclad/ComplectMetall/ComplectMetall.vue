<template>
  <BasePage
    class="complect-metall"
    data-testid="CuttingMetall"
    data-tour-id="ComplectMetall-Main"
    @unmount-support="startThisTour"
  >
    <template #title> Комплектация Металлообработки </template>
    <template #default>
      <div
        id="metalloworking-operation"
        class="complect-metalloworking"
        :data-testid="`${props.dataTestid}-TableOperationBody`"
      >
        <div
          class="complect-metalloworking__content"
          :data-testid="`${props.dataTestid}-Content`"
        >
          <OrderFilter
            class="complect-metalloworking__order-filter"
            :data-testid="`${props.dataTestid}-OrderFilter`"
            :selected-ids="staticOrderIds"
            :subtype-entity="[IzdType.detal]"
            :type-entity="stateOperations.orderTypeEntity"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
            data-tour-id="ComplectMetall-Filter-Filtr1-1"
          />
          <div
            class="complect-metalloworking__filters"
            :data-testid="`${props.dataTestid}-Filters`"
          >
            <ParentFilter
              class="complect-metalloworking__parent-filter"
              multiple
              :data-testid="`${props.dataTestid}-ParentFilter`"
              :initial-ids="stateOperations.initialParentIds"
              @unmount-select="unmountChangePrantData"
              data-tour-id="ComplectMetall-Filter-Filtr2-2"
            />
            <FilterType
              v-model="stateOperations.status"
              class="complect-metalloworking__filter-type"
              title="Статус:"
              show-clear-button
              :data-testid="`${props.dataTestid}-FilterType`"
              :multiply="false"
              :options="stateOperations.typeOptions"
              data-tour-id="ComplectMetall-Filter-Status-3"
            />
          </div>
          <div
            class="complect-metalloworking__table-wrapper"
            :data-testid="`${props.dataTestid}-TableWrapper`"
          >
            <ComplectMetalloworkingTable
              class="complect-metalloworking__table"
              :data-testid="`${props.dataTestid}-TableOperation`"
              :is-error-fetch="stateOperations.isErrorFetch"
              :is-loading="stateOperations.loader"
              :is-paginating="stateOperations.isPaginating"
              :items="stateOperations.items"
              :search-value="stateOperations.searchString"
              :selected-columns="stateOperations.selectedColumns"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-sort="unmountChangeSortTh"
            />
          </div>
          <div
            class="complect-metalloworking__buttons no-print"
            :data-testid="`${props.dataTestid}-Buttons`"
          >
            <YTooltip
              class="complect-metalloworking__tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :data-testid="`${props.dataTestid}-Tooltip`"
              :is-can-show="state.isShowColumnsSelect"
            >
              <YButton
                class="complect-metalloworking__button"
                size="small"
                :data-testid="`${props.dataTestid}-Button-Columns`"
                :disabled="state.isShowColumnsSelect"
                @click="handleClickShowColumnsSelect"
                data-tour-id="ComplectMetall-Button-StolbcyDlyaPechati-1"
              >
                <template #left-icon>
                  <YIcon
                    class="complect-metalloworking__icon"
                    height="16"
                    name="printer"
                    width="16"
                    :data-testid="`${props.dataTestid}-Icon-Printer`"
                  />
                </template>
                <template #default> Столбцы для печати </template>
              </YButton>
            </YTooltip>
            <YButton
              class="complect-metalloworking__button"
              size="small"
              disabled
              :data-testid="`${props.dataTestid}-Button-Export`"
              data-tour-id="ComplectMetall-Button-EksportVExcel-2"
            >
              Экспорт в EXCEL
            </YButton>
            <YButton
              class="complect-metalloworking__button"
              size="small"
              disabled
              :data-testid="`${props.dataTestid}-Button-Request`"
              data-tour-id="ComplectMetall-Button-SformirovatZayavku-3"
            >
              Сформировать заявку
            </YButton>
          </div>
          <ShiftTransition>
            <ExportTable
              v-if="state.isShowColumnsSelect"
              class="complect-metalloworking__select-сolumn no-print"
              translation-prefix="operation"
              :columns="stateOperations.optionsSelectedColumns"
              :data-testid="`${props.dataTestid}-ExportTable`"
              @unmount-cancel="unmountCloseSelectColumn"
              @unmount-print="unmountPrint"
              @unmount-select="unmountSelectColumns"
            />
          </ShiftTransition>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { complectMetallTour } from './complect-metall.tour';import { computed, onMounted, reactive, watch } from 'vue';import { useOperationStore } from '@/stores/operation';import BasePage from '@/components/BasePage/BasePage.vue';import { IMetalloworkingTableOperationBodyProps } from '@/components/Metalloworking/interfaces/interfaces';import ExportTable from '@/UI/ExportTable/ExportTable.vue';import FilterType from '@/UI/Filters/FilterType.vue';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import ParentFilter from '@/UI/ParentFilter.vue';import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';import { IzdType } from '@pksep/zod-shared';import ComplectMetalloworkingTable from '@/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue';import useComplectMetalloworkingTable from '@/components/Sclad/ComplectMetalloworking/extensions/use-complect-metalloworking-table';defineOptions({  name: 'TableOperationBody'});const operationStore = useOperationStore();const props = defineProps<IMetalloworkingTableOperationBodyProps>();const {  fetchOperations,  state: stateOperations,  staticOrderIds,  clearPagination,  callPagination,  unmountChangePrantData,  unmountChangeTypeOrderFilter,  unmountSelectOrderFilter,  unmountSelectColumns,  unmountChangeSortTh,  unmountPrint,  unmountSearch,  setPath} = useComplectMetalloworkingTable(() => state.typeOperationId, {  decorators: {    fetch: calle => {      return async () => {        return await calle();      };    }  },  filters: {    q: props.q,    status: props.status,    parentIds: props.parentIds,    ordersIds: props.ordersIds      ? Array.isArray(props.ordersIds)        ? props.ordersIds.map(order => Number(order))        : [Number(props.ordersIds)]      : undefined,    orderType: props.orderType as any  }});const state = reactive<{  isShowColumnsSelect: boolean;  typeOperationId: number | null;}>({  isShowColumnsSelect: false,  typeOperationId: null});const getTypeOperations = computed(() => operationStore.getTypeOperations);const unmountCloseSelectColumn = (): void => {  state.isShowColumnsSelect = false;  stateOperations.selectedColumns = new Set();};const handleClickShowColumnsSelect = (): void => {  state.isShowColumnsSelect = true;};/** * Повторно загружает текущую страницу комплектации металлообработки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateOperations.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchOperations();};const init = async (): Promise<void> => {  clearPagination();  stateOperations.loader = true;  if (state.typeOperationId) await fetchOperations();};watch(  () => stateOperations.status,  () => {    setPath();  });onMounted(async () => {  await operationStore.getAllTypeOperations();  for (const item of getTypeOperations.value) {    if (item.name === 'Комплектация металлобработки') {      state.typeOperationId = item.id;      break;    }  }  init();});const { startThisTour } = useTour('complect-metall-tour', complectMetallTour);
</script>
<style scoped>
.complect-metalloworking {
  display: grid;
  gap: 15px;
}
.complect-metalloworking__content {
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 400px minmax(100px, 1fr) auto;
  grid-template-rows: minmax(44px, auto) auto;
  grid-template-areas: 'order filter filter' 'table table table' 'buttons buttons buttons';
  align-items: start;
}
.complect-metalloworking__content:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table table' 'order buttons buttons';
}
.complect-metalloworking__content:has(.export-table) {
  grid-template-areas: 'order filter columns' 'table table columns' 'buttons buttons columns';
}
.complect-metalloworking__content:has(
    .order-filter_open
  ).complect-metalloworking__content:has(.export-table) {
  grid-template-areas: 'order filter columns' 'order table columns' 'order buttons columns';
}
.complect-metalloworking__order-filter {
  padding: 9px 0;
  --order-filter-table-height: var(
    --operation-order-filter-table-height,
    calc(100vh - 333px)
  );
  grid-area: order;
}
.complect-metalloworking__filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  grid-area: filter;
}
.complect-metalloworking__table-wrapper {
  height: calc(100vh - 280px);
  padding: 10px;
  border-radius: 5px;
  background-color: var(--surface-overlay);
  grid-area: table;
  scrollbar-width: none;
}
.complect-metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}
.complect-metalloworking__table {
  height: calc(100vh - 310px);
}
.complect-metalloworking__select-сolumn {
  --export-table-offset: 365px;
  max-width: 312px;
  grid-area: columns;
}
.complect-metalloworking__buttons {
  grid-area: buttons;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
:deep(.parent-filter) {
  --width: 400px;
}
@media screen and (width < 1280px) {
  .complect-metalloworking__content {
    grid-template-areas: 'order order order' 'filter filter filter' 'table table table' 'buttons buttons buttons';
  }
  .complect-metalloworking__content:has(.order-filter_open) {
    grid-template-areas: 'order order order' 'order filter filter' 'order table table' 'order buttons buttons';
  }
  .complect-metalloworking__content:has(.export-table) {
    grid-template-areas: 'order order columns' 'filter filter columns' 'table table columns' 'buttons buttons columns';
  }
  .complect-metalloworking__content:has(.order-filter_open) {
    & .complect-metalloworking__content:has(.export-table) {
      grid-template-areas: 'order order order' 'order filter filter' 'order table columns' 'order buttons columns';
    }
    & .complect-metalloworking__select-сolumn {
      margin-top: 113px;
    }
  }
}
</style>
<template>
  <BasePage
    class="complect-metall"
    data-testid="CuttingMetall"
    @unmount-support="startCalculatedStartDelayTour"
  >
    <template #title> Комплектация Металлообработки </template>
    <template #default>
      <div
        id="metalloworking-operation"
        class="complect-metalloworking"
        :data-testid="`${props.dataTestid}-TableOperationBody`"
      >
        <div
          class="complect-metalloworking__content"
          :data-testid="`${props.dataTestid}-Content`"
        >
          <OrderFilter
            class="complect-metalloworking__order-filter"
            :data-testid="`${props.dataTestid}-OrderFilter`"
            :selected-ids="staticOrderIds"
            :subtype-entity="[IzdType.detal]"
            :type-entity="stateOperations.orderTypeEntity"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />
          <div
            class="complect-metalloworking__filters"
            :data-testid="`${props.dataTestid}-Filters`"
          >
            <ParentFilter
              class="complect-metalloworking__parent-filter"
              multiple
              :data-testid="`${props.dataTestid}-ParentFilter`"
              :initial-ids="stateOperations.initialParentIds"
              @unmount-select="unmountChangePrantData"
            />
            <FilterType
              v-model="stateOperations.status"
              class="complect-metalloworking__filter-type"
              title="Статус:"
              show-clear-button
              :data-testid="`${props.dataTestid}-FilterType`"
              :multiply="false"
              :options="stateOperations.typeOptions"
            />
          </div>
          <div
            class="complect-metalloworking__table-wrapper"
            :data-testid="`${props.dataTestid}-TableWrapper`"
          >
            <ComplectMetalloworkingTable
              class="complect-metalloworking__table"
              :data-testid="`${props.dataTestid}-TableOperation`"
              :is-error-fetch="stateOperations.isErrorFetch"
              :is-loading="stateOperations.loader"
              :is-paginating="stateOperations.isPaginating"
              :items="stateOperations.items"
              :search-value="stateOperations.searchString"
              :selected-columns="stateOperations.selectedColumns"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="callPagination"
              @unmount-search="unmountSearch"
              @unmount-sort="unmountChangeSortTh"
            />
          </div>
          <div
            class="complect-metalloworking__buttons no-print"
            :data-testid="`${props.dataTestid}-Buttons`"
          >
            <TableExcelExportControl
              class="complect-metalloworking__button"
              disabled-reason="Дождитесь загрузки операции комплектации"
              side-panel-target=".complect-metalloworking__table-wrapper"
              side-panel
              :column-definitions="
                MetalloworkingComplectationExcelExportColumnDefinitions
              "
              :create-request="createExcelExportRequest"
              :data-testid="`${props.dataTestid}-ExcelExport`"
              :disabled="stateOperations.loader || !state.typeOperationId"
              @selection-change="handleExcelColumnSelection"
            />
            <YButton
              class="complect-metalloworking__button"
              size="small"
              disabled
              :data-testid="`${props.dataTestid}-Button-Request`"
            >
              Сформировать заявку
            </YButton>
          </div>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { calculatedStartDelayTour } from './calculated-start-delay.tour';const { startThisTour: startCalculatedStartDelayTour } = useTour(  'ComplectMetall-calculated-start-delay',  calculatedStartDelayTour);import { computed, onMounted, reactive, watch } from 'vue';import { useOperationStore } from '@/stores/operation';import BasePage from '@/components/BasePage/BasePage.vue';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import { IMetalloworkingTableOperationBodyProps } from '@/components/Metalloworking/interfaces/interfaces';import FilterType from '@/UI/Filters/FilterType.vue';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import ParentFilter from '@/UI/ParentFilter.vue';import {  CreateMetalloworkingComplectationExcelExportDtoZodType,  ExcelExportReportType,  IzdType,  MetalloworkingComplectationExcelExportColumn,  MetalloworkingComplectationExcelExportColumnDefinitions} from '@pksep/zod-shared';import ComplectMetalloworkingTable from '@/components/Sclad/ComplectMetalloworking/ComplectMetalloworkingTable.vue';import useComplectMetalloworkingTable from '@/components/Sclad/ComplectMetalloworking/extensions/use-complect-metalloworking-table';import type { IComplectMetallTableOperationItem } from '@/components/Sclad/ComplectMetalloworking/interface';defineOptions({  name: 'TableOperationBody'});const operationStore = useOperationStore();const props = defineProps<IMetalloworkingTableOperationBodyProps>();const {  fetchOperations,  getExcelExportFilters,  state: stateOperations,  staticOrderIds,  clearPagination,  callPagination,  unmountChangePrantData,  unmountChangeTypeOrderFilter,  unmountSelectOrderFilter,  unmountSelectColumns,  unmountChangeSortTh,  unmountSearch,  setPath} = useComplectMetalloworkingTable(() => state.typeOperationId, {  decorators: {    fetch: calle => {      return async () => {        return await calle();      };    }  },  filters: {    q: props.q,    status: props.status,    parentIds: props.parentIds,    ordersIds: props.ordersIds      ? Array.isArray(props.ordersIds)        ? props.ordersIds.map(order => Number(order))        : [Number(props.ordersIds)]      : undefined,    orderType: props.orderType as any  }});const state = reactive<{  typeOperationId: number | null;}>({  typeOperationId: null});/** Создаёт запрос отчёта с текущими фильтрами комплектации и порядком колонок. */const createExcelExportRequest = (  columns: string[]): CreateMetalloworkingComplectationExcelExportDtoZodType => ({  reportType: ExcelExportReportType.metalloworkingComplectationList,  columns: columns as MetalloworkingComplectationExcelExportColumn[],  filters: getExcelExportFilters()});/** Подсвечивает столбцы таблицы по выбору в общей панели Excel. */const handleExcelColumnSelection = (columns: Set<string>): void => {  unmountSelectColumns(    new Set(      Array.from(columns, column =>        column === 'workpiece'          ? 'material'          : (column as keyof IComplectMetallTableOperationItem)      )    )  );};const getTypeOperations = computed(() => operationStore.getTypeOperations);/** * Повторно загружает текущую страницу комплектации металлообработки. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateOperations.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchOperations();};const init = async (): Promise<void> => {  clearPagination();  stateOperations.loader = true;  if (state.typeOperationId) await fetchOperations();};watch(  () => stateOperations.status,  () => {    setPath();  });onMounted(async () => {  await operationStore.getAllTypeOperations();  for (const item of getTypeOperations.value) {    if (item.name === 'Комплектация металлобработки') {      state.typeOperationId = item.id;      break;    }  }  init();});
</script>
<style scoped>
.complect-metalloworking {
  display: grid;
  gap: 15px;
}
.complect-metalloworking__content {
  position: relative;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: 400px minmax(100px, 1fr) auto;
  grid-template-rows: minmax(44px, auto) auto;
  grid-template-areas: 'order filter filter' 'table table table' 'buttons buttons buttons';
  align-items: start;
}
.complect-metalloworking__content:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table table' 'order buttons buttons';
}
:global(
    .complect-metalloworking__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}
:global(
    .complect-metalloworking__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(
        .complect-metalloworking__table-wrapper,
        .complect-metalloworking__buttons
      )
  ) {
  margin-right: 322px;
}
.complect-metalloworking__order-filter {
  padding: 9px 0;
  --order-filter-table-height: var(
    --operation-order-filter-table-height,
    calc(100vh - 333px)
  );
  grid-area: order;
}
.complect-metalloworking__filters {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  grid-area: filter;
}
.complect-metalloworking__table-wrapper {
  height: calc(100vh - 280px);
  padding: 10px;
  border-radius: 5px;
  background-color: var(--surface-overlay);
  grid-area: table;
  scrollbar-width: none;
}
.complect-metalloworking__table-wrapper::-webkit-scrollbar {
  display: none;
}
.complect-metalloworking__table {
  height: calc(100vh - 310px);
}
.complect-metalloworking__buttons {
  grid-area: buttons;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
:deep(.parent-filter) {
  --width: 400px;
}
@media screen and (width < 1280px) {
  .complect-metalloworking__content {
    grid-template-areas: 'order order order' 'filter filter filter' 'table table table' 'buttons buttons buttons';
  }
  .complect-metalloworking__content:has(.order-filter_open) {
    grid-template-areas: 'order order order' 'order filter filter' 'order table table' 'order buttons buttons';
  }
}
</style>
