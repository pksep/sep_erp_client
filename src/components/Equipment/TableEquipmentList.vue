<template>
  <div class="main_content" data-testid="Equipment-MainContent">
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
      data-testid="Equipment-TypeEquipment-PaginationTable"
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
      data-testid="Equipment-SubtypeEquipment-PaginationTable"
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
      data-testid="Equipment-Equipment-PaginationTable"
    />
    <Loader v-if="state.loader" data-testid="Equipment-Loader" />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useEquipmentStore } from '@/stores/equipment';

const equipmentStore = useEquipmentStore();

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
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
    if (state.equipment?.id !== equipment.id)
      await equipmentStore.fetchOneEquipment(equipment.id);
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
