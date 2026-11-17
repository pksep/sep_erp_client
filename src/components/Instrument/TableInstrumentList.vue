<template>
  <Filter
    data-tour-id="TableInstrumentList-Filter-Filtr1-1"
    disable-sort-by-own
    :hide-sort-by-own="route.name === 'basetools'"
    :initial-filter-params="state.filterParams"
    @unmount="unmountFilterParams"
  />

  <div class="switch">
    <YSwitch
      class="switch__block"
      data-tour-id="BaseTools-InstanceSwitch"
      :default-value="state.instruments[state.instanceType]"
      :items="state.instruments"
      @change="({ index }) => instansTools(index)"
    />
  </div>

  <div class="tables">
    <PaginationTable
      data-tour-id="BaseTools-TableType"
      title="Тип (Инструмента или оснастки)"
      :count="state.allTypeInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :is-error-fetch="state.tableLoaders.type.isErrorFetch"
      :is-loading="state.tableLoaders.type.isLoading"
      :is-paginating="state.tableLoaders.type.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allTypeInstrument"
      :search-string="state.search.type"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearTypeInstrument"
    />

    <PaginationTable
      data-tour-id="BaseTools-TableSubtype"
      title="Подтип"
      :count="state.allSubtypeInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
      :is-loading="state.tableLoaders.subType.isLoading"
      :is-paginating="state.tableLoaders.subType.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allSubtypeInstrument"
      :search-string="state.search.subType"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearSubtypeInstrument"
    />

    <PaginationTable
      data-tour-id="BaseTools-TableInstrument"
      title="Наименование (Марка/Типоразмер)"
      :count="state.allInstrumentCount"
      :filter-params="state.filterParams"
      :instans="state.instanceType"
      :is-error-fetch="state.tableLoaders.instrument.isErrorFetch"
      :is-loading="state.tableLoaders.instrument.isLoading"
      :is-paginating="state.tableLoaders.instrument.isPaginating"
      :item-id="state.selectEntities.itemId"
      :items="state.allInstruments"
      :search-string="state.search.instrument"
      :show-search="true"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="clickItem"
      @dbchange="dbClickItem"
      @pagination-function="paginationFunction.instrument"
      @unmount-clear-items="clearInstrument"
    />
    <ModalInstrumentInformation
      :id="state.selectEntities.itemId"
      :open="state.showInstrument"
      @unmount-close="state.showInstrument = false"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, reactive, watch } from 'vue';

import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import Filter from '@/UI/Filter.vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import {
  ITableInstrumentList,
  ITableInstrumentListEmits,
  TInstrumentSelectionParams
} from '@/components/Instrument/interfaces/interfaces';
import type { ModelNameInstrument } from '@pksep/zod-shared';
import { useRoute } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  getQueryNumber,
  getQueryString,
  setQueryBoolean,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import { useInstrumentTable } from '@/extensions/use-instrument-table';

const ModalInstrumentInformation = defineAsyncComponent(
  () => import('@/components/Instrument/ModalInstrumentInformation.vue')
);

const instrumentTable = useInstrumentTable();
const route = useRoute();
const { setQueries } = useFilters();

const props = withDefaults(defineProps<ITableInstrumentList>(), {
  instanceTypeIndex: 0,
  noFilter: false,
  hiddenIds: () => []
});

const emits = defineEmits<ITableInstrumentListEmits>();
const shouldUseSavedFilters = route.name === 'basetools' && !props.noFilter;
const canSaveFilters = computed(() => shouldUseSavedFilters);
type TInstrumentTableKey = 'type' | 'subType' | 'instrument';

