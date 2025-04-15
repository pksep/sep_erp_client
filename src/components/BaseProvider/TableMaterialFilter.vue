<template>
  <div
    class="main_content"
    data-testid="TableMaterialFilter-MainContent-Container"
  >
    <PaginationTable
      :width="props.width"
      ref="typeMaterialRef"
      :items="state.allTypeMaterialsProvider"
      :count="state.getMaterialTypesProviderCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'material_type_provider'"
      @paginationfunction="unmount_pagination_fetch_material_type"
      @unmount_clear_items="clearTypeMaterialProvider"
      @clickItem="clickItem"
      data-testid="TableMaterialFilter-TypeMaterialPaginationTable-Component"
    />
    <PaginationTable
      :width="props.width"
      ref="subtypeMaterialRef"
      :items="state.allSubTypeMaterialProvider"
      :count="state.getSubtypeMaterialsProviderCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtype_material_provider'"
      @paginationfunction="unmount_pagination_fetch_material_subtype"
      @unmount_clear_items="clearSubtypeMaterialProvider"
      @clickItem="clickItem"
      data-testid="TableMaterialFilter-SubtypeMaterialPaginationTable-Component"
    />

    <PaginationTable
      ref="materialRef"
      :width="props.width"
      :items="state.getAllMaterialsProvider"
      :count="state.getMaterialProviderCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :isMainTable="true"
      :title="'Наименование'"
      :type="'material_provider'"
      @paginationfunction="unmount_pagination_fetch_material"
      @unmount_clear_items="clearMaterialProvider"
      @clickItem="clickItem"
      data-testid="TableMaterialFilter-MaterialPaginationTable-Component"
    />

    <Loader
      v-if="state.loader"
      data-testid="TableMaterialFilter-Loader-Component"
    />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useMaterialStore } from '@/stores/material';
import { useInventaryStore } from '@/stores/inventary';
import { ITableMaterialFilterProps } from '@/components/BaseProvider/interfaces/interfaces';

const materialStore = useMaterialStore();
const inventaryStore = useInventaryStore();

const props = withDefaults(defineProps<ITableMaterialFilterProps>(), {
  width: 350,
  providerId: null
});
const emit = defineEmits(['unmount']);

const state = reactive({
  loader: false,
  typeId: null,
  subTypeId: null,
  allTypeMaterialsProvider: computed(
    () => materialStore.allTypeMaterialsProvider
  ),
  allSubTypeMaterialProvider: computed(
    () => materialStore.allSubTypeMaterialProvider
  ),
  getOneInventary: computed(() => inventaryStore.getOneInventary),
  getAllMaterialsProvider: computed(
    () => materialStore.getAllMaterialsProvider
  ),
  getMaterialTypesProviderCount: computed(
    () => materialStore.getMaterialTypesProviderCount
  ),
  getSubtypeMaterialsProviderCount: computed(
    () => materialStore.getSubtypeMaterialsProviderCount
  ),
  getMaterialProviderCount: computed(
    () => materialStore.getMaterialProviderCount
  )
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

  if (type === 'material_type_provider') {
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

  if (type === 'subtype_material_provider') {
    if (state.subTypeId === material.id) {
      state.subTypeId = null;
      materialRef.value.clearFilters();
      state.loader = false;
      return;
    }
    state.subTypeId = material.id;
  }

  if (type === 'material_provider') {
    if (state.getOneInventary?.id !== material.id)
      emit('unmount', material.providers);
    state.loader = false;
  }
  state.loader = false;
};

const clearTypeMaterialProvider = () => {
  materialStore.clearTypeMaterialProvider();
};
const clearSubtypeMaterialProvider = () => {
  materialStore.clearSubtypeMaterialProvider();
};
const clearMaterialProvider = () => {
  materialStore.clearMaterialProvider();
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
