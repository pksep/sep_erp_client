<template>
  <Filter
    v-if="!props.noFilter"
    disable-sort-by-own
    :data-testid="`${props.dataTestid}-Filter`"
    :initial-filter-params="state.filterParams"
    @unmount="unmountFilterParams"
    data-tour-id="MaterialTableList-Filter-Filtr1-1"
  />
  <div class="switch" :data-testid="`${props.dataTestid}-Switch-Wrapper`">
    <YSwitch
      class="switch__block"
      data-tour-id="BaseMaterials-InstanceSwitch"
      :data-testid="`${props.dataTestid}-Switch`"
      :defaultValue="switchDefaultValue"
      :items="state.materialCategory"
      @change="({ value }) => instansMaterial(value)"
    />
  </div>
  <div
    class="tables material-table-list"
    :data-testid="`${props.dataTestid}-Table-Wrapper`"
  >
    <PaginationTable
      data-tour-id="BaseMaterials-TableType"
      :count="state.getMaterialTypesCount"
      :data-testid="`${props.dataTestid}-Table-Type`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :is-error-fetch="state.tableLoaders.type.isErrorFetch"
      :is-loading="state.tableLoaders.type.isLoading"
      :is-paginating="state.tableLoaders.type.isPaginating"
      :item-id="state.selectEntities.materialId"
      :items="state.allTypeMaterials"
      :search-string="state.search.type"
      :sub-type-id="state.selectEntities.subTypeId"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      :type="PaginationTableTypes.type"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @pagination-function="paginationFunction.type"
      @unmount-clear-items="clearTypeMaterial"
    />
    <PaginationTable
      data-tour-id="BaseMaterials-TableSubtype"
      :count="state.getSubtypeMaterialsCount"
      :data-testid="`${props.dataTestid}-Table-SubType`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :is-error-fetch="state.tableLoaders.subType.isErrorFetch"
      :is-loading="state.tableLoaders.subType.isLoading"
      :is-paginating="state.tableLoaders.subType.isPaginating"
      :item-id="state.selectEntities.materialId"
      :items="state.allSubTypeMaterial"
      :search-string="state.search.subType"
      :sub-type-id="state.selectEntities.subTypeId"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      :type="PaginationTableTypes.subtype"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearSubtypeMaterial"
    />
    <PaginationTable
      data-tour-id="BaseMaterials-TableMaterial"
      title="Наименование (Марка / типоразмер)"
      :count="state.getAllMaterialsCount"
      :data-testid="`${props.dataTestid}-Table-Item`"
      :filter-params="state.filterParams"
      :instans="state.instansLet"
      :is-error-fetch="state.tableLoaders.material.isErrorFetch"
      :is-loading="state.tableLoaders.material.isLoading"
      :is-paginating="state.tableLoaders.material.isPaginating"
      :item-id="state.selectEntities.materialId"
      :items="state.getAllMaterials"
      :search-string="state.search.material"
      :sub-type-id="state.selectEntities.subTypeId"
      :type="PaginationTableTypes.item"
      :type-id="state.selectEntities.typeId"
      @change="change"
      @dbchange="dbChange"
      @pagination-function="paginationFunction.material"
      @unmount-clear-items="clearMaterial"
    />
    <ModalMaterialInformation
      :id="state.materialModalId"
      :data-testid="`${props.dataTestid}-Table-Modal${state.selectEntities.materialId}`"
      :open="state.showModal"
      @close="closeMaterialInformation"
    />
  </div>
</template>
<script setup lang="ts">
import { useMaterialStore } from '@/stores/material';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  reactive,
  watch
} from 'vue';
import Filter from '@/UI/Filter.vue';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { ParametrsType } from '@/UI/types/pagination-table';
import type {
  IMaterialTableListProps,
  IMaterialTableListEmits
} from '@/components/Materials/interfaces/interfaces';
import { useRoute } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryBoolean,
  getQueryNumber,
  getQueryString,
  setQueryBoolean,
  setQueryString
} from '@/extensions/filters/query-filter-utils';

const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);

const materialStore = useMaterialStore();
const route = useRoute();
const { setQueries } = useFilters();

const props = withDefaults(defineProps<IMaterialTableListProps>(), {
  defaultInstans: 0,
  dataTestid: 'MaterialTableList',
  light: false,
  hiddenIds: () => []
});

