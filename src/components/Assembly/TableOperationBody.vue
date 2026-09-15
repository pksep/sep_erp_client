<template>
  <section
    id="assemble-operation"
    class="assembly-operation"
    :data-testid="props.dataTestid"
    :data-tour-id="props.dataTourId"
  >
    <div
      class="order-filter__with-filters"
      :data-testid="`${props.dataTestid}-WithFilters`"
    >
      <OrderFilter
        class="order-filter"
        data-testid="DeficitCbed-Filters-OrderFilter"
        :data-tour-id="
          props.dataTourId ? `${props.dataTourId}-OrderFilter` : undefined
        "
        :selected-ids="selectedOrderIds"
        :subtype-entity="[IzdType.cbed, IzdType.product]"
        :type-entity="state.filteringType"
        @unmount-select="orderFiltering"
        @unmount-type="typeOrderFiltering"
      />
      <div
        class="order-filter-wrapper__filters"
        :data-testid="`${props.dataTestid}-Filters`"
      >
        <ParentFilter
          is-one
          multiple
          :data-testid="`${props.dataTestid}-ParentFilter`"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-ParentFilter` : undefined
          "
          :initial-ids="state.initialParentIds"
          :is-show-detal="false"
          @unmount-select="unmountParentFilter"
        />
        <YFilterTag
          data-testid="DeficitCbed-Filters-Status"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-StatusFilter` : undefined
          "
          title="Статус: "
          :multiply="false"
          :options="state.statusOperation"
          :selected-values="[state.selectStatusOperation]"
          @change="handleFilterTag"
        />
      </div>
      <div class="order-filter__section">
        <TableOperation
          class="order-filter__table"
          data-testid="TableOperationBody-TableOperation-TableOperation"
          :tour-id-prefix="
            props.dataTourId ? `${props.dataTourId}-Table` : undefined
          "
          is-assembly
          :is-error-fetch="state.isErrorFetch"
          :is-loading="state.isLoading"
          :is-paginating="state.isScrolling"
          :search-value="state.searchString"
          :selected="state.checkColumns"
          :table-body="state.assemblyOperationBodyItems"
          :table-header="operationTableHead"
          @unmount-pagination="callPagination"
          @unmount-refresh="unmountRefresh"
          @unmount-search="handleSearch"
        />
      </div>
      <div class="assembly-operation__buttons no-print">
        <YTooltip
          hint="Сначала закончите настройку столбцов"
          position="top-center"
          :is-can-show="state.openPrint"
        >
          <YButton
            class="assembly__button"
            data-testid="TableOperationBody-Button-SelectTableColumns"
            :data-tour-id="
              props.dataTourId
                ? `${props.dataTourId}-PrintColumnsButton`
                : undefined
            "
            size="small"
            :disabled="state.openPrint"
            @click="handlePrint"
          >
            <YIcon height="16" name="printer" width="16" /> Столбцы для печати
          </YButton>
        </YTooltip>
        <YButton
          data-testid="TableOperationBody-Button-ExportToExcel"
          :data-tour-id="
            props.dataTourId
              ? `${props.dataTourId}-ExportExcelButton`
              : undefined
          "
          size="small"
          disabled
          @click="uploadToExcel"
        >
          Экспорт в EXCEL
        </YButton>
        <YButton
          data-testid="TableOperationBody-Button-ShapeBid"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-ShapeBidButton` : undefined
          "
          size="small"
          disabled
          @click="shapeBid"
        >
          Сформировать заявку
        </YButton>
      </div>
    </div>
    <ShiftTransition>
      <ExportTable
        v-if="state.openPrint"
        class="assembly__print-choose no-print"
        translation-prefix="tableOperation"
        :columns="assemblyOperationHeader"
        :data-testid="`${props.dataTestid}`"
        @unmount-cancel="state.openPrint = false"
        @unmount-print="unmountPrint"
        @unmount-select="unmountChooseColumns"
      />
    </ShiftTransition>
  </section>
</template>
<script setup lang="ts">
import * as XLSX from 'xlsx';import { PATH_TO_FILE_CDN } from '@/utils/path';import { showMessage } from '@/utils/';import { onBeforeMount, reactive, computed, onUnmounted, watch } from 'vue';import { handleScroll } from '@/utils/pagination';import { useOperationTable } from './extenstions/use-operation-table';import { useRouter } from 'vue-router';import { useAssembleStore } from '@/stores/assemble';import { useAuthStore } from '@/stores/auth';import { useMetalworkingStore } from '@/stores/metaloworking';import { useUsersStore } from '@/stores/users';import { useStockOrderStore } from '@/stores/stock-order';import { useShipmentStore } from '@/stores/shipments';import TableOperation from '@/components/Assembly/TableOperation.vue';import ParentFilter from '@/UI/ParentFilter.vue';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import printJS from 'print-js';import useFilters from '@/extensions/filters/use-filter';import {  AssembleStatus,  EntityTypes,  IFiltersByByOrder,  IzdType} from '@pksep/zod-shared';import { IParentItems } from '@/UI/interfaces/parent-filter';import type { ITableOperationBodyProps } from '@/components/Assembly/interfaces/interfaces';import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';import ExportTable from '@/UI/ExportTable/ExportTable.vue';import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';const { assemblyTableOperationBodyItem, operationTableHead } =  useOperationTable();const shipmentStore = useShipmentStore();const stockStore = useStockOrderStore();const usersStore = useUsersStore();const router = useRouter();const { setQueries } = useFilters();const authStore = useAuthStore();const metalWorkingStore = useMetalworkingStore();const assembleStore = useAssembleStore();const props = withDefaults(defineProps<ITableOperationBodyProps>(), {});const parseInitialParentIds = (): IParentItems[] => {  const raw = props.parentIds;  if (!raw) return [];  try {    return JSON.parse(raw) as IParentItems[];  } catch {    return [];  }};const initialParentIds = parseInitialParentIds();const getInitialByParents = () => {  const result = {    productIds: [] as number[],    cbedIds: [] as number[],    detalIds: [] as number[]  };  for (const item of initialParentIds) {    switch (item.type) {      case EntityTypes.cbed:        result.cbedIds.push(item.id);        break;      case EntityTypes.product:        result.productIds.push(item.id);        break;      case EntityTypes.detal:        result.detalIds.push(item.id);        break;    }  }  return result;};const parseInitialOrdersIds = (): number[] => {  const raw = props.ordersIds;  if (!raw) return [];  try {    if (Array.isArray(raw)) return raw.map(id => Number(id));    return JSON.parse(raw as string).map((id: any) => Number(id));  } catch {    if (typeof raw === 'string') return [Number(raw)];    return [];  }};const initialOrdersIds = parseInitialOrdersIds();const state = reactive({  isLoading: true,  isErrorFetch: false,  currentPage: 0,  isScrolling: false,  filteringType: props.orderType || OrderTypeEnum.buyer,  shipmentIds:    props.orderType === OrderTypeEnum.buyer || !props.orderType      ? initialOrdersIds      : null,  stockIds: props.orderType === OrderTypeEnum.sclad ? initialOrdersIds : null,  cbedIds: [],  productIds: [],  statusOperation: [    {      label: AssembleStatus.calculating,      value: AssembleStatus.calculating,      type: 'orange'    },    {      label: AssembleStatus.processing,      value: AssembleStatus.processing,      type: 'blue'    }  ],  selectStatusOperation: (props.status as AssembleStatus) || AssembleStatus.all,  byParents: getInitialByParents(),  initialParentIds,  searchString: props.q || '',  openPrint: false,  checkColumns: new Set() as Set<string | number>,  assembly_set: null,  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),  getAssembles: computed(() => assembleStore.getAssembles),  getUsers: computed(() => usersStore.getUsers),  getUsersForMultiselect: computed(() =>    usersStore.getUsers.map(user => user.login)  ),  hasAcess: computed(() =>    authStore.hasRoleAccess('baseBuyer', 'changeEverything')  ),  selectedUsers: [],  assemblyOperationBodyItems: [],  isShowShipments: false});const selectedOrderIds = computed(() =>  state.filteringType === OrderTypeEnum.buyer    ? (state.shipmentIds as number[]) || []    : (state.stockIds as number[]) || []);const assemblyOperationHeader = operationTableHead.header  .filter(item => !item.label.startsWith('popover'))  .map(item => ({    field: item.label,    label: item.label  }));watch([() => state.selectStatusOperation, () => state.byParents], async () => {  clearPaginationData();  await updateAssembleTypeOperation();});const handlePrint = (): void => {  state.openPrint = true;};const unmountPrint = (): void => {  // Получаем все исппользуемые стили  const styles = Array.from(    document.querySelectorAll('link[rel="stylesheet"], style')  )    .map(node => node.outerHTML)    .join('\n');  printJS({    printable: 'assemble-operation',    type: 'html',    targetStyles: ['*'],    documentTitle: 'Сборка',    style: `      ${styles}      @page {          size: A4 landscape !important;          margin: 10mm        }      @media print {        * {          overflow: visible !important;          height: auto !important;          position: static !important;        }        body {          zoom: 0.65;        }        body .link {          text-decoration:none !important;        }        .no-print{          display: none !important;        }      }    `  });};/** * Загружает текущую страницу сборочных операций. */const updateAssembleTypeOperation = async (): Promise<boolean> => {  // Показываем полный skeleton только при загрузке первой страницы.  if (state.currentPage === 0) state.isLoading = true;  // Скрываем предыдущую ошибку перед запросом.  state.isErrorFetch = false;  let orderIds = [];  if (state.filteringType === OrderTypeEnum.buyer) {    orderIds = state.shipmentIds;  } else {    orderIds = state.stockIds;  }  let byOrder: IFiltersByByOrder | undefined;  if (orderIds && orderIds.length) {    byOrder = {      orderId: orderIds,      customer: state.filteringType    };  }  try {    // Запрашиваем текущую страницу сборочных операций.    const result = await assembleStore.fetchAllAssembleTypeOperationPagination({      page: state.currentPage,      byParents: state.byParents,      byOrder,      searchString: state.searchString,      operationId: Number(props.operationId),      status: state.selectStatusOperation    });    if (!result) {      // Пустой ответ также считаем ошибкой загрузки данных.      state.isErrorFetch = true;      return false;    }    // Обновляем строки только после успешного ответа API.    state.assemblyOperationBodyItems = updateAssemblyItems();    return true;  } catch {    // Сохраняем текущие строки и показываем встроенную ошибку таблицы.    state.isErrorFetch = true;    return false;  } finally {    // Скрываем полный skeleton независимо от результата запроса первой страницы.    if (state.currentPage === 0) state.isLoading = false;  }};/** * Повторно загружает сборочные операции после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Повторяем запрос с текущими фильтрами и страницей.  await updateAssembleTypeOperation();};const unmountChooseColumns = (columns: Set<string | number>): void => {  state.checkColumns = columns;};const handleFilterTag = (value: AssembleStatus[]): void => {  if (value.length === 0) {    state.selectStatusOperation = AssembleStatus.all;  } else {    state.selectStatusOperation = value[0];  }  setPath();};const handleSearch = async (str: string): Promise<void> => {  state.searchString = str;  setPath();  clearPaginationData();  await updateAssembleTypeOperation();};const unmountParentFilter = (  value: IParentItems | IParentItems[] | null): void => {  state.byParents = {    cbedIds: [],    detalIds: [],    productIds: []  };  if (!value) {    setPath();    return;  }  const addToFilter = (value: IParentItems): void => {    switch (value.type) {      case EntityTypes.cbed:        state.byParents.cbedIds.push(value.id);        break;      case EntityTypes.product:        state.byParents.productIds.push(value.id);        break;      case EntityTypes.detal:        state.byParents.detalIds.push(value.id);        break;      default:        break;    }  };  if (Array.isArray(value)) {    for (const item of value) {      addToFilter(item);    }  } else {    addToFilter(value);  }  setPath();};/** * Обновляет фильтр заказов и перезагружает таблицу сборочных операций. * @param ids Идентификаторы выбранных заказов. */const orderFiltering = async (ids: number[]): Promise<void> => {  // Очищаем ранее выбранные заказы покупателей.  state.shipmentIds = null;  // Очищаем связанные сборочные единицы.  state.cbedIds = [];  // Очищаем связанные изделия.  state.productIds = [];  // Сохраняем выбранные идентификаторы в соответствии с типом заказа.  if (state.filteringType === OrderTypeEnum.buyer) {    state.shipmentIds = ids;  } else if (state.filteringType === OrderTypeEnum.sclad) {    state.stockIds = ids;  }  // Показываем skeleton на время подготовки фильтра и обновления таблицы.  state.isLoading = true;  try {    // Загружаем связанные сущности для каждого выбранного заказа.    for (const id of ids) {      const entity = await getShipments(id);      // Добавляем связанные сборочные единицы в фильтр таблицы.      state.cbedIds = [...state.cbedIds, ...entity.cbed];      // Добавляем связанные изделия в фильтр таблицы.      state.productIds = [...state.productIds, ...entity.product];    }    // Сбрасываем пагинацию перед применением нового фильтра.    clearPaginationData();    // Загружаем первую страницу с обновленными параметрами.    await updateAssembleTypeOperation();    // Синхронизируем параметры фильтра с адресной строкой.    setPath();  } finally {    // Скрываем skeleton независимо от результата подготовки фильтра.    state.isLoading = false;  }};/** * Возвращает идентификаторы сущностей, связанных с выбранным заказом. * @param shipmentsId Идентификатор заказа покупателя или склада. */const getShipments = async (shipmentsId: number) => {  // Подготавливаем пустые списки связанных сущностей.  const entityIds = {    cbed: [],    product: []  };  // Для заказа покупателя загружаем связанные сущности через API.  if (state.filteringType === OrderTypeEnum.buyer) {    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);    // Извлекаем идентификаторы сборочных единиц из ответа.    const cbedIds =      res.cbeds?.map((cbed: any) => cbed?.id).filter(Boolean) || [];    // Преобразуем связанное изделие в список идентификаторов.    const productIds = res.product ? [res.product.id] : [];    // Сохраняем найденные сборочные единицы.    entityIds.cbed = cbedIds;    // Сохраняем найденные изделия.    entityIds.product = productIds;  } else if (state.filteringType === OrderTypeEnum.sclad) {    // Для заказа склада извлекаем связанные сущности из локального store.    stockStore.getStockOrders      .filter(stock => shipmentsId === stock.id)      .flatMap(stock =>        stock.items          .map(item => {            const cbedId = item.cbed_id !== null ? item.cbed_id : undefined;            const productId =              item.product_id !== null ? item.product_id : undefined;            return { cbedId, productId };          })          .filter(Boolean)          .map(item => {            if (item.cbedId) entityIds.cbed.push(item.cbedId);            if (item.productId) entityIds.product.push(item.productId);          })      );  }  // Возвращаем связанные сущности для формирования фильтра таблицы.  return entityIds;};const updateAssemblyItems = (): any => {  const existingIds = {    cbedIds: new Set(),    productIds: new Set()  };  if (state.currentPage !== 0) {    for (const item of state.assemblyOperationBodyItems) {      if (item.type === EntityTypes.cbed) {        existingIds.cbedIds.add(item.entityId);      } else if (item.type === EntityTypes.product) {        existingIds.productIds.add(item.entityId);      }    }  }  const newItems = [];  for (const assembly of state.getAssembles) {    const newItem = assemblyTableOperationBodyItem(assembly, state.getUsers);    if (      !existingIds.cbedIds.has(newItem.entityId) &&      newItem.type === EntityTypes.cbed    ) {      newItems.push(newItem);    }    if (      !existingIds.productIds.has(newItem.entityId) &&      newItem.type === EntityTypes.product    ) {      newItems.push(newItem);    }  }  const updatedList =    state.currentPage === 0      ? newItems      : state.assemblyOperationBodyItems.concat(newItems);  for (let i = 0; i < updatedList.length; i++) {    updatedList[i].number = i + 1;  }  return updatedList;};const callPagination = (event: Event): void => {  console.log(state.getAssemblesCount, state.getAssembles.length);  handleScroll({    event,    fetchFunction: paginationFetch,    itemsCount: state.getAssemblesCount,    itemsLength: state.getAssembles.length,    state: state,    scrollElement: '.scroll-wrapper__slot'  });};// Формируем заявку в архивеconst shapeBid = async (): Promise<void> => {  const data = state.getAssembles.map(el => {    return {      name: el?.entity?.name || null,      id: el?.entity?.id || null,      kilvo: el.kolvo_shipments || 0    };  });  showMessage('', 'Обработка началась, дождитесь результата...', '');  const res = await metalWorkingStore.fetchMetalloworkShapeBid(data);  if (!res || !res.pathZip)    return showMessage('', 'Не удалось сформировать заявку', 'w');  showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');  window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');};const uploadToExcel = (): void => {  let dt: any = new Date().toLocaleString('ru-RU').split(', ');  dt = dt.join('_');  const tablebody = document.getElementById('tablebody');  const formatName = `Операция "${props.operationName}" от ${dt}`;  const workbook = XLSX.utils.table_to_book(tablebody, {    sheet: 'sheet'  });  const wscols = Array.from({ length: 16 }, (_, inx) => {    if (inx === 0) return { wch: 5 };    return { wch: 20 };  });  const sheet = workbook.Sheets['sheet'];  sheet['!cols'] = wscols;  sheet['!cols'][5] = { hidden: true };  sheet['!cols'][10] = { hidden: true };  sheet['!cols'][16] = { hidden: true };  sheet['!cols'][17] = { hidden: true };  sheet['!cols'][18] = { hidden: true };  sheet['!rows'][0] = { hpt: 25, hpx: 25, level: 2 };  sheet['!rows'][1] = { hpt: 30, hpx: 30, level: 2 };  sheet['A2'] = { t: 's', v: formatName };  const wopts = {    bookType: 'xlsx',    bookSST: false,    type: 'base64'  };  const wbout = XLSX.write(workbook, wopts as any);  const mediaType =    'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' +    wbout;  window.location.href = mediaType;};const typeOrderFiltering = (filter: OrderTypeEnum): void => {  state.filteringType = filter;  setPath();};/** * Сбрасывает пагинацию, сохраняя отображаемые строки до успешного ответа. */const clearPaginationData = (): void => {  assembleStore.clearAssemble();  state.currentPage = 0;};const setPath = (): void => {  const parentIds: IParentItems[] = [    ...state.byParents.cbedIds.map(id => ({      id,      type: EntityTypes.cbed as EntityTypes    })),    ...state.byParents.productIds.map(id => ({      id,      type: EntityTypes.product as EntityTypes    })),    ...state.byParents.detalIds.map(id => ({      id,      type: EntityTypes.detal as EntityTypes    }))  ];  const query = {    q: state.searchString || undefined,    status:      state.selectStatusOperation !== AssembleStatus.all        ? state.selectStatusOperation        : undefined,    parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,    ordersIds:      state.filteringType === OrderTypeEnum.buyer        ? state.shipmentIds?.length          ? state.shipmentIds.map(id => id.toString())          : undefined        : state.stockIds?.length          ? state.stockIds.map(id => id.toString())          : undefined,    orderType:      state.shipmentIds?.length || state.stockIds?.length        ? state.filteringType        : undefined  };  setQueries(query);};const paginationFetch = async (): Promise<void> => {  state.currentPage += 1;  const isLoaded = await updateAssembleTypeOperation();  // Возвращаем страницу назад, если пагинация завершилась ошибкой.  if (!isLoaded) state.currentPage = Math.max(0, state.currentPage - 1);};onBeforeMount(async () => {  if (!props.operationId) return router.back();  await usersStore.getAllUsers({    light: true,    checkedCache: false,    includeRole: false  });  await updateAssembleTypeOperation();});onUnmounted(async () => {  assembleStore.clearAssemble();});
</script>
<style scoped>
@import '@/assets/style/order-filters.css';
.assembly-operation {
  display: grid;
  gap: 10px;
  margin-top: 0px;
  align-items: start;
}
.assembly-operation__buttons {
  grid-column: footer;
  justify-self: end;
  display: flex;
  justify-content: start;
  gap: 10px;
}
.order-filter__section {
  --height: calc(100vh - 275px);
  padding: 10px;
  height: var(--height);
  scrollbar-width: none;
}
:deep(.assembly-table-operation) {
  max-height: calc(var(--height) - 30px);
  min-height: 228px;
}
.assembly-operation:has(aside.export-table.assembly__print-choose) {
  grid-template-columns: auto 312px;
  --export-table-offset: 360px;
  overflow-x: hidden;
}
</style>
<template>
  <section
    id="assemble-operation"
    class="assembly-operation"
    :data-testid="props.dataTestid"
  >
    <div
      class="order-filter__with-filters"
      :data-testid="`${props.dataTestid}-WithFilters`"
    >
      <OrderFilter
        class="order-filter"
        data-testid="DeficitCbed-Filters-OrderFilter"
        :selected-ids="selectedOrderIds"
        :subtype-entity="[IzdType.cbed, IzdType.product]"
        :type-entity="state.filteringType"
        @unmount-select="orderFiltering"
        @unmount-type="typeOrderFiltering"
      />
      <div
        class="order-filter-wrapper__filters"
        :data-testid="`${props.dataTestid}-Filters`"
      >
        <ParentFilter
          is-one
          multiple
          :data-testid="`${props.dataTestid}-ParentFilter`"
          :initial-ids="state.initialParentIds"
          :is-show-detal="false"
          @unmount-select="unmountParentFilter"
        />
        <YFilterTag
          data-testid="DeficitCbed-Filters-Status"
          title="Статус: "
          :multiply="false"
          :options="state.statusOperation"
          :selected-values="[state.selectStatusOperation]"
          @change="handleFilterTag"
        />
      </div>
      <div class="assembly-operation__table-layout">
        <div class="order-filter__section">
          <TableOperation
            class="order-filter__table"
            data-testid="TableOperationBody-TableOperation-TableOperation"
            is-assembly
            :is-error-fetch="state.isErrorFetch"
            :is-loading="state.isLoading"
            :is-paginating="state.isScrolling"
            :search-value="state.searchString"
            :selected="state.checkColumns"
            :table-body="state.assemblyOperationBodyItems"
            :table-header="operationTableHead"
            @unmount-pagination="callPagination"
            @unmount-refresh="unmountRefresh"
            @unmount-search="handleSearch"
          />
        </div>
        <div class="assembly-operation__buttons no-print">
          <YTooltip
            position="top-center"
            :hint="excelButtonDisabledReason"
            :is-can-show="Boolean(excelButtonDisabledReason)"
          >
            <YButton
              class="assembly__button"
              data-testid="TableOperationBody-Button-SelectTableColumns"
              size="small"
              :disabled="state.openPrint || isExporting"
              @click="openExcelColumnSelection"
            >
              Экспорт в EXCEL
            </YButton>
          </YTooltip>
          <YButton
            data-testid="TableOperationBody-Button-ShapeBid"
            size="small"
            disabled
            @click="shapeBid"
          >
            Сформировать заявку
          </YButton>
        </div>
        <ShiftTransition>
          <div
            v-if="state.openPrint"
            class="assembly-operation__excel-column-selection no-print"
          >
            <ExportTable
              translation-prefix="tableOperation"
              :check-columns="state.checkColumns"
              :columns="assemblyOperationHeader"
              :data-testid="`${props.dataTestid}`"
              :type="ExportTypesEnum.excel"
              @unmount-cancel="state.openPrint = false"
              @unmount-select="unmountChooseColumns"
            >
              <template #title>Выбор столбцов</template>
              <template #description>
                Укажите, какие столбцы попадут в Excel
              </template>
              <template #active-button>
                <YTooltip
                  position="top-center"
                  :hint="exportDisabledReason"
                  :is-can-show="Boolean(exportDisabledReason)"
                >
                  <YButton
                    class="export-table__table-button"
                    size="little"
                    :aria-label="
                      exportDisabledReason
                        ? `Экспортировать. ${exportDisabledReason}`
                        : 'Экспортировать'
                    "
                    :data-testid="`${props.dataTestid}-Buttons-Export`"
                    :disabled="state.checkColumns.size === 0 || isExporting"
                    @click="exportAssemblyOperationsToExcel"
                  >
                    Экспортировать
                  </YButton>
                </YTooltip>
              </template>
            </ExportTable>
          </div>
        </ShiftTransition>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';import { showMessage } from '@/utils/';import { onBeforeMount, reactive, computed, onUnmounted, watch } from 'vue';import { handleScroll } from '@/utils/pagination';import { useOperationTable } from './extenstions/use-operation-table';import { useRouter } from 'vue-router';import { useAssembleStore } from '@/stores/assemble';import { useMetalworkingStore } from '@/stores/metaloworking';import { useUsersStore } from '@/stores/users';import { useStockOrderStore } from '@/stores/stock-order';import { useShipmentStore } from '@/stores/shipments';import TableOperation from '@/components/Assembly/TableOperation.vue';import ParentFilter from '@/UI/ParentFilter.vue';import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';import useFilters from '@/extensions/filters/use-filter';import {  AssembleStatus,  EntityTypes,  ExcelExportReportType,  IzdType} from '@pksep/zod-shared';import type {  AssemblyOperationExcelExportColumn,  GetAssembleByOperationPaginationDtoZodType} from '@pksep/zod-shared';import { IParentItems } from '@/UI/interfaces/parent-filter';import type { ITableOperationBodyProps } from '@/components/Assembly/interfaces/interfaces';import { OrderTypeEnum } from '@/views/Production/ProductionTask/enums/enum';import ExportTable from '@/UI/ExportTable/ExportTable.vue';import ShiftTransition from '@/UI/Transitions/ShiftTransition.vue';import { ExportTypesEnum } from '@/UI/ExportTable/interface/interface';import useExcelExport from '@/extensions/excel-export/use-excel-export';const { assemblyTableOperationBodyItem, operationTableHead } =  useOperationTable();const shipmentStore = useShipmentStore();const stockStore = useStockOrderStore();const usersStore = useUsersStore();const router = useRouter();const { setQueries } = useFilters();const metalWorkingStore = useMetalworkingStore();const assembleStore = useAssembleStore();const { exportDisabledReason, isExporting, startExcelExport } =  useExcelExport();const props = withDefaults(defineProps<ITableOperationBodyProps>(), {});const parseInitialParentIds = (): IParentItems[] => {  const raw = props.parentIds;  if (!raw) return [];  try {    return JSON.parse(raw) as IParentItems[];  } catch {    return [];  }};const initialParentIds = parseInitialParentIds();const getInitialByParents = () => {  const result = {    productIds: [] as number[],    cbedIds: [] as number[],    detalIds: [] as number[]  };  for (const item of initialParentIds) {    switch (item.type) {      case EntityTypes.cbed:        result.cbedIds.push(item.id);        break;      case EntityTypes.product:        result.productIds.push(item.id);        break;      case EntityTypes.detal:        result.detalIds.push(item.id);        break;    }  }  return result;};const parseInitialOrdersIds = (): number[] => {  const raw = props.ordersIds;  if (!raw) return [];  try {    if (Array.isArray(raw)) return raw.map(id => Number(id));    return JSON.parse(raw as string).map((id: any) => Number(id));  } catch {    if (typeof raw === 'string') return [Number(raw)];    return [];  }};const initialOrdersIds = parseInitialOrdersIds();const state = reactive({  isLoading: true,  isErrorFetch: false,  currentPage: 0,  isScrolling: false,  filteringType: props.orderType || OrderTypeEnum.buyer,  shipmentIds:    props.orderType === OrderTypeEnum.buyer || !props.orderType      ? initialOrdersIds      : null,  stockIds: props.orderType === OrderTypeEnum.sclad ? initialOrdersIds : null,  cbedIds: [],  productIds: [],  statusOperation: [    {      label: AssembleStatus.calculating,      value: AssembleStatus.calculating,      type: 'orange'    },    {      label: AssembleStatus.processing,      value: AssembleStatus.processing,      type: 'blue'    }  ],  selectStatusOperation: (props.status as AssembleStatus) || AssembleStatus.all,  byParents: getInitialByParents(),  initialParentIds,  searchString: props.q || '',  openPrint: false,  checkColumns: new Set() as Set<string | number>,  assembly_set: null,  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),  getAssembles: computed(() => assembleStore.getAssembles),  getUsers: computed(() => usersStore.getUsers),  getUsersForMultiselect: computed(() =>    usersStore.getUsers.map(user => user.login)  ),  selectedUsers: [],  assemblyOperationBodyItems: [],  isShowShipments: false});const selectedOrderIds = computed(() =>  state.filteringType === OrderTypeEnum.buyer    ? (state.shipmentIds as number[]) || []    : (state.stockIds as number[]) || []);const assemblyOperationHeader = operationTableHead.header  .filter(    item => !item.label.startsWith('popover') && item.label !== 'createMark'  )  .map(item => ({    field: item.label,    label: item.label  }));watch([() => state.selectStatusOperation, () => state.byParents], async () => {  clearPaginationData();  await updateAssembleTypeOperation();});/** * Возвращает причину, по которой нельзя повторно запустить настройку экспорта. */const excelButtonDisabledReason = computed(() => {  // Во время выбора столбцов повторное открытие панели недоступно.  if (state.openPrint) return 'Сначала закончите настройку столбцов';  // Во время очереди показываем пользователю общую причину блокировки.  return exportDisabledReason.value;});/** * Открывает выбор столбцов для Excel-экспорта сборки по операциям. */const openExcelColumnSelection = (): void => {  // Используем существующую боковую панель настройки столбцов.  state.openPrint = true;};/** * Возвращает текущие фильтры таблицы без номера страницы. * @returns Фильтры стандартной серверной выборки сборки по операциям. */const getAssemblyOperationFilters = (): Omit<  GetAssembleByOperationPaginationDtoZodType,  'page'> => {  // Выбранные заказы зависят от активного типа заказчика.  const orderIds =    state.filteringType === OrderTypeEnum.buyer      ? state.shipmentIds      : state.stockIds;  const byOrder = orderIds?.length    ? {        orderId: orderIds,        customer: state.filteringType      }    : undefined;  return {    byParents: state.byParents,    byOrder,    searchString: state.searchString,    operationId: Number(props.operationId),    status: state.selectStatusOperation,    sort: []  };};/** * Преобразует групповой выбор экранной таблицы в фактические Excel-колонки. * @returns Выбранные конечные колонки в пользовательском порядке. */const getAssemblyOperationExcelColumns =  (): AssemblyOperationExcelExportColumn[] => {    // Группы времени и отметок раскрываются в те же подколонки, что видны в таблице.    return Array.from(state.checkColumns).flatMap(column => {      if (column === 'articl') return ['designation'];      if (column === 'timeNorm') return ['preTime', 'auxTime', 'mainTime'];      if (column === 'marks') {        return ['dateExecution', 'countOfComplete', 'executor'];      }      return [column as AssemblyOperationExcelExportColumn];    });  };/** * Ставит полный отчёт сборки по операциям в общую очередь экспорта. */const exportAssemblyOperationsToExcel = async (): Promise<void> => {  // Сервер повторит текущую фильтрацию для всей выборки, а не только видимых строк.  const isQueued = await startExcelExport({    reportType: ExcelExportReportType.assemblyOperationList,    columns: getAssemblyOperationExcelColumns(),    filters: getAssemblyOperationFilters()  });  if (isQueued) {    // Задание принято: возвращаем пользователя к таблице, файл продолжает формироваться.    state.checkColumns.clear();    state.openPrint = false;  }};/** * Загружает текущую страницу сборочных операций. */const updateAssembleTypeOperation = async (): Promise<boolean> => {  // Показываем полный skeleton только при загрузке первой страницы.  if (state.currentPage === 0) state.isLoading = true;  // Скрываем предыдущую ошибку перед запросом.  state.isErrorFetch = false;  try {    // Запрашиваем текущую страницу сборочных операций.    const result = await assembleStore.fetchAllAssembleTypeOperationPagination({      ...getAssemblyOperationFilters(),      page: state.currentPage    });    if (!result) {      // Пустой ответ также считаем ошибкой загрузки данных.      state.isErrorFetch = true;      return false;    }    // Обновляем строки только после успешного ответа API.    state.assemblyOperationBodyItems = updateAssemblyItems();    return true;  } catch {    // Сохраняем текущие строки и показываем встроенную ошибку таблицы.    state.isErrorFetch = true;    return false;  } finally {    // Скрываем полный skeleton независимо от результата запроса первой страницы.    if (state.currentPage === 0) state.isLoading = false;  }};/** * Повторно загружает сборочные операции после ошибки. */const unmountRefresh = async (): Promise<void> => {  // Повторяем запрос с текущими фильтрами и страницей.  await updateAssembleTypeOperation();};const unmountChooseColumns = (columns: Set<string | number>): void => {  state.checkColumns = columns;};const handleFilterTag = (value: AssembleStatus[]): void => {  if (value.length === 0) {    state.selectStatusOperation = AssembleStatus.all;  } else {    state.selectStatusOperation = value[0];  }  setPath();};const handleSearch = async (str: string): Promise<void> => {  state.searchString = str;  setPath();  clearPaginationData();  await updateAssembleTypeOperation();};const unmountParentFilter = (  value: IParentItems | IParentItems[] | null): void => {  state.byParents = {    cbedIds: [],    detalIds: [],    productIds: []  };  if (!value) {    setPath();    return;  }  const addToFilter = (value: IParentItems): void => {    switch (value.type) {      case EntityTypes.cbed:        state.byParents.cbedIds.push(value.id);        break;      case EntityTypes.product:        state.byParents.productIds.push(value.id);        break;      case EntityTypes.detal:        state.byParents.detalIds.push(value.id);        break;      default:        break;    }  };  if (Array.isArray(value)) {    for (const item of value) {      addToFilter(item);    }  } else {    addToFilter(value);  }  setPath();};/** * Обновляет фильтр заказов и перезагружает таблицу сборочных операций. * @param ids Идентификаторы выбранных заказов. */const orderFiltering = async (ids: number[]): Promise<void> => {  // Очищаем ранее выбранные заказы покупателей.  state.shipmentIds = null;  // Очищаем связанные сборочные единицы.  state.cbedIds = [];  // Очищаем связанные изделия.  state.productIds = [];  // Сохраняем выбранные идентификаторы в соответствии с типом заказа.  if (state.filteringType === OrderTypeEnum.buyer) {    state.shipmentIds = ids;  } else if (state.filteringType === OrderTypeEnum.sclad) {    state.stockIds = ids;  }  // Показываем skeleton на время подготовки фильтра и обновления таблицы.  state.isLoading = true;  try {    // Загружаем связанные сущности для каждого выбранного заказа.    for (const id of ids) {      const entity = await getShipments(id);      // Добавляем связанные сборочные единицы в фильтр таблицы.      state.cbedIds = [...state.cbedIds, ...entity.cbed];      // Добавляем связанные изделия в фильтр таблицы.      state.productIds = [...state.productIds, ...entity.product];    }    // Сбрасываем пагинацию перед применением нового фильтра.    clearPaginationData();    // Загружаем первую страницу с обновленными параметрами.    await updateAssembleTypeOperation();    // Синхронизируем параметры фильтра с адресной строкой.    setPath();  } finally {    // Скрываем skeleton независимо от результата подготовки фильтра.    state.isLoading = false;  }};/** * Возвращает идентификаторы сущностей, связанных с выбранным заказом. * @param shipmentsId Идентификатор заказа покупателя или склада. */const getShipments = async (shipmentsId: number) => {  // Подготавливаем пустые списки связанных сущностей.  const entityIds = {    cbed: [],    product: []  };  // Для заказа покупателя загружаем связанные сущности через API.  if (state.filteringType === OrderTypeEnum.buyer) {    const res = await shipmentStore.fetchAllIzdToShipments(shipmentsId);    // Извлекаем идентификаторы сборочных единиц из ответа.    const cbedIds =      res.cbeds?.map((cbed: any) => cbed?.id).filter(Boolean) || [];    // Преобразуем связанное изделие в список идентификаторов.    const productIds = res.product ? [res.product.id] : [];    // Сохраняем найденные сборочные единицы.    entityIds.cbed = cbedIds;    // Сохраняем найденные изделия.    entityIds.product = productIds;  } else if (state.filteringType === OrderTypeEnum.sclad) {    // Для заказа склада извлекаем связанные сущности из локального store.    stockStore.getStockOrders      .filter(stock => shipmentsId === stock.id)      .flatMap(stock =>        stock.items          .map(item => {            const cbedId = item.cbed_id !== null ? item.cbed_id : undefined;            const productId =              item.product_id !== null ? item.product_id : undefined;            return { cbedId, productId };          })          .filter(Boolean)          .map(item => {            if (item.cbedId) entityIds.cbed.push(item.cbedId);            if (item.productId) entityIds.product.push(item.productId);          })      );  }  // Возвращаем связанные сущности для формирования фильтра таблицы.  return entityIds;};const updateAssemblyItems = (): any => {  const existingIds = {    cbedIds: new Set(),    productIds: new Set()  };  if (state.currentPage !== 0) {    for (const item of state.assemblyOperationBodyItems) {      if (item.type === EntityTypes.cbed) {        existingIds.cbedIds.add(item.entityId);      } else if (item.type === EntityTypes.product) {        existingIds.productIds.add(item.entityId);      }    }  }  const newItems = [];  for (const assembly of state.getAssembles) {    const newItem = assemblyTableOperationBodyItem(assembly, state.getUsers);    if (      !existingIds.cbedIds.has(newItem.entityId) &&      newItem.type === EntityTypes.cbed    ) {      newItems.push(newItem);    }    if (      !existingIds.productIds.has(newItem.entityId) &&      newItem.type === EntityTypes.product    ) {      newItems.push(newItem);    }  }  const updatedList =    state.currentPage === 0      ? newItems      : state.assemblyOperationBodyItems.concat(newItems);  for (let i = 0; i < updatedList.length; i++) {    updatedList[i].number = i + 1;  }  return updatedList;};const callPagination = (event: Event): void => {  console.log(state.getAssemblesCount, state.getAssembles.length);  handleScroll({    event,    fetchFunction: paginationFetch,    itemsCount: state.getAssemblesCount,    itemsLength: state.getAssembles.length,    state: state,    scrollElement: '.scroll-wrapper__slot'  });};// Формируем заявку в архивеconst shapeBid = async (): Promise<void> => {  const data = state.getAssembles.map(el => {    return {      name: el?.entity?.name || null,      id: el?.entity?.id || null,      kilvo: el.kolvo_shipments || 0    };  });  showMessage('', 'Обработка началась, дождитесь результата...', '');  const res = await metalWorkingStore.fetchMetalloworkShapeBid(data);  if (!res || !res.pathZip)    return showMessage('', 'Не удалось сформировать заявку', 'w');  showMessage('', 'Заявка сформирована. Дождитесь загрузки.', 's');  window.open(`${PATH_TO_FILE_CDN}/${res.pathZip}`, '_blank');};const typeOrderFiltering = (filter: OrderTypeEnum): void => {  state.filteringType = filter;  setPath();};/** * Сбрасывает пагинацию, сохраняя отображаемые строки до успешного ответа. */const clearPaginationData = (): void => {  assembleStore.clearAssemble();  state.currentPage = 0;};const setPath = (): void => {  const parentIds: IParentItems[] = [    ...state.byParents.cbedIds.map(id => ({      id,      type: EntityTypes.cbed as EntityTypes    })),    ...state.byParents.productIds.map(id => ({      id,      type: EntityTypes.product as EntityTypes    })),    ...state.byParents.detalIds.map(id => ({      id,      type: EntityTypes.detal as EntityTypes    }))  ];  const query = {    q: state.searchString || undefined,    status:      state.selectStatusOperation !== AssembleStatus.all        ? state.selectStatusOperation        : undefined,    parentIds: parentIds.length ? JSON.stringify(parentIds) : undefined,    ordersIds:      state.filteringType === OrderTypeEnum.buyer        ? state.shipmentIds?.length          ? state.shipmentIds.map(id => id.toString())          : undefined        : state.stockIds?.length          ? state.stockIds.map(id => id.toString())          : undefined,    orderType:      state.shipmentIds?.length || state.stockIds?.length        ? state.filteringType        : undefined  };  setQueries(query);};const paginationFetch = async (): Promise<void> => {  state.currentPage += 1;  const isLoaded = await updateAssembleTypeOperation();  // Возвращаем страницу назад, если пагинация завершилась ошибкой.  if (!isLoaded) state.currentPage = Math.max(0, state.currentPage - 1);};onBeforeMount(async () => {  if (!props.operationId) return router.back();  await usersStore.getAllUsers({    light: true,    checkedCache: false,    includeRole: false  });  await updateAssembleTypeOperation();});onUnmounted(async () => {  assembleStore.clearAssemble();});
</script>
<style scoped>
@import '@/assets/style/order-filters.css';
.assembly-operation {
  display: grid;
  gap: 10px;
  margin-top: 0px;
  align-items: start;
}
.assembly-operation__buttons {
  grid-area: footer;
  justify-self: end;
  display: flex;
  justify-content: start;
  gap: 10px;
}
.order-filter__with-filters {
  grid-template-areas: 'filter filters' 'table-layout table-layout';
}
.order-filter__with-filters:has(.order-filter_open) {
  grid-template-areas: 'filter filters' 'filter table-layout';
}
.assembly-operation__table-layout {
  position: relative;
  grid-area: table-layout;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: 'table' 'footer';
  row-gap: 15px;
  min-width: 0;
}
.assembly-operation__table-layout:has(
    > .assembly-operation__excel-column-selection
  ) {
  grid-template-columns: minmax(0, 1fr) 312px;
  grid-template-areas: 'table .' 'footer .';
  column-gap: 10px;
}
.order-filter-wrapper__filters {
  grid-area: filters;
}
.order-filter__section {
  grid-area: table;
  --height: calc(100vh - 275px);
  padding: 10px;
  height: var(--height);
  scrollbar-width: none;
}
:deep(.assembly-table-operation) {
  max-height: calc(var(--height) - 30px);
  min-height: 228px;
}
.assembly-operation__excel-column-selection {
  position: absolute; /* Выбор столбцов прокручивается под фиксированным хэдером (10). */
  z-index: 9;
  inset: 0 0 0 auto;
  box-sizing: border-box;
  width: 312px;
  min-height: 0;
  overflow: hidden;
}
.assembly-operation__excel-column-selection :deep(aside.export-table) {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  align-content: stretch;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
}
.assembly-operation__excel-column-selection
  :deep(.export-table__table-wrapper) {
  height: auto;
  max-height: none;
  min-height: 0;
  overflow: hidden;
}
.assembly-operation__excel-column-selection :deep(.export-table__table) {
  height: 100%;
  max-height: 100%;
  min-height: 0;
  --scroll-wrapper-height: 100% !important;
  --scroll-wrapper-max-height: 100% !important;
}
.assembly-operation__excel-column-selection :deep(.scroll-wrapper),
.assembly-operation__excel-column-selection
  :deep(.scroll-wrapper__vertical-wrapper),
.assembly-operation__excel-column-selection
  :deep(.scroll-wrapper__horizont-wrapper) {
  height: 100%;
  min-height: 0;
}
.assembly-operation__excel-column-selection :deep(.scroll-wrapper__slot) {
  height: 100% !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto;
}
</style>