const state = reactive({
  showInstrument: false,
  instanceType: shouldUseSavedFilters
    ? getQueryNumber(route.query.toolsInstance, props.instanceTypeIndex)
    : props.instanceTypeIndex,
  filterParams: {
    isSortedByAttention:
      shouldUseSavedFilters && getQueryBoolean(route.query.toolsAttention),
    isSortedByDate:
      shouldUseSavedFilters && getQueryBoolean(route.query.toolsDate),
    isSortedByOwn:
      shouldUseSavedFilters && getQueryBoolean(route.query.toolsOwn),
    isDiscontinued: false
  },
  search: {
    type: shouldUseSavedFilters ? getQueryString(route.query.toolsTypeQ) : '',
    subType: shouldUseSavedFilters
      ? getQueryString(route.query.toolsSubTypeQ)
      : '',
    instrument: shouldUseSavedFilters ? getQueryString(route.query.toolsQ) : ''
  },
  instruments: ['Все', 'Инструмент', 'Оснастка', 'Мерительный инструмент'],
  unmountPagination: {
    type: null,
    subType: null,
    instrument: null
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
    instrument: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    }
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  },
  allTypeInstrument: computed(() => instrumentTable.allTypeInstrument),
  allSubtypeInstrument: computed(() => instrumentTable.allSubtypeInstrument),
  allInstruments: computed(() =>
    instrumentTable.allInstruments.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  allTypeInstrumentCount: computed(
    () => instrumentTable.allTypeInstrumentCount
  ),
  allSubtypeInstrumentCount: computed(
    () => instrumentTable.allSubtypeInstrumentCount
  ),
  allInstrumentCount: computed(() => instrumentTable.allInstrumentCount)
});

const subtypeInstrument = computed(() => state.instanceType);

/** Передаёт id выбранного инструмента без запроса отдельной записи. */
const clickItem = (parametrs: TInstrumentSelectionParams): void => {
  if (parametrs.type === PaginationTableTypes.type) {
    // Повторный клик снимает выбор типа инструмента.
    if (state.selectEntities.typeId === parametrs.id) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }

    // Смена типа очищает выбор в зависимых таблицах.
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    // Повторный клик снимает выбор подтипа инструмента.
    if (state.selectEntities.subTypeId === parametrs.id) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }

    // Смена подтипа очищает выделение строки инструмента.
    state.selectEntities.itemId = null;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    // Таблица и родитель получают один и тот же id выбранной строки.
    state.selectEntities.itemId = parametrs.id;
    emits('unmount-set', parametrs.id);
  }
};

/** Находит инструмент по id среди уже загруженных строк таблицы. */
const getInstrumentById = (id: number): ModelNameInstrument | undefined => {
  // Скрытые и отсутствующие строки не доступны для выбора родителем.
  return state.allInstruments.find(instrument => instrument.id === id);
};

const clearTypeInstrument = () => {
  instrumentTable.clearTypeInstrument();
};
const clearSubtypeInstrument = () => {
  instrumentTable.clearSubtypeInstrument();
};
const clearInstrument = () => {
  instrumentTable.clearInstrument();
};

/**
 * Обновляет выбранный switch типа инструмента и сохраняет его в query.
 * @param index Индекс выбранного раздела инструмента.
 */
const instansTools = index => {
  // Меняем тип инструмента для следующих запросов таблиц.
  state.instanceType = index;

  // Сохраняем switch только на основной странице базы инструмента.
  if (canSaveFilters.value) {
    setQueries({
      toolsInstance: String(index)
    });
  }
};

/**
 * Обновляет chip-фильтры инструмента и сохраняет их в query.
 * @param filter Новое состояние фильтра по отметке, дате и владельцу.
 */
const unmountFilterParams = async filter => {
  // Передаем новые фильтры в таблицы.
  state.filterParams = filter;

  // Не пишем query, когда компонент используется вне страницы базы инструмента.
  if (!canSaveFilters.value) return;

  // Сохраняем только активные chip-фильтры.
  setQueries({
    toolsAttention: setQueryBoolean(filter.isSortedByAttention),
    toolsDate: setQueryBoolean(filter.isSortedByDate),
    toolsOwn: setQueryBoolean(filter.isSortedByOwn)
  });
};

/**
 * Сохраняет поисковую строку конкретной таблицы инструмента.
 * @param key Ключ таблицы в локальном состоянии поиска.
 * @param searchString Новая поисковая строка.
 */
