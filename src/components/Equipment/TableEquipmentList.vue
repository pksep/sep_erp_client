<template>
  <div class="tables" :data-testid>
    <PaginationTable
      data-tour-id="BaseEquipment-TableType"
      title="Тип"
      :count="state.allEquipmentTypeCount"
      :data-testid="`${dataTestid}-TableType`"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.type.isErrorFetch"
      :is-loading="state.tableLoaders.type.isLoading"
      :is-paginating="state.tableLoaders.type.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipmentType"
      :search-string="state.search.type"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearEquipmentType"
    />

    <PaginationTable
      data-tour-id="BaseEquipment-TableSubtype"
      title="Подтип"
      :count="state.allEquipmentSubtypeCount"
      :data-testid="`${dataTestid}-TableSubType`"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
      :is-loading="state.tableLoaders.subType.isLoading"
      :is-paginating="state.tableLoaders.subType.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipmentSubtype"
      :search-string="state.search.subType"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearEquipmentSubtype"
    />
    <PaginationTable
      data-tour-id="BaseEquipment-TableEntity"
      title="Наименование (Марка/Типоразмер)"
      :count="state.allEquipmentCount"
      :data-testid="`${dataTestid}-TableEntity`"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.equipment.isErrorFetch"
      :is-loading="state.tableLoaders.equipment.isLoading"
      :is-paginating="state.tableLoaders.equipment.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allEquipment"
      :search-string="state.search.equipment"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dblclickItem"
      @pagination-function="paginationFunction.equipment"
      @unmount-clear-items="clearEquipment"
    />
    <ModalInformation
      :id="state.selectEntities.itemId"
      :open="state.showModal"
      @unmount-close="state.showModal = false"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, defineAsyncComponent, reactive, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';

import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import {
  ITableEquipmentList,
  ITableEquipmentListEmits,
  TEquipmentSelectionParams,
  TEquipmentTableKey
} from '@/components/Equipment/interfaces/interfaces';
import type { ModelEquipment } from '@pksep/zod-shared';
import { useRoute } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryString,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import { useEquipmentTable } from '@/extensions/use-equipment-table';

const ModalInformation = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);

const props = withDefaults(defineProps<ITableEquipmentList>(), {
  dataTestid: 'TableEquipmentList',
  hiddenIds: () => [],
  isFilters: true,
  isSortedByAttention: false,
  isSortedByDate: false,
  isSortedByOwn: false
});

const equipmentTable = useEquipmentTable();
const route = useRoute();
const { setQueries } = useFilters();
const canSaveFilters = computed(() => route.name === 'baseequipment');

const state = reactive({
  typeId: null,
  subTypeId: null,
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  isDisabled: true,
  filterParams: {
    isSortedByAttention: props.isSortedByAttention,
    isSortedByDate: props.isSortedByDate,
    isSortedByOwn: props.isSortedByOwn,
    isDiscontinued: false
  },
  search: {
    type: getQueryString(route.query.equipmentTypeQ),
    subType: getQueryString(route.query.equipmentSubTypeQ),
    equipment: getQueryString(route.query.equipmentQ)
  },
  allEquipmentType: computed(() => equipmentTable.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentTable.allEquipmentSubtype),
  allEquipment: computed(() =>
    equipmentTable.allEquipment.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  allEquipmentTypeCount: computed(() => equipmentTable.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentTable.allEquipmentSubtypeCount
  ),
  allEquipmentCount: computed(() => equipmentTable.allEquipmentCount),
  unmountPagination: {
    type: null,
    subType: null,
    equipment: null
  },
  tableLoaders: {
    type: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    },
    subType: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    },
    equipment: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    }
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  }
});

const emits = defineEmits<ITableEquipmentListEmits>();

/** Передаёт родителю id выбранной строки без дополнительного запроса. */
const clickItem = (parametrs: TEquipmentSelectionParams): void => {
  if (parametrs.type === PaginationTableTypes.type) {
    // Повторный клик снимает выбор типа оборудования.
    if (state.selectEntities.typeId === parametrs.id) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }

    // Смена типа сбрасывает выделение в зависимых таблицах.
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    // Повторный клик снимает выбор подтипа оборудования.
    if (state.selectEntities.subTypeId === parametrs.id) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }

    // Смена подтипа сбрасывает выбранное оборудование.
    state.selectEntities.itemId = null;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    // Сохраняем выделение строки для таблицы и передаём тот же id родителю.
    state.selectEntities.itemId = parametrs.id;
    emits('unmount-set', parametrs.id);
  }
};

/** Находит уже загруженное оборудование по id для родительского обработчика. */
const getEquipmentById = (id: number): ModelEquipment | undefined => {
  // Читаем ту же коллекцию, из которой построены строки таблицы.
  return state.allEquipment.find(equipment => equipment.id === id);
};

defineExpose({ getEquipmentById });

/** Открывает существующую карточку выбранного оборудования. */
const dblclickItem = (id: number): void => {
  // Двойной клик также восстанавливает выделение после второго click.
  state.selectEntities.itemId = id;

  // Задержка сохраняет текущую последовательность событий таблицы.
  setTimeout(() => (state.showModal = true), 300);
};

