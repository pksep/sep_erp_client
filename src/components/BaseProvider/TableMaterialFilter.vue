<template>
  <div class="main_content">
    <PaginationTable
      :width="props.width"
      ref="typeMaterialRef"
      :items="state.allTypeMaterials"
      :count="state.getMaterialTypesCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'material_type'"
      @paginationfunction="unmount_pagination_fetch_material_type"
      @unmount_clear_items="clearTypeMaterial"
      @clickItem="clickItem"
    />
    <PaginationTable
      :width="props.width"
      ref="subtypeMaterialRef"
      :items="state.allSubTypeMaterial"
      :count="state.getSubtypeMaterialsCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtype_material'"
      @paginationfunction="unmount_pagination_fetch_material_subtype"
      @unmount_clear_items="clearSubtypeMaterial"
      @clickItem="clickItem"
    />

    <PaginationTable
      ref="materialRef"
      :width="props.width"
      :items="state.getAllMaterials"
      :count="state.getMaterialCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование'"
      :type="'material'"
      @paginationfunction="unmount_pagination_fetch_material"
      @unmount_clear_items="clearMaterial"
      @clickItem="clickItem"
    />

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();

const props = defineProps({
  providerId: {
    type: Number,
    default: null
  },
  width: {
    type: Number,
    default: 350
  }
});
const emit = defineEmits(['unmount']);

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  getMaterialTypesCount: computed(() => materialStore.getMaterialTypesCount),
  getSubtypeMaterialsCount: computed(
    () => materialStore.getSubtypeMaterialsCount
  ),
  getMaterialCount: computed(() => materialStore.getMaterialCount)
});
const materialRef = ref(null);
const subtypeMaterialRef = ref(null);
const typeMaterialRef = ref(null);

watch(
  () => props.providerId,
  async () => {
    await typeMaterialRef.value.clearFilters();
    await materialRef.value.clearFilters();
    await subtypeMaterialRef.value.clearFilters();
  }
);

const unmount_pagination_fetch_material = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_type = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsTypeProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_subtype = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsSubtypeProviderPagination(data);
  state.loader = false;
};

const clickItem = async (material, type) => {
  state.loader = true;

  if (type === 'material_type') {
    if (state.typeId === material.id) {
      state.typeId = null;
      state.subTypeId = null;
      materialRef.value.clearFilters();
      subtypeMaterialRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = null;
    state.typeId = material.id;
  }

  if (type === 'subtype_material') {
    if (state.subTypeId === material.id) {
      state.subTypeId = null;
      materialRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = material.id;
  }

  if (type === 'material') {
    if (state.getOneInventary?.id !== material.id)
      emit('unmount', material.providers);
    state.loader = false;
  }
  state.loader = false;
};

const clearTypeMaterial = () => {
  materialStore.clearTypeMaterial();
};
const clearSubtypeMaterial = () => {
  materialStore.clearSubtypeMaterial();
};
const clearMaterial = () => {
  materialStore.clearMaterial();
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
