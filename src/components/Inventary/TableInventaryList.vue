<template>
  <Filter
    v-if="props.isFilter"
    data-tour-id="TableInventaryList-Filter-Filtr1-1"
    disable-sort-by-own
    :hide-sort-by-own="route.name === 'inventary'"
    :initial-filter-params="state.filterParams"
    @unmount="unmountFilterParams"
  />
  <div class="tables">
    <PaginationTable
      data-tour-id="BaseInventary-TableType"
      title="Тип"
      :count="state.getTypeInventaryCount"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.type.isErrorFetch"
      :is-loading="state.tableLoaders.type.isLoading"
      :is-paginating="state.tableLoaders.type.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.getTypeInventary"
      :search-string="state.search.type"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearInventaryType"
    />
    <PaginationTable
      data-tour-id="BaseInventary-TableSubtype"
      title="Подтип"
      :count="state.getSubtypeInventaryCount"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
      :is-loading="state.tableLoaders.subType.isLoading"
      :is-paginating="state.tableLoaders.subType.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.getSubtypeInventary"
      :search-string="state.search.subType"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearInventarySubtype"
    />
    <PaginationTable
      data-tour-id="BaseInventary-TableEntity"
      title="Наименование (Марка/Типоразмер)"
      :count="state.getInventaryCount"
      :filter-params="state.filterParams"
      :is-error-fetch="state.tableLoaders.inventary.isErrorFetch"
      :is-loading="state.tableLoaders.inventary.isLoading"
      :is-paginating="state.tableLoaders.inventary.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.getInventary"
      :search-string="state.search.inventary"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dblClickItem"
      @pagination-function="paginationFunction.inventary"
      @unmount-clear-items="clearInventary"
    />
    <ModalInformation
      :id="state.getOneInventary?.id"
      :open="state.showModal"
      @unmount-close="unmountCloseModal"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import {
  computed,
  reactive,
  watch,
  onMounted,
  defineAsyncComponent
} from 'vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import { useInventaryStore } from '@/stores/inventary';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import Filter from '@/UI/Filter.vue';
import { ParametrsType } from '@/UI/types/pagination-table';
import {
  IInventaryTableListProps,
  TInventaryTableKey
} from '@/components/Inventary/interfaces/interfaces';
import { IBasePaginationTableNewEmits } from '@/UI/types/pagination-table';
import { ModelInventary } from '@pksep/zod-shared';
import { useRoute } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  getQueryString,
  setQueryBoolean,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import { useInventaryTable } from '@/extensions/use-inventary-table';

const ModalInformation = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);

const inventaryStore = useInventaryStore();
const inventaryTable = useInventaryTable();
const route = useRoute();
const { setQueries } = useFilters();

const props = withDefaults(defineProps<IInventaryTableListProps>(), {
  hiddenIds: () => [],
  isFilter: true
});
const emits = defineEmits<IBasePaginationTableNewEmits<ModelInventary>>();
const shouldUseSavedFilters = route.name === 'inventary' && props.isFilter;
const canSaveFilters = computed(() => shouldUseSavedFilters);

