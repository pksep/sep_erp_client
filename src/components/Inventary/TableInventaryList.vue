<template>
  <div class="main_content">
    <PaginationTable
      ref="typeInventarRef"
      :items="state.getTypeInventary"
      :count="state.getTypeInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'typeInventary'"
      @paginationfunction="inventaryStore.fetchInventaryTypePagination"
      @unmount_clear_items="clearInventaryType"
      @clickItem="clickItem"
    />
    <PaginationTable
      ref="subtypeInventaryRef"
      :items="state.getSubtypeInventary"
      :count="state.getSubtypeInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtypeInventary'"
      @paginationfunction="inventaryStore.fetchInventarySubypePagination"
      @unmount_clear_items="clearInventarySubtype"
      @clickItem="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="inventaryRef"
      :items="state.getInventary"
      :count="state.getInventaryCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'inventary'"
      @paginationfunction="inventaryStore.fetchInventaryPagination"
      @unmount_clear_items="clearInventary"
      @clickItem="clickItem"
    />
    <ModalInformation
      v-if="state.showModal"
      :id="state.getOneInventary?.id"
      :key="state.keyWhenModalGenerateFileOpen"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, ref } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import ModalInformation from '@/components/Inventary/ModalInformation';
import { useInventaryStore } from '@/stores/inventary';

const inventaryStore = useInventaryStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  getTypeInventary: computed(() => inventaryStore.getTypeInventary),
  getSubtypeInventary: computed(() => inventaryStore.getSubtypeInventary),
  getInventary: computed(() => inventaryStore.getInventary),
  getTypeInventaryCount: computed(() => inventaryStore.getTypeInventaryCount),
  getSubtypeInventaryCount: computed(
    () => inventaryStore.getSubtypeInventaryCount
  ),
  getInventaryCount: computed(() => inventaryStore.getInventaryCount),
  getOneInventary: computed(() => inventaryStore.getOneInventary)
});
const inventaryRef = ref(null);
const subtypeInventaryRef = ref(null);
const typeInventarRef = ref(null);

const clickItem = async (inventary, type) => {
  state.loader = true;

  state.showModal = true;
  if (type === 'typeInventary') {
    if (state.typeId === inventary.id) {
      state.typeId = null;
      state.subTypeId = null;
      inventaryRef.value.clearFilters();
      subtypeInventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = inventary.id;
  }

  if (type === 'subtypeInventary') {
    if (state.subTypeId === inventary.id) {
      state.subTypeId = null;
      inventaryRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = inventary.id;
  }

  if (type === 'inventary') {
    if (state.getOneInventary?.id !== inventary.id) {
      await inventaryStore.fetchOneInventary(inventary.id);
      state.keyWhenModalGenerateFileOpen = random(10, 999);
    }
    state.loader = false;
  }
  state.loader = false;
};

const clearInventaryType = () => {
  inventaryStore.clearInventaryType();
};
const clearInventarySubtype = () => {
  inventaryStore.clearInventarySubtype();
};
const clearInventary = () => {
  inventaryStore.clearInventary();
};
</script>

<style scoped>
.title_span {
  font-weight: bold;
  font-size: 13px;
  color: #009fff;
}

.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