const saveSearchQuery = (
  key: keyof typeof state.search,
  searchString: string
): void => {
  // Поддерживаем локальное состояние поиска актуальным.
  state.search[key] = searchString;

  // Query сохраняется только для страницы базы инструмента.
  if (!canSaveFilters.value) return;

  // Связываем таблицы с их query-параметрами.
  const queryKey = {
    type: 'toolsTypeQ',
    subType: 'toolsSubTypeQ',
    instrument: 'toolsQ'
  }[key];

  // Пустая строка удаляет параметр из адреса.
  setQueries({
    [queryKey]: setQueryString(searchString)
  });
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams);

/**
 * Включает нужный skeleton для таблицы инструмента.
 * @param key Ключ таблицы, для которой запускается запрос.
 * @param data Параметры пагинации текущей таблицы.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (key: TInstrumentTableKey, data): boolean => {
  // Страницы больше нулевой считаем догрузкой по пагинации.
  const isPaginating = Boolean(data?.page > 0);

  // Полный скелетон показываем только для первой страницы.
  state.tableLoaders[key].isLoading = !isPaginating;

  // Нижний скелетон показываем только при догрузке следующей страницы.
  state.tableLoaders[key].isPaginating = isPaginating;

  // Возвращаем тип загрузки, чтобы корректно снять состояние в finally.
  return isPaginating;
};

/**
 * Выключает skeleton таблицы инструмента после завершения запроса.
 * @param key Ключ таблицы, для которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TInstrumentTableKey,
  isPaginating: boolean
): void => {
  // Всегда снимаем состояние пагинации после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный loader снимаем только для запросов первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Обновляет данные конкретной таблицы и держит skeleton до конца запроса.
 * @param key Ключ таблицы инструмента.
 * @param data Параметры пагинации и поиска.
 * @param fn Объект с функцией запроса для useFilterFetch.
 */
const updateTableData = async (
  key: TInstrumentTableKey,
  data,
  fn
): Promise<void> => {
  // Включаем нужный skeleton и запоминаем, был ли запрос пагинационным.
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
    // Снимаем skeleton независимо от результата запроса.
    stopTableLoading(key, isPaginating);
  }
};

const updateFunction = {
  type: type =>
    updateTableData('type', type, {
      fetch: async parametrs =>
        await instrumentTable.fetchAllTypeInstrumentPagination(parametrs)
    }),
  subType: subType =>
    updateTableData('subType', subType, {
      fetch: async parametrs =>
        await instrumentTable.fetchAllSubtypeInstrumentPagination(parametrs)
    }),
  instrument: instrument =>
    updateTableData('instrument', instrument, {
      fetch: async parametrs =>
        await instrumentTable.fetchAllInstrumentPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  async () => {
    clearTypeInstrument();
    clearSubtypeInstrument();
    clearInstrument();
    await updateFunction.type(state.unmountPagination.type);
    await updateFunction.subType(state.unmountPagination.subType);
    await updateFunction.instrument(state.unmountPagination.instrument);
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
  instrument: async data => {
    state.unmountPagination.instrument = data;
    saveSearchQuery('instrument', data.searchString);
    await updateFunction.instrument(state.unmountPagination.instrument);
  }
};

/** Открывает существующую карточку выбранного инструмента. */
const dbClickItem = (id: number): void => {
  // Двойной клик восстанавливает id после второго события click.
  state.selectEntities.itemId = id;

  // Сохраняем прежнюю задержку открытия карточки.
  setTimeout(() => (state.showInstrument = true), 300);
};

defineExpose({
  subtypeInstrument,
  getInstrumentById
});
</script>

<style scoped>
.switch {
  display: flex;
  margin-top: 15px;
  & .switch__block {
    gap: 6px;
  }
}

.tables {
  display: grid;
  margin-top: 15px;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: 480px;
  --base-pagination-table-height: calc(100vh - 302px);
  padding: 12px;
  padding-right: 2px;
}
</style>
