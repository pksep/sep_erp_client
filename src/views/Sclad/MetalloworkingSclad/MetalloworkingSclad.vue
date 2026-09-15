<template>
  <BasePage
    id="metalloworking-sclad"
    class="metalloworking-sclad"
    data-testid="MetalloworkingSclad"
    data-tour-id="MetalloworkingSclad-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Заказ склада на металлообработку</template>
    <template #default>
      <div
        class="metalloworking-sclad__content"
        data-testid="MetalloworkingSclad-Content"
      >
        <div
          class="metalloworking-sclad__row no-print"
          data-testid="MetalloworkingSclad-Content-RowDetal"
        >
          <YButton
            class="metalloworking-sclad__button"
            data-testid="MetalloworkingSclad-Content-RowDetal-ButtonDetalByOperation"
            size="small"
            type="outline"
            @click="handleClickDetalByOperation"
          >
            Детали по операциям
          </YButton>
        </div>
        <div
          class="metalloworking-sclad__with-filters"
          data-testid="MetalloworkingSclad-Content-WithFilters"
        >
          <OrderFilter
            :key="state.keyModal"
            class="metalloworking-sclad__order"
            data-testid="MetalloworkingSclad-Content-WithFilters-OrderFilter"
            :subtype-entity="[IzdType.detal]"
            :type-entity="
              stateMetalloworkinTable.typeEntity || OrderTypeEnum.buyer
            "
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />
          <div
            class="metalloworking-sclad__filters"
            data-testid="MetalloworkingSclad-Content-WithFilters-Filters"
          >
            <ParentFilter
              :key="state.keyModal"
              class="metalloworking-sclad__objects"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ParentFilter"
              multiple
              @unmount-select="unmountChangePrantData"
            />
            <YBaseFilter
              v-model="stateMetalloworkinTable.usersId"
              class="metalloworking-sclad__executor"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ExecutorFilter"
              default-option="Все"
              title="Исполнитель:"
              is-posible-to-clear
              is-search
              is-show-mini-options
              :is-opened="state.isShowExecuter"
              :options="stateMetalloworkinTable.usersOptions"
              @click="unmountClickExecuterFilter"
            />
            <Chip
              class="metalloworking-sclad__warehouse-readiness"
              data-testid="MetalloworkingSclad-Filters-WarehouseReadinessDate"
              name="warehouseReadinessDateFilter"
              :model-value="
                stateMetalloworkinTable.warehouseReadinessDateFilter ===
                WarehouseReadinessDateFilterEnum.requiredDateMismatch
              "
              :value="true"
              @update:model-value="unmountWarehouseReadinessDateFilter"
            >
              Несоответствие требуемой дате
            </Chip>
            <Chip
              v-model="stateMetalloworkinTable.isDiscontinued"
              class="metalloworking-sclad__discontinued"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-Discontinued"
              data-tour-id="MetalloworkingSclad-DiscontinuedFilter"
              name="isDiscontinued"
              :value="true"
            >
              Снято с производства
            </Chip>
            <YButton
              class="metalloworking-sclad__reset-button"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ResetButton"
              size="small"
              pill
              :disabled="isResetFiltersDisabled"
              @click="resetFilters"
            >
              Сбросить
            </YButton>
          </div>
          <div
            class="metalloworking-sclad__table-wrapper"
            data-testid="MetalloworkingSclad-Content-WithFilters-TableWrapper"
          >
            <MetalloworkingScladTable
              id="metalloworking-sclad-table"
              class="metalloworking-sclad__table"
              data-testid="MetalloworkingSclad-Content-WithFilters-TableWrapper-Table"
              :is-error-fetch="stateMetalloworkinTable.isErrorFetch"
              :is-loading="stateMetalloworkinTable.loader"
              :is-paginating="stateMetalloworkinTable.isPaginating"
              :items="stateMetalloworkinTable.items"
              :selected-columns="stateMetalloworkinTable.selectColumns"
              @unmount-delete-all="unmountDeleteMetalloworking"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-sort="unmountSort"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>
          <ShiftTransition>
            <ExportTable
              v-if="isOpenSelectTablePrint"
              class="metalloworking-sclad__select-print no-print"
              data-testid="MetalloworkingSclad-Content-WithFilters-TableWrapper-SelectTablePrint"
              translation-prefix="metalloworkingTable"
              is-unmount-print
              :columns="stateMetalloworkinTable.optionsSelectColumn"
              :elements="stateMetalloworkinTable.items"
              @unmount-cancel="unmountCloseSelectTablePrint"
              @unmount-print="handlePrint('metalloworking-sclad')"
              @unmount-select="unmountSelectColumn"
            />
          </ShiftTransition>
          <div
            class="metalloworking-sclad__buttons no-print"
            data-testid="MetalloworkingSclad-Content-WithFilters-Buttons"
          >
            <YTooltip
              class="metalloworking-sclad__tooltip"
              data-testid="MetalloworkingSclad-Content-WithFilters-Buttons-Tooltip"
              hint="Сначала закончите настройку столбцов"
              position="top-center"
              :is-can-show="isOpenSelectTablePrint"
            >
              <YButton
                class="metalloworking-sclad__button"
                data-testid="MetalloworkingSclad-Content-WithFilters-Buttons-ColumnButton"
                size="small"
                :disabled="isOpenSelectTablePrint"
                @click="handleOpenSelectTablePrint"
              >
                <template #left-icon>
                  <YIcon
                    class="metalloworking__icon"
                    height="16"
                    name="printer"
                    width="16"
                  />
                </template>
                <template #default> Столбцы для печати </template>
              </YButton>
            </YTooltip>
            <YButton
              class="metalloworking-sclad__button"
              data-testid="MetalloworkingSclad-Content-WithFilters-Buttons-ExcelButton"
              size="small"
              disabled
            >
              Экспорт в EXCEL
            </YButton>
            <YButton
              class="metalloworking-sclad__button"
              data-testid="MetalloworkingSclad-Content-WithFilters-Buttons-ArchiveButton"
              size="small"
              :disabled="!isCanToArchive"
              @click="handleClickArchive"
            >
              <template #left-icon>
                <YIcon
                  class="metalloworking__icon"
                  height="16"
                  name="archive"
                  width="16"
                />
              </template>
              <template #default> Архив </template>
            </YButton>
          </div>
        </div>
      </div>
      <ModalUsersList
        v-if="state.isShowExecuter"
        get-one
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList`"
        :open-modal="state.isShowExecuter"
        :users-list="responsibleUserId"
        @close="unmountCloseModal"
        @unmount="unmountSelectExecuters"
      />
      <ModalWorkingsOperations
        :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkingsOperations`"
        :is-type="ProductionOperationType.metalworking"
        :open="state.isShowDetalByOperation"
        @unmount-close="state.isShowDetalByOperation = false"
      />
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="handleArchive(state.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>
        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>
      <Loader
        v-if="state.loader"
        data-testid="MetalloworkingSclad-PrintControls-Loader"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { metalloworkingScladTour } from './metalloworking-sclad.tour';/** * [TemplateDiscovery]: * /metalloworkingsclad  Металлообработка склад * [DiscoveryConditions]: * */import {  IzdType,  ModelUser,  OrderTypeEnum,  ProductionOperationType,  ProductionPlanSortField} from '@pksep/zod-shared';import { useAuthStore } from '@/stores/auth';import {  reactive,  onMounted,  computed,  onUnmounted,  defineAsyncComponent,  nextTick} from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import MetalloworkingScladTable from '@/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue';import useMetalloworkinScladTable from '@/components/Sclad/MetalloworkingSclad/extensions/use-metalloworking-sclad-table';import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';import { TCroppedUser } from '@/stores/interfaces/users';import ParentFilter from '@/UI/ParentFilter.vue';import ExportTable from '@/UI/ExportTable/ExportTable.vue';import { showMessage } from '@/utils';import Chip from '@/UI/Chips/Chip.vue';import type { LocationQueryValue } from 'vue-router';import {  getWarehouseReadinessDateFilterByActiveState,  WarehouseReadinessDateFilterEnum} from '@/utils/filters/warehouse-readiness-date-filter';import { isEqual } from 'lodash';import useFilters from '@/extensions/filters/use-filter';const defaultSortedThColumns = [  {    sortField: ProductionPlanSortField.calculatedCreateTime,    sortDesc: false  },  {    sortField: ProductionPlanSortField.warehouseReadinessDate,    sortDesc: false  },  {    sortField: ProductionPlanSortField.orderedByProduction,    sortDesc: undefined  }];const ModalUsersList = defineAsyncComponent(  () => import('@/components/Users/ModalListUser.vue'));const ModalWorkingsOperations = defineAsyncComponent(  () => import('@/components/Sclad/ModalWorkingsOperations.vue'));const ModalConfirm = defineAsyncComponent(  () => import('@/UI/ModalConfirm.vue'));const authStore = useAuthStore();const { setQueries } = useFilters();const props = defineProps<{  isDiscontinued?: LocationQueryValue;  warehouseReadinessDateFilter?: LocationQueryValue;}>();const {  handleOpenSelectTablePrint,  isOpenSelectTablePrint,  state: stateMetalloworkinTable,  unmountCloseSelectTablePrint,  unmountSelectColumn,  unmountSearch,  unmountSort,  unmountUpdateByDetalId,  unmountChangePrantData,  unmountArchive,  callPagination: unmountScroll,  fetchOrderPagination,  clearPagination,  handlePrint} = useMetalloworkinScladTable({  filters: {    isDiscontinued: props.isDiscontinued,    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter  },  decorators: {    fetch: calle => {      return async () => {        return await calle();      };    },    archive: calle => {      return async () => {        try {          state.loader = true;          return await calle();        } finally {          state.loader = false;        }      };    }  }});const responsibleUserId = computed(() =>  stateMetalloworkinTable.usersId.map(id => Number(id)));const hasAcess = computed(() =>  authStore.hasRoleAccess(    'sclad',    'changeEverything',    'stockOrderMetalworking',    true  ));const isCanToArchive = computed(  () => hasAcess.value && state.selectedMetalloworkingIds.length > 0);/** * Определяет, можно ли отключить кнопку сброса фильтров. */const isResetFiltersDisabled = computed(() => {  // Проверяем отсутствие выбранных заказов покупателя.  const isShipmentsEmpty = !stateMetalloworkinTable.shipmentsIds?.length;  // Проверяем отсутствие выбранных заказов склада.  const isStocksEmpty = !stateMetalloworkinTable.stockIds.length;  // Проверяем отсутствие выбранных родительских изделий.  const isParentsEmpty = Object.values(stateMetalloworkinTable.byParents).every(    // Каждый список идентификаторов должен быть пустым.    ids => ids.length === 0  );  // Кнопка недоступна только при полностью исходном состоянии фильтров.  return (    isShipmentsEmpty &&    isStocksEmpty &&    isParentsEmpty &&    !stateMetalloworkinTable.usersId.length &&    !stateMetalloworkinTable.searchString &&    !stateMetalloworkinTable.isDiscontinued &&    stateMetalloworkinTable.warehouseReadinessDateFilter ===      WarehouseReadinessDateFilterEnum.all &&    isEqual(stateMetalloworkinTable.sortedThColumns, defaultSortedThColumns)  );});const state = reactive<{  isShowExecuter: boolean;  isShowDetalByOperation: boolean;  isShowConfirm: boolean;  selectExecuter: ModelUser | null;  selectedMetalloworkingIds: number[];  loader: boolean;  keyModal: number;}>({  isShowExecuter: false,  isShowDetalByOperation: false,  isShowConfirm: false,  selectExecuter: null,  selectedMetalloworkingIds: [],  loader: false,  keyModal: 0});const unmountCloseModal = (): void => {  state.isShowExecuter = false;  state.isShowDetalByOperation = false;  state.isShowConfirm = false;};const unmountSelectMetalloworking = (ids: number[]): void => {  state.selectedMetalloworkingIds = ids;};/** * Повторно загружает текущую страницу заказов склада на металлообработку. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateMetalloworkinTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchOrderPagination();};const unmountDeleteMetalloworking = (metalloworkingId: number): void => {  handleArchive([metalloworkingId]);};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateMetalloworkinTable.typeEntity) {    case OrderTypeEnum.buyer:      stateMetalloworkinTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateMetalloworkinTable.stockIds = ids;      break;  }};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateMetalloworkinTable.typeEntity = type;};const unmountClickExecuterFilter = (): void => {  state.isShowExecuter = true;};/** * Переключает фильтр несоответствия требуемой складской дате. * @param isActive Новое состояние Chip. */const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {  // Преобразуем булево состояние Chip в значение, которое понимают API и URL.  stateMetalloworkinTable.warehouseReadinessDateFilter =    getWarehouseReadinessDateFilterByActiveState(isActive);};const unmountSelectExecuters = (value: TCroppedUser): void => {  stateMetalloworkinTable.usersOptions = [    {      hint: value.initial,      key: String(value.id),      value: value.login    }  ];  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(    user => user.key  );};const handleClickDetalByOperation = (): void => {  state.isShowDetalByOperation = true;};const handleArchive = async (ids: number[]): Promise<void> => {  try {    await unmountArchive(ids);    state.selectedMetalloworkingIds = [];  } catch (error) {    showMessage('', 'Не удалось переместить в архив', 'e');  }};const handleClickArchive = (): void => {  state.isShowConfirm = true;};/** * Сбрасывает фильтры страницы и загружает таблицу в исходном состоянии. */const resetFilters = async (): Promise<void> => {  // Временно отключаем общий watcher, чтобы массовое обновление вызвало один запрос.  stateMetalloworkinTable.isCanWatch = false;  // Очищаем выбранные заказы покупателей.  stateMetalloworkinTable.shipmentsIds = [];  // Очищаем выбранные заказы склада.  stateMetalloworkinTable.stockIds = [];  // Очищаем строку поиска таблицы.  stateMetalloworkinTable.searchString = '';  // Очищаем выбранного исполнителя.  stateMetalloworkinTable.usersId = [];  // Очищаем отображаемую опцию выбранного исполнителя.  stateMetalloworkinTable.usersOptions = [];  // Очищаем фильтр по родительским изделиям.  stateMetalloworkinTable.byParents = {    productIds: [],    cbedIds: [],    detalIds: []  };  // Возвращаем сортировку таблицы к исходному набору.  stateMetalloworkinTable.sortedThColumns = defaultSortedThColumns.map(    // Создаём новые объекты, чтобы реактивность корректно обновила потребителей.    column => ({ ...column })  );  // Отключаем фильтр несоответствия требуемой дате.  stateMetalloworkinTable.warehouseReadinessDateFilter =    WarehouseReadinessDateFilterEnum.all;  // Отключаем фильтр снятых с производства позиций.  stateMetalloworkinTable.isDiscontinued = false;  // Очищаем выбранные строки, чтобы архивирование не использовало устаревший выбор.  state.selectedMetalloworkingIds = [];  // Очищаем локальное состояние выбранного исполнителя страницы.  state.selectExecuter = null;  // Перемонтируем составные фильтры и таблицу для очистки их внутреннего UI-состояния.  state.keyModal += 1;  // Удаляем фильтры страницы из query-параметров маршрута.  setQueries({    isDiscontinued: undefined,    warehouseReadinessDateFilter: undefined  });  // Даём watcher обработать изменения, пока автоматические запросы отключены.  await nextTick();  // Очищаем текущие строки и состояние пагинации.  clearPagination();  // Показываем загрузку до получения исходной выборки.  stateMetalloworkinTable.loader = true;  try {    // Выполняем единственный запрос с очищенными фильтрами.    await fetchOrderPagination();  } finally {    // Возвращаем автоматическое обновление таблицы для последующих изменений фильтров.    stateMetalloworkinTable.isCanWatch = true;  }};onMounted(async () => {  clearPagination();  stateMetalloworkinTable.loader = true;  await fetchOrderPagination();});onUnmounted(() => {  clearPagination();});const { startThisTour } = useTour(  'metalloworking-sclad-tour',  metalloworkingScladTour);
