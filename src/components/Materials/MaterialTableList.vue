<template>
  <Filter @unmount="unmountFilterParams" disable-sort-by-own />
  <div class="material-switch">
    <YSwitch
      class="material-switch__block"
      :items="state.materialCategory"
      @change="({ value }) => instansMaterial(value)"
    />
  </div>
  <div class="material-tables">
    <PaginationTable
      ref="refTableMaterialType"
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
    />
    <PaginationTable
      ref="refTableMaterialSubType"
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
    />
    <PaginationTable
      ref="refTableMaterial"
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
      @pagination-function="paginationFunction.material"
    />
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles != null"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </div>
  <Loader v-if="state.loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { ref, computed, onMounted, reactive, watch } from 'vue';
import Filter from '@/UI/Filter';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import PaginationTable from '@/UI/PaginationTable';
import { useMaterialStore } from '@/stores/material';
import { IMaterialTableListProps } from '@/components/Materials/interfaces/interfaces';
import { InstansMaterial } from '@sep-erp-server/zod-shared';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IMaterialTableListProps>(), {
  defaultInstans: 0
});

const emits = defineEmits(['set', 'unmountDbClick', 'click']);

const refTableMaterialType = ref(null);
const refTableMaterialSubType = ref(null);
const refTableMaterial = ref(null);

const state = reactive({
  instansLet: props.defaultInstans,
  loader: false,
  material: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  isDisabled: true,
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

  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getAllMaterialsCount: computed(() => materialStore.getMaterialCount),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});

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

watch(
  () => state.isDisabled,
  () => {
    emits('click', state.isDisabled);
  }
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

const change = async (parametrs: {
  id: number;
  type: string;
  active: boolean;
}) => {
  state.loader = true;

  if (parametrs.type === PaginationTableTypes.type) {
    if (
      state.selectEntities.typeId === parametrs.id &&
      !state.selectEntities.subTypeId
    ) {
      state.selectEntities.typeId = null;
      state.isDisabled = true;
    } else {
      state.isDisabled = parametrs.active;
      state.selectEntities.typeId = parametrs.id;
    }
    state.selectEntities.subTypeId = null;
    state.selectEntities.materialId = null;
    emits('set', state.selectEntities.typeId, PaginationTableTypes.type);
  }
  if (parametrs.type === PaginationTableTypes.subtype) {
    if (
      state.selectEntities.subTypeId === parametrs.id &&
      !state.selectEntities.materialId
    ) {
      state.selectEntities.subTypeId = null;
      if (!state.selectEntities.typeId) {
        state.isDisabled = true;
      }
    } else {
      state.isDisabled = parametrs.active;
      state.selectEntities.subTypeId = parametrs.id;
    }
    state.selectEntities.materialId = null;
    emits('set', state.selectEntities.subTypeId, PaginationTableTypes.subtype);
  }
  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.materialId = parametrs.id;
    if (state.material?.id !== parametrs.id) {
      state.isDisabled = parametrs.active;
      if (!state.selectEntities.subTypeId) {
        state.isDisabled = true;
      }

      const materialData = await materialStore.fetchGetOneMaterial({
        id: parametrs.id,
        light: true
      });
      const includes = await materialStore.getIncludeForMaterial({
        id: materialData.id,
        includes: ['documents', 'detals', 'cbeds', 'products', 'providers']
      });
      state.material = materialData;

      if (state.includes) {
        state.material.documents = includes.documents;
        state.material.detals = includes.detals;
        state.material.cbeds = includes.cbeds;
        state.material.products = includes.products;
        state.material.providers = includes.providers;
      }

      if (state.material.documents && state.material.documents.length > 0) {
        state.itemFiles = state.material.documents;
        state.keyWhenModalGenerateFileOpen = random(10, 999);
      }
      emits('set', state.material, PaginationTableTypes.item);
    }
  }

  state.loader = false;
};

onMounted(async () => {
  state.loader = true;
  materialStore.clearCascheMaterial();
  state.loader = false;
});
</script>

<style scoped>
.material-switch {
  display: flex;
  & .material-switch__block {
    gap: 6px;
  }
}
.material-tables {
  display: grid;
  grid-template-columns: repeat(3, 0.9fr);
  justify-content: start;
  gap: 10px;
}

.filters {
  margin-bottom: -5px;
}
</style>