const state = reactive({
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  getTypeInventary: computed(() => inventaryTable.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryTable.getSubtypeInventary),
  getInventary: computed(() =>
    inventaryTable.getInventary.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  getTypeInventaryCount: computed(() => inventaryTable.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryTable.getSubtypeInventaryCount
  ),
  getInventaryCount: computed(() => inventaryTable.getInventaryCount),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  filterParams: {
    isSortedByAttention:
      shouldUseSavedFilters && getQueryBoolean(route.query.inventaryAttention),
    isSortedByDate:
      shouldUseSavedFilters && getQueryBoolean(route.query.inventaryDate),
    isSortedByOwn:
      shouldUseSavedFilters && getQueryBoolean(route.query.inventaryOwn),
    isDiscontinued: false
  },
  search: {
    type: shouldUseSavedFilters
      ? getQueryString(route.query.inventaryTypeQ)
      : '',
    subType: shouldUseSavedFilters
      ? getQueryString(route.query.inventarySubTypeQ)
      : '',
    inventary: shouldUseSavedFilters
      ? getQueryString(route.query.inventaryQ)
      : ''
  },
  unmountPagination: {
    type: null,
    subType: null,
    inventary: null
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
    inventary: {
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

const unmountCloseModal = (): void => {
  state.showModal = false;
};

const clickItem = async (parametrs: ParametrsType): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;

    state.selectEntities.typeId =
      state.selectEntities.typeId === parametrs.id ? null : parametrs.id;
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    state.selectEntities.itemId = null;

    state.selectEntities.subTypeId =
      state.selectEntities.subTypeId === parametrs.id ? null : parametrs.id;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    if (state.getOneInventary?.id !== parametrs.id && !!parametrs.id)
      await inventaryStore.fetchOneInventary(parametrs.id);
    emits('unmount-set', state.getOneInventary);
  }
};

const dblClickItem = async (id: number): Promise<void> => {
  state.selectEntities.itemId = id;
  setTimeout(() => (state.showModal = true), 300);
};

const clearInventaryType = () => {
  inventaryTable.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryTable.clearInventarySubtype();
};
const clearInventary = () => {
  inventaryTable.clearInventary();
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

/**
 * Включает нужный skeleton для таблицы техники и инвентаря.
 * @param key Ключ таблицы, в которой начался запрос.
 * @param data Параметры пагинации и поиска.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (key: TInventaryTableKey, data): boolean => {
  // Страницы больше нулевой считаем догрузкой по пагинации.
  const isPaginating = Boolean(data?.page > 0);

  // Для первой страницы показываем полный skeleton таблицы.
  state.tableLoaders[key].isLoading = !isPaginating;

  // Для следующих страниц показываем skeleton пагинации.
  state.tableLoaders[key].isPaginating = isPaginating;

  // Возвращаем тип загрузки для корректного завершения состояния.
  return isPaginating;
};

/**
 * Выключает skeleton таблицы техники и инвентаря после завершения запроса.
 * @param key Ключ таблицы, в которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TInventaryTableKey,
  isPaginating: boolean
): void => {
  // Пагинационный skeleton всегда снимаем после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный skeleton снимаем только после загрузки первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Загружает данные таблицы техники и инвентаря и удерживает skeleton до конца запроса.
 * @param key Ключ таблицы техники и инвентаря.
 * @param data Параметры пагинации и поиска.
 * @param fn Объект с fetch-функцией для useFilterFetch.
 */
const updateTableData = async (
  key: TInventaryTableKey,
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

/**
 * Обновляет chip-фильтры техники и инвентаря и сохраняет их в query.
 * @param filter Новое состояние фильтра по отметке, дате и владельцу.
 */
const unmountFilterParams = async filter => {
  // Передаем новые параметры фильтрации в таблицы.
  state.filterParams = filter;

  // Query сохраняем только на основной странице базы инвентаря.
  if (!canSaveFilters.value) return;

  // Неактивные фильтры удаляются из query.
  setQueries({
    inventaryAttention: setQueryBoolean(filter.isSortedByAttention),
    inventaryDate: setQueryBoolean(filter.isSortedByDate),
    inventaryOwn: setQueryBoolean(filter.isSortedByOwn)
  });
};

const updateFunction = {
  type: type =>
    updateTableData('type', type, {
      fetch: async parametrs =>
        await inventaryTable.fetchInventaryTypePagination(parametrs)
    }),
  subType: subType =>
    updateTableData('subType', subType, {
      fetch: async parametrs =>
        await inventaryTable.fetchInventarySubypePagination(parametrs)
    }),
  inventary: inventary =>
    updateTableData('inventary', inventary, {
      fetch: async parametrs =>
        await inventaryTable.fetchInventaryPagination(parametrs)
    })
};

/**
 * Сохраняет поисковую строку конкретной таблицы техники и инвентаря.
 * @param key Ключ таблицы в локальном состоянии поиска.
 * @param searchString Новая поисковая строка.
 */
const saveSearchQuery = (
  key: keyof typeof state.search,
  searchString: string
): void => {
  // Держим локальный поиск синхронизированным с последним вводом пользователя.
  state.search[key] = searchString;

  // Не сохраняем query при использовании таблицы вне основной страницы.
  if (!canSaveFilters.value) return;

  // Связываем таблицы с именами query-параметров.
  const queryKey = {
    type: 'inventaryTypeQ',
    subType: 'inventarySubTypeQ',
    inventary: 'inventaryQ'
  }[key];

  // Пустая строка очищает query.
  setQueries({
    [queryKey]: setQueryString(searchString)
  });
};

watch(
  () => state.filterParams,
  async () => {
    clearInventaryType();
    clearInventarySubtype();
    clearInventary();

    // Запускаем загрузку всех таблиц сразу, чтобы skeleton появился синхронно.
    await Promise.all([
      updateFunction.type(state.unmountPagination.type),
      updateFunction.subType(state.unmountPagination.subType),
      updateFunction.inventary(state.unmountPagination.inventary)
    ]);
  },
  { deep: true }
);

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
  inventary: async data => {
    state.unmountPagination.inventary = data;
    saveSearchQuery('inventary', data.searchString);
    await updateFunction.inventary(state.unmountPagination.inventary);
  }
};

onMounted(async () => {
  inventaryTable.clearCacheInventary();
});
</script>

<style scoped>
.tables {
  display: grid;
  margin-top: 15px;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: 480px;
  --base-pagination-table-height: calc(100vh - 290px);
  padding: 12px;
  padding-right: 2px;
}
</style>
