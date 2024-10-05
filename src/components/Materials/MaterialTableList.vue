<template>
  <Filter @unmount="unmountFilterParams" />
  <YSwitch
    class="material-switch"
    :items="materialCategory"
    @click="e => instansMaterial(e.target.textContent)"
  />
  <div class="material-tables">
    <TableMaterial
      :items="allTypeMaterials"
      :count="getMaterialTypesCount"
      :subtypeMaterialId="subtypeMaterialId"
      :typeMaterialId="typeMaterialId"
      :instans="instansLet"
      :pagination_req="'fetchAllTypeMaterialPagination'"
      :title="
        instansLet != 0 && instansLet != 1
          ? 'Тип (Категория)'
          : 'Тип (Тип профиля заготовки)'
      "
      :type="'typeMaterial'"
      @unmount_clear_items="clearTypeMaterial"
      @clickMat="clickMat"
    />
    <TableMaterial
      ref="selectedSubtypeypeMaterialTable"
      :items="allSubTypeMaterial"
      :count="getSubtypeMaterialsCount"
      :pagination_req="'fetchAllSubtypeMaterialPagination'"
      :subtypeMaterialId="subtypeMaterialId"
      :typeMaterialId="typeMaterialId"
      :instans="instansLet"
      :title="
        instansLet != 0 && instansLet != 1
          ? 'Подтип (Материал)'
          : 'Подтип (Материал заготовки)'
      "
      :type="'subtypeMaterial'"
      @clickMat="clickMat"
      @unmount_clear_items="clearSubtypeMaterial"
    />
    <TableMaterial
      ref="selectedMaterialTable"
      :items="getAllMaterials"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'material'"
      :subtypeMaterialId="subtypeMaterialId"
      :typeMaterialId="typeMaterialId"
      :attention="true"
      :pagination_req="'fetchGetAllMaterialsPagination'"
      :count="getAllMaterialsCount"
      :hide_filter_responsibil="true"
      :instans="instansLet"
      @unmount_clear_items="clearMaterial"
      @clickMat="clickMat"
      @dbClickMat="
        () => {
          emit('unmount_db_click');
        }
      "
    />
    <ModalOpenFile
      :parametrs="itemFiles"
      v-if="itemFiles != null"
      :key="keyWhenModalGenerateFileOpen"
    />
  </div>
  <Loader v-if="loader" />
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { ref, computed, onMounted } from 'vue';
import Filter from '@/UI/Filter';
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
const instansLet = ref(defaultInstans);
const loader = ref(false);
const material = ref(null);
const itemFiles = ref(null);
const subtypeMaterialId = ref(null);
const typeMaterialId = ref(null);
const keyWhenModalGenerateFileOpen = ref(random(10, 999));
const selectedMaterialTable = ref(null);
const selectedSubtypeypeMaterialTable = ref(null);

/**
 * Меняем инстанс и изменяем выбранный материал
 */
const instansMaterial = instans => {
  typeMaterialId.value = null;
  subtypeMaterialId.value = null;
  material.value = null;
  instansLet.value = materialCategory.indexOf(instans);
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

/**
 * взаимодействуем с выбранным материалом при клике
 * @param {*} mat
 * @param {*} type
 */
const clickMat = async (mat, type) => {
  loader.value = true;

  if (type === 'typeMaterial') {
    if (typeMaterialId.value === mat.id) {
      typeMaterialId.value = null;
      subtypeMaterialId.value = null;
      selectedMaterialTable.value.clearFilters();
      selectedSubtypeypeMaterialTable.value.clearFilters();
      loader.value = false;
      return;
    }
    subtypeMaterialId.value = null;
    typeMaterialId.value = mat.id;
  }

  if (type === 'subtypeMaterial') {
    if (subtypeMaterialId.value === mat.id) {
      subtypeMaterialId.value = null;
      selectedMaterialTable.value.clearFilters();
      loader.value = false;
      return;
    }
    subtypeMaterialId.value = mat.id;
  }

  if (type === 'material') {
    if (material.value?.id !== mat.id) {
      material.value = mat;
      const materialData = await materialStore.fetchGetOneMaterial({
        id: mat.id,
        light: true
      });
      const includes = await materialStore.getIncludeForMaterial({
        id: materialData.id,
        includes: ['documents', 'detals', 'cbeds', 'products', 'providers']
      });
      material.value = materialData;

      if (includes) {
        material.value.documents = includes.documents;
        material.value.detals = includes.detals;
        material.value.cbeds = includes.cbeds;
        material.value.products = includes.products;
        material.value.providers = includes.providers;
      }

      if (material.value.documents && material.value.documents.length > 0) {
        itemFiles.value = material.value.documents;
        keyWhenModalGenerateFileOpen.value = random(10, 999);
      }
      emit('set_material', material.value);
    }
  }

  loader.value = false;
};

onMounted(async () => {
  loader.value = true;
  materialStore.clearCascheMaterial();
  loader.value = false;
});
</script>

<style scoped>
.material-switch {
  width: 33vw !important;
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
