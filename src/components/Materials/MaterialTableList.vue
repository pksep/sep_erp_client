<template>
  <div>
    <div class="type-issue">
      <span ref="all" class="active" @click="e => instansMaterial(0, e.target)"
        >Все</span
      >
      <span @click="e => instansMaterial(1, e.target)"
        >Материалы для деталей</span
      >
      <span @click="e => instansMaterial(2, e.target)">Покупные детали</span>
      <span @click="e => instansMaterial(3, e.target)"
        >Расходные материалы</span
      >
    </div>
    <div class="nav-base-file-page">
      <TableMaterial
        :items="allTypeMaterials"
        :count="getMaterialTypesCount"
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
        :items="allSubTypeMaterial"
        :count="getSubtypeMaterialsCount"
        :pagination_req="'fetchAllSubtypeMaterialPagination'"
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
        :items="getAllMaterials"
        :title="'Наименование (Марка / типоразмер)'"
        :type="'material'"
        :attention="true"
        @unmount_attention="unmount_attention"
        @sortToDate="sortToDate"
        @unmount_clear_items="clearMaterial"
        :pagination_req="'fetchGetAllMaterialsPagination'"
        :count="getAllMaterialsCount"
        :hide_filter_responsibil="true"
        :instans="instansLet"
        @clickMat="clickMat"
      />
      <TableNode v-if="material" :izd="material" />
      <OpensFile
        :parametrs="itemFiles"
        v-if="itemFiles != null"
        :key="keyWhenModalGenerateFileOpen"
      />
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script setup>
import random from 'lodash';
import { useStore } from 'vuex';
import { ref, computed, onMounted } from 'vue';
import OpensFile from '@/components/FileBase/OpenFile';
import TableNode from '@/components/Materials/TableNode';
import TableMaterial from '@/components/Materials/TableMaterial';

const emit = defineEmits(['set_material']);
const store = useStore();

const allTypeMaterials = computed(() => store.getters.alltypeMaterials);
const allSubTypeMaterial = computed(() => store.getters.allSubTypeMaterial);
const getAllMaterials = computed(() => store.getters.getAllMaterials);
const getAllMaterialsCount = computed(() => store.getters.getMaterialCount);
const getMaterialTypesCount = computed(
  () => store.getters.getMaterialTypesCount
);
const getSubtypeMaterialsCount = computed(
  () => store.getters.getSubtypeMaterialsCount
);

const span = ref(null);
const instansLet = ref(0);
const loader = ref(false);
const material = ref(null);
const itemFiles = ref(null);
const typeMaterial = ref(null);
const keyWhenModalGenerateFileOpen = ref(random(10, 999));

const instansMaterial = (instans, spanRef) => {
  if (!span.value) span.value = spanRef;
  if (spanRef.classList.contains('active')) return 0;
  span.value.classList.remove('active');
  spanRef.classList.add('active');
  span.value = spanRef;

  // store.commit('getInstansMaterial', instans);
  instansLet.value = instans;
};

const clearSubtypeMaterial = () => {
  store.commit('clearSubtypeMaterial');
};

const clearMaterial = () => {
  store.commit('clearMaterial');
};

const clearTypeMaterial = () => {
  store.commit('clearTypeMaterial');
};

const unmount_attention = () => {
  store.commit('filterToAttentionMat');
};

const sortToDate = () => {
  store.commit('filterMaterialToDate');
};

const clickMat = async (mat, type) => {
  loader.value = true;
  emit('set_material', mat.id);
  if (type === 'typeMaterial') {
    typeMaterial.value = mat;
    store.commit('setOneTypeMaterialMytation', mat);
    store.commit('filterByNameMaterial', mat);
    if (
      mat.subtypeMaterial &&
      mat.subtypeMaterial.length &&
      instansLet.value !== 1
    ) {
      store.commit('filterMaterialBySubtype', mat.subtypeMaterial);
    } else {
      await store.dispatch('getAllSubtypeMaterial', 1);
    }
  }

  if (type === 'subtypeMaterial') {
    await store.dispatch('getOneSubType', mat.id);
  }

  if (type === 'material') {
    material.value = mat;
    const materialData = await store.dispatch('fetchGetOneMaterial', {
      id: mat.id,
      light: true
    });
    const includes = await store.dispatch('getIncludeForMaterial', {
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
  }

  loader.value = false;
};

onMounted(async () => {
  loader.value = true;
  store.commit('clearCascheMaterial');
  loader.value = false;
});
</script>

<style scoped>
.nav-base-file-page {
  display: flex;
}
</style>