const emits = defineEmits<IMaterialTableListEmits>();
const shouldUseSavedFilters = route.name === 'basematerial' && !props.noFilter;
const canSaveFilters = computed(() => shouldUseSavedFilters);
type TMaterialTableKey = 'type' | 'subType' | 'material';

const state = reactive({
  instansLet: shouldUseSavedFilters
    ? getQueryNumber(route.query.materialInstans, props.defaultInstans)
    : props.defaultInstans,
  showModal: false,
  loader: false,
  material: null,
  itemFiles: null,
  filterParams: {
    isSortedByAttention:
      shouldUseSavedFilters && getQueryBoolean(route.query.materialAttention),
    isSortedByDate:
      shouldUseSavedFilters && getQueryBoolean(route.query.materialDate),
    isSortedByOwn:
      shouldUseSavedFilters && getQueryBoolean(route.query.materialOwn)
  },
  search: {
    type: shouldUseSavedFilters
      ? getQueryString(route.query.materialTypeQ)
      : '',
    subType: shouldUseSavedFilters
      ? getQueryString(route.query.materialSubTypeQ)
      : '',
    material: shouldUseSavedFilters ? getQueryString(route.query.materialQ) : ''
  },
  activated: false,
  materialCategory: [
    'Все',
    'Материалы для деталей',
    'Покупные детали',
    'Расходные материалы'
  ],
  unmountPagination: {
    type: null,
    subType: null,
    material: null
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
    material: {
      isLoading: false,
      isPaginating: false,
      isErrorFetch: false
    }
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    materialId: null
  },
  selectTypeEntity: null,
  materialModalId: null,

  controller: new AbortController(),

  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() =>
    materialStore.getAllMaterials.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  getAllMaterialsCount: computed(() => materialStore.getMaterialCount),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});

const switchDefaultValue = computed(
  () => state.materialCategory[state.instansLet] || state.materialCategory[0]
);

/**
 * Обновляет chip-фильтры таблиц материалов и сохраняет их в query страницы.
 * @param filter Новое состояние фильтра по отметке, дате и владельцу.
 */
const unmountFilterParams = async filter => {
  // Передаем новые параметры в запросы таблиц.
  state.filterParams = filter;

  // Сохраняем фильтры только на основной странице базы материалов.
  if (!canSaveFilters.value) return;

  // Пустые boolean-фильтры удаляются из query через undefined.
  setQueries({
    materialAttention: setQueryBoolean(filter.isSortedByAttention),
    materialDate: setQueryBoolean(filter.isSortedByDate),
    materialOwn: setQueryBoolean(filter.isSortedByOwn)
  });
};

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = (instans: string) => {
  state.selectEntities.typeId = null;
  state.selectEntities.subTypeId = null;
  state.material = null;
  state.instansLet = state.materialCategory.indexOf(instans);

  // Сохраняем выбранный switch, чтобы вернуться на тот же раздел материалов.
  if (canSaveFilters.value) {
    setQueries({
      materialInstans: String(state.instansLet)
    });
  }
};

/**
 * Сохраняет поисковую строку конкретной таблицы материалов.
 * @param key Ключ поискового фильтра в локальном состоянии.
 * @param searchString Новая поисковая строка.
 */
const saveSearchQuery = (
  key: keyof typeof state.search,
  searchString: string
): void => {
  // Обновляем локальное состояние для стабильного начального значения.
  state.search[key] = searchString;

  // Не пишем query, когда компонент используется вне страницы базы материалов.
  if (!canSaveFilters.value) return;

  // Сопоставляем внутренний ключ таблицы с именем query-параметра.
  const queryKey = {
    type: 'materialTypeQ',
    subType: 'materialSubTypeQ',
    material: 'materialQ'
  }[key];

  // Пустой поиск удаляется из query.
  setQueries({
    [queryKey]: setQueryString(searchString)
  });
};

const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};

const clearMaterial = () => {
  materialStore.clearMaterial();
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};

const updateDataFetch = async (data, fn) =>
  useFilterFetch(data, fn, state.filterParams, [
    'filterByAttention',
    'filterByTime',
    'filterByOwn'
  ]);

