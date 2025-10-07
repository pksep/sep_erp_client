<template>
  <Filter
    v-if="props.isFilters"
    @unmount="unmountFilterParams"
    disable-sort-by-own
  />
  <div class="tables">
    <PaginationTable
      :type="PaginationTableTypes.type"
      :items="state.allEquipmentType"
      :count="state.allEquipmentTypeCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.type"
      title="Тип"
      :show-search="true"
      @unmount-clear-items="clearEquipmentType"
      @change="clickItem"
    />

    <PaginationTable
      :type="PaginationTableTypes.subtype"
      :items="state.allEquipmentSubtype"
      :count="state.allEquipmentSubtypeCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      @pagination-function="paginationFunction.subType"
      title="Подтип"
      :show-search="true"
      @unmount-clear-items="clearEquipmentSubtype"
      @change="clickItem"
    />
    <PaginationTable
      :type="PaginationTableTypes.item"
      :items="state.allEquipment"
      :count="state.allEquipmentCount"
      :sub-type-id="state.selectEntities.subTypeId"
      :type-id="state.selectEntities.typeId"
      :item-id="state.selectEntities.itemId"
      :filter-params="state.filterParams"
      :show-search="true"
      @pagination-function="paginationFunction.equipment"
      title="Наименование (Марка/Типоразмер)"
      @unmount-clear-items="clearEquipment"
      @change="clickItem"
      @dbchange="dblclickItem"
    />
    <ModalInformation
      :open="state.showModal"
      @unmount-close="state.showModal = false"
      :id="state.equipment?.id"
    />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { computed, reactive, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTableNew.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { useEquipmentStore } from '@/stores/equipment';
import Filter from '@/UI/Filter';
import { useFilterFetch } from '@/extensions/use-filter-fetch';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import {
  IBasePaginationTableNewEmits,
  ParametrsType
} from '@/UI/types/pagination-table';
import { ITableEquipmentList } from '@/components/Equipment/interfaces/interfaces';
import { ModelEquipment } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<ITableEquipmentList>(), {
  hiddenIds: () => [],
  isFilters: true
});

const equipmentStore = useEquipmentStore();

const state = reactive({
  typeId: null,
  subTypeId: null,
  showModal: false,
  keyWhenModalGenerateFileOpen: random(1, 999),
  isDisabled: true,
  filterParams: {
    isSortedByAttention: false,
    isSortedByDate: false,
    isSortedByOwn: false
  },
  allEquipmentType: computed(() => equipmentStore.allEquipmentType),
  allEquipmentSubtype: computed(() => equipmentStore.allEquipmentSubtype),
  allEquipment: computed(() =>
    equipmentStore.allEquipment.filter(
      item => !props.hiddenIds.includes(item.id)
    )
  ),
  allEquipmentTypeCount: computed(() => equipmentStore.allEquipmentTypeCount),
  allEquipmentSubtypeCount: computed(
    () => equipmentStore.allEquipmentSubtypeCount
  ),
  allEquipmentCount: computed(() => equipmentStore.allEquipmentCount),
  equipment: computed(() => equipmentStore.equipment),
  unmountPagination: {
    type: null,
    subType: null,
    equipment: null
  },
  selectEntities: {
    typeId: null,
    subTypeId: null,
    itemId: null
  }
});

const emits = defineEmits<IBasePaginationTableNewEmits<ModelEquipment>>();

const clickItem = async (parametrs: ParametrsType): Promise<void> => {
  if (parametrs.type === PaginationTableTypes.type) {
    if (state.selectEntities.typeId === parametrs.id) {
      state.selectEntities.typeId = null;
    } else {
      state.selectEntities.typeId = parametrs.id;
    }
    state.selectEntities.itemId = null;
    state.selectEntities.subTypeId = null;
  }

  if (parametrs.type === PaginationTableTypes.subtype) {
    if (state.selectEntities.subTypeId === parametrs.id) {
      state.selectEntities.subTypeId = null;
    } else {
      state.selectEntities.subTypeId = parametrs.id;
    }

    state.selectEntities.itemId = null;
  }

  if (parametrs.type === PaginationTableTypes.item) {
    state.selectEntities.itemId = parametrs.id;
    if (state.equipment?.id !== parametrs.id && !!parametrs.id) {
      await equipmentStore.fetchOneEquipment(parametrs.id);
    }
    emits('unmount-set', state.equipment);
  }
};

const dblclickItem = async (id: number): Promise<void> => {
  state.selectEntities.itemId = id;
  setTimeout(() => (state.showModal = true), 300);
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

const unmountFilterParams = async filter => (state.filterParams = filter);

watch(
  () => state.filterParams,
  () => {
    clearEquipmentType();
    clearEquipmentSubtype();
    clearEquipment();
    updateFunction.type(state.unmountPagination.type);
    updateFunction.subType(state.unmountPagination.subType);
    updateFunction.equipment(state.unmountPagination.equipment);
  },
  { deep: true }
);

const updateDataFetch = async (data, fn) =>
  await useFilterFetch(data, fn, state.filterParams);

const updateFunction = {
  type: type =>
    updateDataFetch(type, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentTypePagination(parametrs)
    }),
  subType: subType =>
    updateDataFetch(subType, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentSubtypePagination(parametrs)
    }),
  equipment: equipment =>
    updateDataFetch(equipment, {
      fetch: async parametrs =>
        await equipmentStore.fetchEquipmentPagination(parametrs)
    })
};

const paginationFunction = {
  type: data => {
    state.unmountPagination.type = data;
    updateFunction.type(state.unmountPagination.type);
  },
  subType: data => {
    state.unmountPagination.subType = data;
    updateFunction.subType(state.unmountPagination.subType);
  },
  equipment: data => {
    state.unmountPagination.equipment = data;
    updateFunction.equipment(state.unmountPagination.equipment);
  }
};
</script>

<style scoped>
.tables {
  display: grid;
  margin-top: 15px;
  grid-template-columns: repeat(3, 1fr);
  justify-content: start;
  gap: 10px;
}

:deep(.base-pagination-table) {
  min-width: calc(100vw / 3 - 96px);
  --base-pagination-table-height: calc(100vh - 285px);
  padding: 12px;
  padding-right: 2px;
}
</style>
