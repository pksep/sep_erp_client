<template>
  <Filter
    @unmount="unmountFilterParams"
    disable-sort-by-own
    v-if="!props.noFilter"
    :data-testid="`${props.dataTestid}-Filter`"
  />
  <div class="switch" :data-testid="`${props.dataTestid}-Switch-Wrapper`">
    <YSwitch
      class="switch__block"
      :items="state.materialCategory"
      @change="({ value }) => instansMaterial(value)"
      :defaultValue="switchDefaultValue"
      :data-testid="`${props.dataTestid}-Switch`"
    />
  </div>
  <div
    class="tables material-table-list"
    :data-testid="`${props.dataTestid}-Table-Wrapper`"
  >
    <PaginationTable
      :type="PaginationTableTypes.type"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      :instans="state.instansLet"
      :count="state.getMaterialTypesCount"
      :filter-params="state.filterParams"
      :items="state.allTypeMaterials"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.materialId"
      @unmount-clear-items="clearTypeMaterial"
      @pagination-function="paginationFunction.type"
      @change="change"
      :data-testid="`${props.dataTestid}-Table-Type`"
    />
    <PaginationTable
      :type="PaginationTableTypes.subtype"
      :items="state.allSubTypeMaterial"
      :count="state.getSubtypeMaterialsCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :filter-params="state.filterParams"
      :item-id="state.selectEntities.materialId"
      :instans="state.instansLet"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      @change="change"
      @pagination-function="paginationFunction.subType"
      @unmount-clear-items="clearSubtypeMaterial"
      :data-testid="`${props.dataTestid}-Table-SubType`"
    />
    <PaginationTable
      title="Наименование (Марка / типоразмер)"
      :type="PaginationTableTypes.item"
      :items="state.getAllMaterials"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.materialId"
      :filter-params="state.filterParams"
      :count="state.getAllMaterialsCount"
      :instans="state.instansLet"
      @unmount-clear-items="clearMaterial"
      @change="change"
      @dbchange="dbChange"
      @pagination-function="paginationFunction.material"
      :data-testid="`${props.dataTestid}-Table-Item`"
    />
    <ModalMaterialInformation
      :open="state.showModal"
      :id="state.materialModalId"
      :data-testid="`${props.dataTestid}-Table-Modal${state.selectEntities.materialId}`"
      @close="closeMaterialInformation"
    />
  </div>
</template>
<script setup lang="ts">
import { useMaterialStore } from '@/stores/material';
import { InstansMaterial } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive, watch } from 'vue';
import Filter from '@/UI/Filter.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import PaginationTable from '@/UI/PaginationTableNew';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import { ParametrsType } from '@/UI/types/pagination-table';
import type {
  IMaterialTableListProps,
  IMaterialTableListEmits
} from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IMaterialTableListProps>(), {
  defaultInstans: 0,
  dataTestid: 'MaterialTableList',
  light: false,
  hiddenIds: () => []
});

const emits = defineEmits<IMaterialTableListEmits>();

const state = reactive({
  instansLet: props.defaultInstans,
  showModal: false,
  loader: false,
  material: null,
  itemFiles: null,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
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
  () => state.materialCategory[props.defaultInstans]
);

const unmountFilterParams = async filter => (state.filterParams = filter);

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = (instans: InstansMaterial) => {
  state.selectEntities.typeId = null;
  state.selectEntities.subTypeId = null;
  state.material = null;
  state.instansLet = state.materialCategory.indexOf(instans);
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

const updateFunction = {
  type: type => {
    updateDataFetch(type, {
      fetch: async parametrs =>
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    });
  },
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    }),
  material: material =>
    updateDataFetch(material, {
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
    clearTypeMaterial();
    clearSubtypeMaterial();
    clearMaterial();
    for (const key of Object.keys(state.unmountPagination)) {
      if (updateFunction[key] !== undefined) {
        updateFunction[key](state.unmountPagination[key]);
      }
    }
  },
  { deep: true }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  material: data => {
    state.unmountPagination.material = data;
    updateFunction.material(state.unmountPagination.material);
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
  min-width: calc(100vw / 3 - 96px);
  --base-pagination-table-height: calc(100vh - 336px);
  padding: 12px;
  padding-right: 2px;
}
</style>
