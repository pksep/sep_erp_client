<template>
  <Filter @unmount="unmountFilterParams" />
  <div class="material-switch">
    <YSwitch
      class="material-switch__block"
      :items="materialCategory"
      @click="e => instansMaterial(e.target.textContent)"
    />
  </div>
  <div class="material-tables">
    <TableMaterial
      ref="refTableMaterialType"
      :type="MaterialEntitiesTypes.materialType"
      :items="allTypeMaterials"
      :count="getMaterialTypesCount"
      :subtype-material-id="state.selectEntities.subTypeId"
      :type-material-id="state.selectEntities.typeId"
      :instans="state.instansLet"
      @pagination-function="paginationFunction.type"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      @unmount_clear_items="clearTypeMaterial"
      @change="change"
    />
    <TableMaterial
      ref="refTableMaterialSubType"
      :type="MaterialEntitiesTypes.materialSubType"
      :items="allSubTypeMaterial"
      :count="getSubtypeMaterialsCount"
      :subtype-material-id="state.selectEntities.subTypeId"
      :type-material-id="state.selectEntities.typeId"
      :instans="state.instansLet"
      :title="
        state.instansLet != 0 && state.instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      @change="change"
      @pagination-function="paginationFunction.subType"
      @unmount_clear_items="clearSubtypeMaterial"
    />
    <TableMaterial
      ref="refTableMaterial"
      :type="MaterialEntitiesTypes.material"
      :items="getAllMaterials"
      :title="'Наименование (Марка / типоразмер)'"
      :subtype-material-id="state.selectEntities.subTypeId"
      :type-material-id="state.selectEntities.typeId"
      :attention="true"
      :count="getAllMaterialsCount"
      :hide_filter_responsibil="true"
      :instans="state.instansLet"
      @unmount_clear_items="clearMaterial"
      @change="change"
      @pagination-function="paginationFunction.material"
      @dClickMat="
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
import { MaterialEntitiesTypes } from './enums/enums.ts';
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
const emits = defineEmits(['set_material', 'unmount_db_click', 'click']);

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

const refTableMaterialType = ref(null);
const refTableMaterialSubType = ref(null);
const refTableMaterial = ref(null);

const state = reactive({
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  isDisabled: true,
  instansLet: defaultInstans,
  loader: false,
  material: null,
  itemFiles: null,
  keyWhenModalGenerateFileOpen: random(10, 999),
  activated: false,
  unmountPagination: {
    type: null,
    subType: null,
    mateiral: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    materialId: null
  },
  selectTypeEntity: null
});

const unmountFilterParams = async filter => (state.filterParams = filter);

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = instans => {
  state.selectEntities.typeId = null;
  state.subTypeId = null;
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
  useFilterFetch(data, fn, state.filterParams, [
    'filterByAttention',
    'filterByTime'
  ]);

const updateFunction = {
  type: type => {
    updateDataFetch(type, {
      clear: () => clearTypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllTypeMaterialPagination(parametrs)
    });
  },
  subType: subType =>
    updateDataFetch(subType, {
      clear: () => clearSubtypeMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchAllSubtypeMaterialPagination(parametrs)
    }),
  material: material =>
    updateDataFetch(material, {
      clear: () => clearMaterial(),
      fetch: async parametrs =>
        await materialStore.fetchGetAllMaterialsPagination(parametrs)
    })
};

watch(
  () => state.filterParams,
  () => {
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

const change = async (parametrs: { id: number; type: string }) => {
  state.loader = true;

  state.isDisabled = !state.isDisabled;

  if (parametrs.type === MaterialEntitiesTypes.materialType) {
    state.selectEntities.typeId = parametrs.id;
    state.isDisabled = false;
  }
  if (parametrs.type === MaterialEntitiesTypes.materialSubType) {
    state.selectEntities.subTypeId = parametrs.id;
    state.isDisabled = false;
  }
  if (parametrs.type === MaterialEntitiesTypes.material) {
    state.selectEntities.materialId = parametrs.id;
    state.isDisabled = false;
    if (state.material?.id !== parametrs.id) {
      const materialData = await materialStore.fetchGetOneMaterial({
        id: parametrs.id,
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

  refTableMaterialType.value.changeTdActive(parametrs.type);
  refTableMaterialSubType.value.changeTdActive(parametrs.type);
  refTableMaterial.value.changeTdActive(parametrs.type);

  /*
  if (type === 'typeMaterial') {
    if (state.typeMaterialId === entity.id) {
      state.typeMaterialId = null;
      state.subtypeMaterialId = null;
      selectedMaterialTable.value.clearFilters();
      selectedSubtypeypeMaterialTable.value.clearFilters();
      state.loader = false;

      return;
    }
    state.subtypeMaterialId = null;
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
  */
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
  & .material-switch-block {
      font-size: 14px;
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
