<!-- <template>
  <div
    class="scroll-table"
    style="width: 100%; display: flex; height: fit-content"
  >
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Тип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchT" />
        </td>
      </tr>
      <tr
        v-for="t in state.allTypeMaterials"
        :key="t"
        @click="e => clickMat(t, e.target)"
        class="td-row"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Подтип</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchPT" />
        </td>
      </tr>
      <tr
        v-for="t in state.allSubTypeMaterial"
        :key="t"
        @click="e => clickPodMat(t, e.target)"
        class="td-row"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
    <table style="width: 33%; height: max-content">
      <tr>
        <th>Наименование</th>
      </tr>
      <tr>
        <td>
          <Search :placeholder="`Поиск `" @unmount="searchN" />
        </td>
      </tr>
      <tr
        class="td-row"
        v-for="t in state.getAllMaterials"
        :key="t"
        @click="clicksGName(t)"
      >
        <td>{{ t.name }}</td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { computed, onMounted, reactive } from 'vue';
import { useMaterialStore } from '@/stores/material';

const emits = defineEmits(['unmount']);

const materialStore = useMaterialStore();

const state = reactive({
  span_m_type: null,
  span_pm_type: null,
  allTypeMaterials: computed(() => materialStore.allTypeMaterials),
  allSubTypeMaterial: computed(() => materialStore.allSubTypeMaterial),
  getAllMaterials: computed(() => materialStore.getAllMaterials)
});

const clicksGName = material => {
  if (material.providers && material.providers.length)
    emits('unmount', material.providers);
};

const clickMat = (mat, e) => {
  materialStore.filterByNameMaterialSubtype(mat);
  state.span_m_type = eSelectSpan(state.span_m_type, e);
};

const clickPodMat = (mat, e) => {
  materialStore.filterByNameMaterial(mat);
  state.span_pm_type = eSelectSpan(state.span_pm_type, e);
};

const searchT = val => {
  materialStore.searchTypeMutation(val);
};

const searchPT = val => {
  materialStore.searchSubtypeMaterial(val);
};

const searchN = val => {
  materialStore.searchMaterialMutation(val);
};

onMounted(async () => {
  await materialStore.fetchAllProviderMaterial();
});
</script> -->
<template>
  <div class="main_content">
    <PaginationTable
      :width="'width-150'"
      ref="typeMaterialRef"
      :items="state.allTypeMaterials"
      :count="state.getMaterialTypesCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Тип'"
      :isTypeTable="true"
      :type="'materialType'"
      @paginationfunction="unmount_pagination_fetch_material_type"
      @unmount_clear_items="clearTypeMaterial"
      @clickItem="clickItem"
    />
    <PaginationTable
      :width="'width-150'"
      ref="subtypeMaterialRef"
      :items="state.allSubTypeMaterial"
      :count="state.getSubtypeMaterialsCount"
      :subTypeId="state.subTypeId"
      :typeId="state.typeId"
      :title="'Подтип'"
      :type="'subtypeMaterial'"
      @paginationfunction="unmount_pagination_fetch_material_subtype"
      @unmount_clear_items="clearSubtypeMaterial"
      @clickItem="clickItem"
    />

    <PaginationTable
      ref="materialRef"
      :width="'width-150'"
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
import { computed, reactive, ref } from 'vue';
import PaginationTable from '@/UI/PaginationTable';
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();

const props = defineProps({
  providerId: {
    type: Number,
    default: null
  }
});
const emit = ['unmount'];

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

const unmount_pagination_fetch_material = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_type = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsSubtypeProviderPagination(data);
  state.loader = false;
};

const unmount_pagination_fetch_material_subtype = async data => {
  state.loader = true;
  data.providerId = props.providerId;
  await materialStore.fetchGetAllMaterialsTypeProviderPagination(data);
  state.loader = false;
};

const clickItem = async (material, type) => {
  state.loader = true;

  if (type === 'materialType') {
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

  if (type === 'subtypeMaterial') {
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