</script>
<style scoped>
.metalloworking-sclad__main,
.metalloworking-sclad__content {
  display: grid;
}
.metalloworking-sclad__main {
  gap: 15px;
}
.metalloworking-sclad__content {
  gap: 10px;
}
.metalloworking-sclad__with-filters {
  --order-filter-width: 383px;
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto; /* grid-template-rows: 44px auto auto; */
  grid-template-areas: 'order filter filter' 'table table table' 'footer footer footer';
}
.metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table table' 'order footer footer';
}
.metalloworking-sclad__with-filters:has(.metalloworking-sclad__select-print) {
  grid-template-areas: 'order filter filter' 'table table select' 'footer footer select';
}
.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table select' 'order footer select';
}
.metalloworking-sclad__select-print {
  grid-area: select;
  --export-table-offset: 411px;
  max-width: 312px;
}
.metalloworking-sclad__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
  justify-content: start;
}
.metalloworking-sclad__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}
.metalloworking-sclad__objects {
  --width: 400px;
  width: var(--width);
  max-width: 100%;
}
.metalloworking-sclad__executor {
  --width: max-content;
  --filter-padding: 10.5px 10px;
}
.metalloworking-sclad__warehouse-readiness {
  --width: max-content;
  --filter-padding: 10.5px 10px;
  flex-shrink: 0;
}
.metalloworking-sclad__executor :deep(.filter__options) {
  display: none;
}
.metalloworking-sclad__discontinued {
  align-self: center;
  flex-shrink: 0;
  white-space: nowrap;
}
.metalloworking-sclad__reset-button {
  flex-shrink: 0;
}
.metalloworking-sclad__table-wrapper {
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 330px);
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  scrollbar-width: none;
}
.metalloworking-sclad__table-wrapper::-webkit-scrollbar {
  display: none;
}
.metalloworking-sclad__table {
  height: calc(100vh - 360px);
}
.metalloworking-sclad__buttons {
  grid-area: footer;
  display: flex;
  justify-self: end;
  gap: 10px;
}
</style>
<template>
  <BasePage
    id="metalloworking-sclad"
    class="metalloworking-sclad"
    data-testid="MetalloworkingSclad"
    @unmount-support="startCalculatedStartDelayTour"
  >
    <template #title>Заказ склада на металлообработку</template>
    <template #default>
      <div
        class="metalloworking-sclad__content"
        data-testid="MetalloworkingSclad-Content"
      >
        <div
          class="metalloworking-sclad__row no-print"
          data-testid="MetalloworkingSclad-Content-RowDetal"
        >
          <YButton
            v-permission-disabled="
              PRODUCTION_OPERATION_METALWORKING_PERMISSIONS.view
            "
            class="metalloworking-sclad__button"
            data-testid="MetalloworkingSclad-Content-RowDetal-ButtonDetalByOperation"
            size="small"
            type="outline"
            @click="handleClickDetalByOperation"
          >
            Детали по операциям
          </YButton>
        </div>
        <div
          class="metalloworking-sclad__with-filters"
          data-testid="MetalloworkingSclad-Content-WithFilters"
        >
          <OrderFilter
            :key="state.keyModal"
            class="metalloworking-sclad__order"
            data-testid="MetalloworkingSclad-Content-WithFilters-OrderFilter"
            :subtype-entity="[IzdType.detal]"
            :type-entity="
              stateMetalloworkinTable.typeEntity || OrderTypeEnum.buyer
            "
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />
          <div
            class="metalloworking-sclad__filters"
            data-testid="MetalloworkingSclad-Content-WithFilters-Filters"
          >
            <ParentFilter
              :key="state.keyModal"
              class="metalloworking-sclad__objects"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ParentFilter"
              multiple
              @unmount-select="unmountChangePrantData"
            />
            <YBaseFilter
              v-model="stateMetalloworkinTable.usersId"
              class="metalloworking-sclad__executor"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ExecutorFilter"
              default-option="Все"
              title="Исполнитель:"
              is-posible-to-clear
              is-search
              is-show-mini-options
              :is-opened="state.isShowExecuter"
              :options="stateMetalloworkinTable.usersOptions"
              @click="unmountClickExecuterFilter"
            />
            <Chip
              class="metalloworking-sclad__warehouse-readiness"
              data-testid="MetalloworkingSclad-Filters-WarehouseReadinessDate"
              name="warehouseReadinessDateFilter"
              :model-value="
                stateMetalloworkinTable.warehouseReadinessDateFilter ===
                WarehouseReadinessDateFilterEnum.requiredDateMismatch
              "
              :value="true"
              @update:model-value="unmountWarehouseReadinessDateFilter"
            >
              Несоответствие требуемой дате
            </Chip>
            <Chip
              v-model="stateMetalloworkinTable.isDiscontinued"
              class="metalloworking-sclad__discontinued"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-Discontinued"
              data-tour-id="MetalloworkingSclad-DiscontinuedFilter"
              name="isDiscontinued"
              :value="true"
            >
              Снято с производства
            </Chip>
            <YButton
              class="metalloworking-sclad__reset-button"
              data-testid="MetalloworkingSclad-Content-WithFilters-Filters-ResetButton"
              size="small"
              pill
              :disabled="isResetFiltersDisabled"
              @click="resetFilters"
            >
              Сбросить
            </YButton>
          </div>
          <div
            class="metalloworking-sclad__table-wrapper"
            data-testid="MetalloworkingSclad-Content-WithFilters-TableWrapper"
          >
            <MetalloworkingScladTable
              id="metalloworking-sclad-table"
              class="metalloworking-sclad__table"
              data-testid="MetalloworkingSclad-Content-WithFilters-TableWrapper-Table"
              :is-error-fetch="stateMetalloworkinTable.isErrorFetch"
              :is-loading="stateMetalloworkinTable.loader"
              :is-paginating="stateMetalloworkinTable.isPaginating"
              :items="stateMetalloworkinTable.items"
              :selected-columns="selectedExcelColumns"
              @unmount-delete-all="unmountDeleteMetalloworking"
              @unmount-refresh="unmountRefresh"
              @unmount-scroll="unmountScroll"
              @unmount-search="unmountSearch"
              @unmount-select="unmountSelectMetalloworking"
              @unmount-sort="unmountSort"
              @unmount-update="unmountUpdateByDetalId"
            />
          </div>
          <div
            class="metalloworking-sclad__buttons no-print"
            data-testid="MetalloworkingSclad-Content-WithFilters-Buttons"
          >
            <TableExcelExportControl
              class="metalloworking-sclad__button"
              data-testid="MetalloworkingSclad-Content-WithFilters-ExcelExport"
              disabled-reason="Дождитесь загрузки заказов склада"
              side-panel-target=".metalloworking-sclad__table-wrapper"
              side-panel
              :column-definitions="
                MetalloworkingStockOrderExcelExportColumnDefinitions
              "
              :create-request="createExcelExportRequest"
              :disabled="stateMetalloworkinTable.loader"
              @selection-change="handleExcelColumnSelection"
            />
            <YButton
              v-permission-disabled="
                WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.archive
              "
              class="metalloworking-sclad__button"
              data-testid="MetalloworkingSclad-Content-WithFilters-Buttons-ArchiveButton"
              size="small"
              :disabled="state.selectedMetalloworkingIds.length === 0"
              @click="handleClickArchive"
            >
              <template #left-icon>
                <YIcon
                  class="metalloworking__icon"
                  height="16"
                  name="archive"
                  width="16"
                />
              </template>
              <template #default> Архив </template>
            </YButton>
          </div>
        </div>
      </div>
      <ModalUsersList
        v-if="state.isShowExecuter"
        get-one
        :data-testid="`MetalloworkingSclad-PrintControls-ModalUsersList`"
        :open-modal="state.isShowExecuter"
        :users-list="responsibleUserId"
        @close="unmountCloseModal"
        @unmount="unmountSelectExecuters"
      />
      <ModalWorkingsOperations
        :data-testid="`MetalloworkingSclad-PrintControls-ModalWorkingsOperations`"
        :is-type="ProductionOperationType.metalworking"
        :open="state.isShowDetalByOperation"
        @unmount-close="state.isShowDetalByOperation = false"
      />
      <ModalConfirm
        :open="state.isShowConfirm"
        @unmount-close="unmountCloseModal"
        @unmount-confirm="handleArchive(state.selectedMetalloworkingIds)"
      >
        <template #title> Архивировать </template>
        <template #default>
          Вы уверены что хотите перенести в архив выбранные заказы склада?
        </template>
      </ModalConfirm>
      <Loader
        v-if="state.loader"
        data-testid="MetalloworkingSclad-PrintControls-Loader"
      />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
