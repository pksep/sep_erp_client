<template>
  <Filter @unmount="unmountFilterParams" />
  <div class="material-switch">
    <YSwitch
      :items="materialCategory"
      @click="e => instansMaterial(e.target.textContent)"
    />
  </div>
  <div class="material-tables">
    <TableMaterial
      type="typeMaterial"
      :items="allTypeMaterials"
      :count="getMaterialTypesCount"
      :subtypeMaterialId="state.subtypeMaterialId"
      :typeMaterialId="state.typeMaterialId"
      :instans="state.instansLet"
      @pagination-function="paginationFunction.type"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      @unmount_clear_items="clearTypeMaterial"
      @clickMat="clickMat"
    />
    <TableMaterial
      ref="selectedSubtypeypeMaterialTable"
      type="subtypeMaterial"
      :items="allSubTypeMaterial"
      :count="getSubtypeMaterialsCount"
      :subtypeMaterialId="state.subtypeMaterialId"
      :typeMaterialId="state.typeMaterialId"
      :instans="state.instansLet"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      @clickMat="clickMat"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearSubtypeMaterial"
    />
    <TableMaterial
      ref="selectedMaterialTable"
      type="material"
      :items="getAllMaterials"
      :title="'Наименование (Марка / типоразмер)'"
      :subtypeMaterialId="state.subtypeMaterialId"
      :typeMaterialId="state.typeMaterialId"
      :attention="true"
      :count="getAllMaterialsCount"
      :hide_filter_responsibil="true"
      :instans="state.instansLet"
      @unmount_clear_items="clearMaterial"
      @clickMat="clickMat"
      @pagination-function="paginationFunction.material"
      @dbClickMat="
        () => {
          emit('unmount_db_click');
        }
      "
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
import TableMaterial from '@/components/Materials/TableMaterial';
import { useMaterialStore } from '@/stores/material';
import { IMaterialTableListProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();

const materialCategory = [
  'Все',
  'Материалы для деталей',
  'Покупные детали',
  'Расходные материалы'
];

const { defaultInstans } = withDefaults(
  defineProps<IMaterialTableListProps>(),
  { defaultInstans: 0 }
);
const emit = defineEmits(['set_material', 'unmount_db_click']);

const allTypeMaterials = computed(() => materialStore.allTypeMaterials);
const allSubTypeMaterial = computed(() => materialStore.allSubTypeMaterial);
const getAllMaterials = computed(() => materialStore.getAllMaterials);
const getAllMaterialsCount = computed(() => materialStore.getMaterialCount);
const getMaterialTypesCount = computed(
  () => materialStore.getMaterialTypesCount
);
const getSubtypeMaterialsCount = computed(
  () => materialStore.getSubtypeMaterialsCount
);

const selectedMaterialTable = ref(null);
const selectedSubtypeypeMaterialTable = ref(null);

const state = reactive({
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  instansLet: defaultInstans,
  loader: false,
  material: null,
  itemFiles: null,
  typeMaterialId: null,
  subtypeMaterialId: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  activated: false,
  unmountPagination: {
    type: null,
    subType: null,
    mateiral: null
  }
});

const unmountFilterParams = async filter => (state.filterParams = filter);

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = instans => {
  state.typeMaterialId = null;
  state.subtypeMaterialId = null;
  state.material = null;
  state.instansLet = materialCategory.indexOf(instans);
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
  useFilterFetch(data, fn, state.filterParams, ['filterByAttention','filterByTime']);

watch(
  () => state.filterParams,
  () => {
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearTypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearSubtypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    });
    updateDataFetch(state.unmountPagination.material, {
      clear: () => clearMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    });
  },
  { deep: true }
);

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateDataFetch(state.unmountPagination.type, {
      clear: () => clearTypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    });
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateDataFetch(state.unmountPagination.subType, {
      clear: () => clearSubtypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    });
  },
  material: data => {
    state.unmountPagination.material = data;
    updateDataFetch(state.unmountPagination.material, {
      clear: () => clearMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    });
  }
};

/**
 * взаимодействуем с выбранным материалом при клике
 * @param {*} mat
 * @param {*} type
 */
const clickMat = async (mat, type) => {
  state.loader = true;

  if (type === 'typeMaterial') {
    if (state.typeMaterialId === mat.id) {
      state.typeMaterialId = null;
      state.subtypeMaterialId = null;
      selectedMaterialTable.value.clearFilters();
      selectedSubtypeypeMaterialTable.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subtypeMaterialId = null;
    state.typeMaterialId = mat.id;
  }

  if (type === 'subtypeMaterial') {
    if (state.subtypeMaterialId === mat.id) {
      state.subtypeMaterialId = null;
      selectedMaterialTable.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subtypeMaterialId = mat.id;
  }

  if (type === 'material') {
    if (state.material?.id !== mat.id) {
      state.material = mat;
      const materialData = await materialStore.fetchGetOneMaterial({
        id: mat.id,
        light: true
      });
      const includes = await materialStore.getIncludeForMaterial({
        id: materialData.id,
        includes: ['documents', 'detals', 'cbeds', 'products', 'providers']
      });
      state.material = materialData;

      if (includes) {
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
      emit('set_material', state.material);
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