/**
 * Включает нужный тип скелетона для таблицы материалов.
 * @param key Ключ таблицы, для которой запускается запрос.
 * @param data Параметры пагинации текущей таблицы.
 * @returns Признак запроса следующей страницы.
 */
const startTableLoading = (key: TMaterialTableKey, data): boolean => {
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
 * Выключает скелетон таблицы материалов после завершения запроса.
 * @param key Ключ таблицы, для которой завершился запрос.
 * @param isPaginating Признак завершенной пагинационной загрузки.
 */
const stopTableLoading = (
  key: TMaterialTableKey,
  isPaginating: boolean
): void => {
  // Всегда снимаем состояние пагинации после завершения запроса.
  state.tableLoaders[key].isPaginating = false;

  // Полный loader снимаем только для запросов первой страницы.
  if (!isPaginating) state.tableLoaders[key].isLoading = false;
};

/**
 * Обновляет данные конкретной таблицы и держит skeleton до конца запроса.
 * @param key Ключ таблицы материалов.
 * @param data Параметры пагинации и поиска.
 * @param fn Объект с функцией запроса для useFilterFetch.
 */
const updateTableData = async (
  key: TMaterialTableKey,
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
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    }),
  subType: subType =>
    updateTableData('subType', subType, {
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    }),
  material: material =>
    updateTableData('material', material, {
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  async () => {
    clearTypeMaterial();
    clearSubtypeMaterial();
    clearMaterial();
    for (const key of Object.keys(
      state.unmountPagination
    ) as TMaterialTableKey[]) {
      if (updateFunction[key] !== undefined) {
        await updateFunction[key](state.unmountPagination[key]);
      }
    }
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
  material: async data => {
    state.unmountPagination.material = data;
    saveSearchQuery('material', data.searchString);
    await updateFunction.material(state.unmountPagination.material);
  }
};

/**
 * взаимодействуем с выбранным материалом при клике
 */

const change = async (parametrs: ParametrsType): Promise<void> => {
  emits('unmount-set', null, PaginationTableTypes.item);
  if (parametrs.type === PaginationTableTypes.type) {
    if (
      state.selectEntities.typeId === parametrs.id &&
      !state.selectEntities.subTypeId
    ) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }
    state.selectEntities.subTypeId = null;
    state.selectEntities.materialId = null;
    emits(
      'unmount-set',
      state.selectEntities.typeId,
      PaginationTableTypes.type
    );
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    if (
      state.selectEntities.subTypeId === parametrs.id &&
      !state.selectEntities.materialId
    ) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }
    state.selectEntities.materialId = null;
    emits(
      'unmount-set',
      state.selectEntities.subTypeId,
      PaginationTableTypes.subtype
    );
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.materialId = parametrs.id;
    if (parametrs.id && state.selectEntities?.materialId) {
      const materialData = await materialStore.fetchGetOneMaterial(
        {
          id: parametrs.id,
          light: props.light
        },
        {
          signal: state.controller.signal
        }
      );

      if (!materialData) {
        emits('unmount-set', null, PaginationTableTypes.item);
        return;
      }

      state.material = materialData;

      if (!props.light) {
        const includes = await materialStore.getIncludeForMaterial({
          id: materialData.id,
          includes: ['documents', 'detals', 'cbeds', 'products', 'companies']
        });

        if (includes) {
          state.material.documents = includes.documents;
          state.material.detals = includes.detals;
          state.material.cbeds = includes.cbeds;
          state.material.products = includes.products;
          state.material.providers = includes.providers;
        }
      }

      if (state.material?.documents && state.material.documents.length > 0) {
        state.itemFiles = state.material.documents;
      }
      emits('unmount-set', state.material, PaginationTableTypes.item);
    }
  }
};

const dbChange = (id: number): void => {
  state.materialModalId = id;
  if (state.materialModalId) {
    if (state.controller) state.controller.abort();
    state.showModal = true;
  }
};

const closeMaterialInformation = (): void => {
  state.showModal = false;
  state.selectEntities.materialId = null;
  state.controller = new AbortController();
};

onMounted(async () => {
  materialStore.clearCascheMaterial();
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
  --base-pagination-table-height: calc(100vh - 340px);
  padding: 12px;
  padding-right: 2px;
}
</style>