/** * [TemplateDiscovery]: * /metalloworkingsclad  Металлообработка склад * [DiscoveryConditions]: * */import {  CreateMetalloworkingStockOrderExcelExportDtoZodType,  ExcelExportReportType,  IzdType,  MetalloworkingStockOrderExcelExportColumn,  MetalloworkingStockOrderExcelExportColumnDefinitions,  ModelUser,  OrderTypeEnum,  ProductionOperationType,  ProductionPlanSortField} from '@pksep/zod-shared';import {  reactive,  onMounted,  computed,  onUnmounted,  defineAsyncComponent,  nextTick,  ref} from 'vue';import BasePage from '@/components/BasePage/BasePage.vue';import { useTour } from '@/extensions/use-tour';import { metalloworkingScladTour } from './metalloworking-sclad.tour';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import MetalloworkingScladTable from '@/components/Sclad/MetalloworkingSclad/MetalloworkingScladTable.vue';import type { IMetalloworkingScladTableItem } from '@/components/Sclad/MetalloworkingSclad/interface';import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';import useMetalloworkinScladTable from '@/components/Sclad/MetalloworkingSclad/extensions/use-metalloworking-sclad-table';import { TCroppedUser } from '@/stores/interfaces/users';import ParentFilter from '@/UI/ParentFilter.vue';import { showMessage } from '@/utils';import Chip from '@/UI/Chips/Chip.vue';import type { LocationQueryValue } from 'vue-router';import {  getWarehouseReadinessDateFilterByActiveState,  WarehouseReadinessDateFilterEnum} from '@/utils/filters/warehouse-readiness-date-filter';import { isEqual } from 'lodash';const { startThisTour: startCalculatedStartDelayTour } = useTour(  'metalloworking-sclad',  metalloworkingScladTour);import useFilters from '@/extensions/filters/use-filter';import {  PRODUCTION_OPERATION_METALWORKING_PERMISSIONS,  WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS} from '@/utils/permissions/permission-policies';const defaultSortedThColumns = [  {    sortField: ProductionPlanSortField.calculatedCreateTime,    sortDesc: false  },  {    sortField: ProductionPlanSortField.warehouseReadinessDate,    sortDesc: false  },  {    sortField: ProductionPlanSortField.orderedByProduction,    sortDesc: undefined  }];const ModalUsersList = defineAsyncComponent(  () => import('@/components/Users/ModalListUser.vue'));const ModalWorkingsOperations = defineAsyncComponent(  () => import('@/components/Sclad/ModalWorkingsOperations.vue'));const ModalConfirm = defineAsyncComponent(  () => import('@/UI/ModalConfirm.vue'));const { setQueries } = useFilters();const selectedExcelColumns = ref<Set<keyof IMetalloworkingScladTableItem>>(  new Set());const props = defineProps<{  isDiscontinued?: LocationQueryValue;  warehouseReadinessDateFilter?: LocationQueryValue;}>();const {  state: stateMetalloworkinTable,  unmountSearch,  unmountSort,  unmountUpdateByDetalId,  unmountChangePrantData,  unmountArchive,  callPagination: unmountScroll,  fetchOrderPagination,  getExcelExportFilters,  clearPagination} = useMetalloworkinScladTable({  filters: {    isDiscontinued: props.isDiscontinued,    warehouseReadinessDateFilter: props.warehouseReadinessDateFilter  },  decorators: {    fetch: calle => {      return async () => {        return await calle();      };    },    archive: calle => {      return async () => {        try {          state.loader = true;          return await calle();        } finally {          state.loader = false;        }      };    }  }});/** Создаёт запрос отчёта с текущими фильтрами заказов склада и колонками. */const createExcelExportRequest = (  columns: string[]): CreateMetalloworkingStockOrderExcelExportDtoZodType => ({  reportType: ExcelExportReportType.metalloworkingStockOrderList,  columns: columns as MetalloworkingStockOrderExcelExportColumn[],  filters: getExcelExportFilters()});const handleExcelColumnSelection = (columns: Set<string>): void => {  selectedExcelColumns.value = columns as Set<    keyof IMetalloworkingScladTableItem  >;};const responsibleUserId = computed(() =>  stateMetalloworkinTable.usersId.map(id => Number(id)));/** * Определяет, можно ли отключить кнопку сброса фильтров. */const isResetFiltersDisabled = computed(() => {  // Проверяем отсутствие выбранных заказов покупателя.  const isShipmentsEmpty = !stateMetalloworkinTable.shipmentsIds?.length;  // Проверяем отсутствие выбранных заказов склада.  const isStocksEmpty = !stateMetalloworkinTable.stockIds.length;  // Проверяем отсутствие выбранных родительских изделий.  const isParentsEmpty = Object.values(stateMetalloworkinTable.byParents).every(    // Каждый список идентификаторов должен быть пустым.    ids => ids.length === 0  );  // Кнопка недоступна только при полностью исходном состоянии фильтров.  return (    isShipmentsEmpty &&    isStocksEmpty &&    isParentsEmpty &&    !stateMetalloworkinTable.usersId.length &&    !stateMetalloworkinTable.searchString &&    !stateMetalloworkinTable.isDiscontinued &&    stateMetalloworkinTable.warehouseReadinessDateFilter ===      WarehouseReadinessDateFilterEnum.all &&    isEqual(stateMetalloworkinTable.sortedThColumns, defaultSortedThColumns)  );});const state = reactive<{  isShowExecuter: boolean;  isShowDetalByOperation: boolean;  isShowConfirm: boolean;  selectExecuter: ModelUser | null;  selectedMetalloworkingIds: number[];  loader: boolean;  keyModal: number;}>({  isShowExecuter: false,  isShowDetalByOperation: false,  isShowConfirm: false,  selectExecuter: null,  selectedMetalloworkingIds: [],  loader: false,  keyModal: 0});const unmountCloseModal = (): void => {  state.isShowExecuter = false;  state.isShowDetalByOperation = false;  state.isShowConfirm = false;};const unmountSelectMetalloworking = (ids: number[]): void => {  state.selectedMetalloworkingIds = ids;};/** * Повторно загружает текущую страницу заказов склада на металлообработку. */const unmountRefresh = async (): Promise<void> => {  // Показываем skeleton до завершения повторного запроса.  stateMetalloworkinTable.loader = true;  // Повторяем запрос с сохраненными фильтрами, сортировкой и страницей.  await fetchOrderPagination();};const unmountDeleteMetalloworking = (metalloworkingId: number): void => {  handleArchive([metalloworkingId]);};// Получение id выбранных заказов в фильтре заказаconst unmountSelectOrderFilter = (ids: number[]): void => {  switch (stateMetalloworkinTable.typeEntity) {    case OrderTypeEnum.buyer:      stateMetalloworkinTable.shipmentsIds = ids;      break;    case OrderTypeEnum.sclad:      stateMetalloworkinTable.stockIds = ids;      break;  }};// Смена типа в фильтре заказовconst unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {  stateMetalloworkinTable.typeEntity = type;};const unmountClickExecuterFilter = (): void => {  state.isShowExecuter = true;};/** * Переключает фильтр несоответствия требуемой складской дате. * @param isActive Новое состояние Chip. */const unmountWarehouseReadinessDateFilter = (isActive: boolean): void => {  // Преобразуем булево состояние Chip в значение, которое понимают API и URL.  stateMetalloworkinTable.warehouseReadinessDateFilter =    getWarehouseReadinessDateFilterByActiveState(isActive);};const unmountSelectExecuters = (value: TCroppedUser): void => {  stateMetalloworkinTable.usersOptions = [    {      hint: value.initial,      key: String(value.id),      value: value.login    }  ];  stateMetalloworkinTable.usersId = stateMetalloworkinTable.usersOptions.map(    user => user.key  );};const handleClickDetalByOperation = (): void => {  state.isShowDetalByOperation = true;};const handleArchive = async (ids: number[]): Promise<void> => {  try {    await unmountArchive(ids);    state.selectedMetalloworkingIds = [];  } catch (error) {    showMessage('', 'Не удалось переместить в архив', 'e');  }};const handleClickArchive = (): void => {  state.isShowConfirm = true;};/** * Сбрасывает фильтры страницы и загружает таблицу в исходном состоянии. */const resetFilters = async (): Promise<void> => {  // Временно отключаем общий watcher, чтобы массовое обновление вызвало один запрос.  stateMetalloworkinTable.isCanWatch = false;  // Очищаем выбранные заказы покупателей.  stateMetalloworkinTable.shipmentsIds = [];  // Очищаем выбранные заказы склада.  stateMetalloworkinTable.stockIds = [];  // Очищаем строку поиска таблицы.  stateMetalloworkinTable.searchString = '';  // Очищаем выбранного исполнителя.  stateMetalloworkinTable.usersId = [];  // Очищаем отображаемую опцию выбранного исполнителя.  stateMetalloworkinTable.usersOptions = [];  // Очищаем фильтр по родительским изделиям.  stateMetalloworkinTable.byParents = {    productIds: [],    cbedIds: [],    detalIds: []  };  // Возвращаем сортировку таблицы к исходному набору.  stateMetalloworkinTable.sortedThColumns = defaultSortedThColumns.map(    // Создаём новые объекты, чтобы реактивность корректно обновила потребителей.    column => ({ ...column })  );  // Отключаем фильтр несоответствия требуемой дате.  stateMetalloworkinTable.warehouseReadinessDateFilter =    WarehouseReadinessDateFilterEnum.all;  // Отключаем фильтр снятых с производства позиций.  stateMetalloworkinTable.isDiscontinued = false;  // Очищаем выбранные строки, чтобы архивирование не использовало устаревший выбор.  state.selectedMetalloworkingIds = [];  // Очищаем локальное состояние выбранного исполнителя страницы.  state.selectExecuter = null;  // Перемонтируем составные фильтры и таблицу для очистки их внутреннего UI-состояния.  state.keyModal += 1;  // Удаляем фильтры страницы из query-параметров маршрута.  setQueries({    isDiscontinued: undefined,    warehouseReadinessDateFilter: undefined  });  // Даём watcher обработать изменения, пока автоматические запросы отключены.  await nextTick();  // Очищаем текущие строки и состояние пагинации.  clearPagination();  // Показываем загрузку до получения исходной выборки.  stateMetalloworkinTable.loader = true;  try {    // Выполняем единственный запрос с очищенными фильтрами.    await fetchOrderPagination();  } finally {    // Возвращаем автоматическое обновление таблицы для последующих изменений фильтров.    stateMetalloworkinTable.isCanWatch = true;  }};onMounted(async () => {  clearPagination();  stateMetalloworkinTable.loader = true;  await fetchOrderPagination();});onUnmounted(() => {  clearPagination();});
</script>
<style scoped>
.metalloworking-sclad__main,
.metalloworking-sclad__content {
  display: grid;
}
.metalloworking-sclad__main {
  gap: 15px;
}
.metalloworking-sclad__content {
  gap: 10px;
}
.metalloworking-sclad__with-filters {
  --order-filter-width: 383px;
  position: relative;
  width: 100%;
  display: grid;
  gap: 15px 10px;
  grid-template-columns: var(--order-filter-width) minmax(200px, auto) auto; /* grid-template-rows: 44px auto auto; */
  grid-template-areas: 'order filter filter' 'table table table' 'footer footer footer';
}
:global(
    .metalloworking-sclad__with-filters:has(
        .table-excel-export-control__column-selection_side-panel
      )
  ) {
  overflow-x: hidden;
}
:global(
    .metalloworking-sclad__with-filters:has(
        .table-excel-export-control__column-selection_side-panel
      )
      :is(.metalloworking-sclad__table-wrapper, .metalloworking-sclad__buttons)
  ) {
  margin-right: 322px;
}
.metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table table' 'order footer footer';
}
.metalloworking-sclad__with-filters:has(.metalloworking-sclad__select-print) {
  grid-template-areas: 'order filter filter' 'table table select' 'footer footer select';
}
.metalloworking-sclad__with-filters:has(
    .metalloworking-sclad__select-print
  ).metalloworking-sclad__with-filters:has(.order-filter_open) {
  grid-template-areas: 'order filter filter' 'order table select' 'order footer select';
}
.metalloworking-sclad__select-print {
  grid-area: select;
  --export-table-offset: 411px;
  max-width: 312px;
}
.metalloworking-sclad__filters {
  width: 100%;
  grid-area: filter;
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
  justify-content: start;
}
.metalloworking-sclad__order {
  --order-filter-table-height: calc(100vh - 378px);
  grid-area: order;
  padding: 9px 0;
  width: var(--order-filter-width, 380px);
}
.metalloworking-sclad__objects {
  --width: 400px;
  width: var(--width);
  max-width: 100%;
}
.metalloworking-sclad__executor {
  --width: max-content;
  --filter-padding: 10.5px 10px;
}
.metalloworking-sclad__warehouse-readiness {
  --width: max-content;
  --filter-padding: 10.5px 10px;
  flex-shrink: 0;
}
.metalloworking-sclad__executor :deep(.filter__options) {
  display: none;
}
.metalloworking-sclad__discontinued {
  align-self: center;
  flex-shrink: 0;
  white-space: nowrap;
}
.metalloworking-sclad__reset-button {
  flex-shrink: 0;
}
.metalloworking-sclad__table-wrapper {
  grid-area: table;
  overflow: auto;
  height: calc(100vh - 330px);
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  scrollbar-width: none;
}
.metalloworking-sclad__table-wrapper::-webkit-scrollbar {
  display: none;
}
.metalloworking-sclad__table {
  height: calc(100vh - 360px);
}
.metalloworking-sclad__buttons {
  grid-area: footer;
  display: flex;
  justify-self: end;
  gap: 10px;
}
</style>
