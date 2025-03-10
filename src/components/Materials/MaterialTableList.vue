<template>
  <div data-testid="MaterialTableList-Container">
    <div class="type-issue" data-testid="MaterialTableList-TypeIssue">
      <span
        ref="all"
        :class="{ active: !state.instansLet }"
        @click="e => instansMaterial(0, e.target)"
        data-testid="MaterialTableList-AllButton"
        >Все</span
      >
      <span
        :class="{ active: state.instansLet === InstansMaterial.parts }"
        @click="e => instansMaterial(InstansMaterial.parts, e.target)"
        data-testid="MaterialTableList-PartsButton"
        >Материалы для деталей</span
      >
      <span
        :class="{ active: state.instansLet === InstansMaterial.purchased }"
        @click="e => instansMaterial(InstansMaterial.purchased, e.target)"
        data-testid="MaterialTableList-PurchasedButton"
        >Покупные детали</span
      >
      <span
        :class="{ active: state.instansLet === InstansMaterial.consumable }"
        @click="e => instansMaterial(InstansMaterial.consumable, e.target)"
        data-testid="MaterialTableList-ConsumableButton"
        >Расходные материалы</span
      >
    </div>
    <div
      class="nav-base-file-page"
      data-testid="MaterialTableList-NavBaseFilePage"
    >
      <TableMaterial
        :items="state.allTypeMaterials"
        :count="state.getMaterialTypesCount"
        :subtypeMaterialId="state.subtypeMaterialId"
        :typeMaterialId="state.typeMaterialId"
        :instans="state.instansLet"
        :pagination_req="'fetchAllTypeMaterialPagination'"
        :title="
          state.instansLet != 0 && state.instansLet != 1
            ? 'Тип (Категория)'
            : 'Тип (Тип профиля заготовки)'
        "
        :type="'typeMaterial'"
        @unmount_clear_items="clearTypeMaterial"
        @clickMat="clickMat"
        data-testid="MaterialTableList-TypeMaterialTable"
      />
      <TableMaterial
        ref="selectedSubtypeypeMaterialTable"
        :items="state.allSubTypeMaterial"
        :count="state.getSubtypeMaterialsCount"
        :pagination_req="'fetchAllSubtypeMaterialPagination'"
        :subtypeMaterialId="state.subtypeMaterialId"
        :typeMaterialId="state.typeMaterialId"
        :instans="state.instansLet"
        :title="
          state.instansLet != 0 && state.instansLet != 1
            ? 'Подтип (Материал)'
            : 'Подтип (Материал заготовки)'
        "
        :type="'subtypeMaterial'"
        @clickMat="clickMat"
        @unmount_clear_items="clearSubtypeMaterial"
        data-testid="MaterialTableList-SubtypeMaterialTable"
      />
      <TableMaterial
        ref="selectedMaterialTable"
        :items="state.getAllMaterials"
        :title="'Наименование (Марка / типоразмер)'"
        :type="'material'"
        :subtypeMaterialId="state.subtypeMaterialId"
        :typeMaterialId="state.typeMaterialId"
        :attention="true"
        :pagination_req="'fetchGetAllMaterialsPagination'"
        :count="state.getAllMaterialsCount"
        :hide_filter_responsibil="true"
        :instans="state.instansLet"
        @unmount_clear_items="clearMaterial"
        @clickMat="clickMat"
        @dbClickMat="
          () => {
            emit('unmount_db_click');
          }
        "
        data-testid="MaterialTableList-MaterialTable"
      />
      <ModalOpenFile
        :parametrs="state.itemFiles && state.itemFiles[0]"
        v-if="state.itemFiles != null"
        :key="state.keyWhenModalGenerateFileOpen"
        :data-testid="`MaterialTableList-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
      />
    </div>
    <Loader v-if="state.loader" data-testid="MaterialTableList-Loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, onMounted, reactive, ref } from 'vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableMaterial from '@/components/Materials/TableMaterial';
import { useMaterialStore } from '@/stores/material';
import { IMaterialTableListProps } from '@/components/Materials/interfaces/interfaces';
import { InstansMaterial } from '@sep-erp-server/zod-shared';
import { showMessage } from '@/utils/';

const materialStore = useMaterialStore();

const props = withDefaults(defineProps<IMaterialTableListProps>(), {
  defaultInstans: 0
});
const emit = defineEmits(['set_material', 'unmount_db_click']);

const state = reactive({
  instansLet: props.defaultInstans,
  loader: false,
  material: null,
  itemFiles: null,
  subtypeMaterialId: null,
  typeMaterialId: null,
  keyWhenModalGenerateFileOpen: random(10, 999),

  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getAllMaterialsCount: computed(() => materialStore.getMaterialCount),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  )
});
const selectedMaterialTable = ref(null);
const selectedSubtypeypeMaterialTable = ref(null);
/**
 * Меняем инстанс и изменяем выбранный материал
 * @param instans: InstansMaterial
 * @param spanRef
 */
const instansMaterial = (instans: InstansMaterial, spanRef) => {
  const spans = document.querySelectorAll('.type-issue span');
  let activeSpan = null;
  spans.forEach(span => {
    if (span.classList.contains('active')) {
      activeSpan = span;
      activeSpan.classList.remove('active');
    }
  });

  spanRef.classList.add('active');
  activeSpan = spanRef;
  state.typeMaterialId = null;
  state.subtypeMaterialId = null;
  state.material = null;
  state.instansLet = instans;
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
      } else {
        showMessage('', 'Нет документов', 'w');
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
.nav-base-file-page {
  display: flex;
}
</style>
