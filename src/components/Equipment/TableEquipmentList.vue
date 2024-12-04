<template>
  <div class="main_content">
    <PaginationTable
      ref="typeEquipmentRef"
      :items="state.allEquipmentType"
      :count="state.allEquipmentTypeCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'typeEquipment'"
      @paginationfunction="equipmentStore.fetchEquipmentTypePagination"
      @unmount_clear_items="clearEquipmentType"
      @clickItem="clickItem"
    />
    <PaginationTable
      ref="subtypeEquipmentRef"
      :items="state.allEquipmentSubtype"
      :count="state.allEquipmentSubtypeCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtypeEquipment'"
      @paginationfunction="equipmentStore.fetchEquipmentSubypePagination"
      @unmount_clear_items="clearEquipmentSubtype"
      @clickItem="clickItem"
    />

    <PaginationTable
      :attention="true"
      ref="equipmentRef"
      :items="state.allEquipment"
      :count="state.allEquipmentCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование (Марка / типоразмер)'"
      :type="'equipment'"
      @paginationfunction="equipmentStore.fetchEquipmentPagination"
      @unmount_clear_items="clearEquipment"
      @clickItem="clickItem"
    />
    <ModalInformation
      v-if="state.showModal"
      :id="state.equipment?.id"
      :key="state.keyWhenModalGenerateFileOpen"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, ref } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import ModalInformation from '@/components/Equipment/ModalInformation';
import { useEquipmentStore } from '@/stores/equipment';

const equipmentStore = useEquipmentStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() => equipmentStore.allEquipment),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  allEquipmentCount: computed(() => equipmentStore.allEquipmentCount),
  equipment: computed(() => equipmentStore.equipment)
});
const equipmentRef = ref(null);
const subtypeEquipmentRef = ref(null);
const typeEquipmentRef = ref(null);

const clickItem = async (equipment, type) => {
  state.loader = true;

  state.showModal = true;
  if (type === 'typeEquipment') {
    if (state.typeId === equipment.id) {
      state.typeId = null;
      state.subTypeId = null;
      equipmentRef.value.clearFilters();
      subtypeEquipmentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = equipment.id;
  }

  if (type === 'subtypeEquipment') {
    if (state.subTypeId === equipment.id) {
      state.subTypeId = null;
      equipmentRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = equipment.id;
  }

  if (type === 'equipment') {
    if (state.equipment?.id !== equipment.id) {
      await equipmentStore.fetchOneEquipment(equipment.id);
      state.keyWhenModalGenerateFileOpen = random(10, 999);
    }
    state.loader = false;
  }
  state.loader = false;
};

const clearEquipmentType = () => {
  equipmentStore.clearEquipmentType();
};
const clearEquipmentSubtype = () => {
  equipmentStore.clearEquipmentSubtype();
};
const clearEquipment = () => {
  equipmentStore.clearEquipment();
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