const clearEquipmentType = () => {
  equipmentTable.clearEquipmentType();
};
const clearEquipmentSubtype = () => {
  equipmentTable.clearEquipmentSubtype();
};
const clearEquipment = () => {
  equipmentTable.clearEquipment();
};

watch(
  [
    () => props.isSortedByAttention,
    () => props.isSortedByDate,
    () => props.isSortedByOwn
  ],
  () => {
    state.filterParams.isSortedByAttention = props.isSortedByAttention;
    state.filterParams.isSortedByDate = props.isSortedByDate;
    state.filterParams.isSortedByOwn = props.isSortedByOwn;
  }
);

watch(
  () => state.filterParams,
  async () => {
    clearEquipmentType();
    clearEquipmentSubtype();
    clearEquipment();

    // Запускаем загрузку всех таблиц сразу, чтобы skeleton появился синхронно.
    await Promise.all([
      updateFunction.type(state.unmountPagination.type),
      updateFunction.subType(state.unmountPagination.subType),
      updateFunction.equipment(state.unmountPagination.equipment)
    ]);
  },
  { deep: true }
);

const updateDataFetch = async (data, fn) =>
  await useFilterFetch(data, fn, state.filterParams);

/**
 * Включает нужный skeleton для таблицы оборудования.
 * @param key Ключ таблицы, в которой начался запрос.
 * @param data Параметры пагинации и поиска.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (key: TEquipmentTableKey, data): boolean => {
  // Страницы больше нулевой считаем догрузкой по пагинации.
  const isPaginating = Boolean(data?.page > 0);

  // Для первой страницы показываем полный skeleton таблицы.
  state.tableLoaders[key].isLoading = !isPaginating;

  // Для следующих страниц показываем skeleton пагинации.
  state.tableLoaders[key].isPaginating = isPaginating;

  // Возвращаем тип загрузки, чтобы корректно снять нужное состояние.
  return isPaginating;
};

/**
 * Выключает skeleton таблицы оборудования после завершения запроса.
 * @param key Ключ таблицы, в которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TEquipmentTableKey,
  isPaginating: boolean
): void => {
  // Пагинационный skeleton всегда снимаем после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный skeleton снимаем только после загрузки первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Загружает данные таблицы оборудования и удерживает skeleton до конца запроса.
 * @param key Ключ таблицы оборудования.
 * @param data Параметры пагинации и поиска.
 * @param fn Объект с fetch-функцией для useFilterFetch.
 */
const updateTableData = async (
  key: TEquipmentTableKey,
  data,
  fn
): Promise<void> => {
  // Включаем подходящий skeleton и запоминаем тип загрузки.
  const isPaginating = startTableLoading(key, data);

  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.tableLoaders[key].isErrorFetch = false;

  try {
    // Выполняем существующую загрузку с учетом chip-фильтров.
    await updateDataFetch(data, fn);
  } catch (error) {
    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (!isAbortError(error)) {
      // Показываем ошибку нужной таблицы, сохраняя текущие строки.
      state.tableLoaders[key].isErrorFetch = true;
    }
  } finally {
    // Снимаем skeleton даже если запрос завершился ошибкой.
    stopTableLoading(key, isPaginating);
  }
};

const updateFunction = {
  type: type =>
    updateTableData('type', type, {
      fetch: async parametrs =>
        await equipmentTable.fetchEquipmentTypePagination(parametrs)
    }),
  subType: subType =>
    updateTableData('subType', subType, {
      fetch: async parametrs =>
        await equipmentTable.fetchEquipmentSubtypePagination(parametrs)
    }),
  equipment: equipment =>
    updateTableData('equipment', equipment, {
      fetch: async parametrs =>
        await equipmentTable.fetchEquipmentPagination(parametrs)
    })
};

/**
 * Сохраняет поисковую строку конкретной таблицы оборудования.
 * @param key Ключ таблицы в локальном состоянии поиска.
 * @param searchString Новая поисковая строка.
 */
const saveSearchQuery = (
  key: keyof typeof state.search,
  searchString: string
): void => {
  // Обновляем локальное состояние поиска для начального значения таблицы.
  state.search[key] = searchString;

  // Query нужен только основной странице базы оборудования.
  if (!canSaveFilters.value) return;

  // Сопоставляем таблицы оборудования с query-параметрами.
  const queryKey = {
    type: 'equipmentTypeQ',
    subType: 'equipmentSubTypeQ',
    equipment: 'equipmentQ'
  }[key];

  // Пустой поиск очищает query-параметр.
  setQueries({
    [queryKey]: setQueryString(searchString)
  });
};

const paginationFunction = {
  type: async data => {
    state.unmountPagination.type = data;
    saveSearchQuery('type', data.searchString);
    await updateFunction.type(state.unmountPagination.type);
  },
  subType: async data => {
    state.unmountPagination.subType = data;
    saveSearchQuery('subType', data.searchString);
    await updateFunction.subType(state.unmountPagination.subType);
  },
  equipment: async data => {
    state.unmountPagination.equipment = data;
    saveSearchQuery('equipment', data.searchString);
    state.unmountPagination.equipment.typeOperationId = props.tOperationId;

    await updateFunction.equipment(state.unmountPagination.equipment);
  }
};
</script>

<style scoped>
.tables {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: 480px;
  --base-pagination-table-height: calc(100vh - 285px);
  padding: 12px;
  padding-right: 2px;
}
</style>
