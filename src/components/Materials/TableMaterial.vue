<template>
  <div :data-testid="props.dataTestid">
    <div
      ref="tableContainerRef"
      :class="`cont scroll-table scrolls-type-490 ${type}`"
      data-testid="TableMaterial-TableContainer"
    >
      <QuickFilter
        v-if="attention"
        @attention="unmount_filter_attention"
        @date_first="unmount_filter_time"
        @my_object="emit('sortToMyObject')"
        :hide_filter_responsibil="hide_filter_responsibil"
        data-testid="TableMaterial-QuickFilter"
      />

      <table class="type-table" data-testid="TableMaterial-TypeTable">
        <thead
          class="fixed_table_10"
          data-testid="TableMaterial-TypeTable-Tbody"
        >
          <tr data-testid="TableMaterial-TypeTable-TableRow">
            <th
              :class="width ? width : 'width-350'"
              data-testid="TableMaterial-TypeTable-Title"
            >
              {{ title }}
            </th>
          </tr>
          <tr data-testid="TableMaterial-TableTypeRow-Search">
            <td data-testid="TableMaterial-TableTypeRow-SearchCell">
              <Search
                :placeholder="`Поиск по наименованиям`"
                @unmount="keySearch"
                data-testid="TableMaterial-TableTypeRow-SearchInput"
              />
            </td>
          </tr>
        </thead>
        <MiniLoader
          v-if="state.loader"
          data-testid="TableMaterial-MiniLoader"
        />
        <tbody v-else data-testid="TableMaterial-TableBody">
          <tr
            v-for="mat in items"
            :class="`td-row ${mat?.ban ? 'del_background' : ''} ${state.activeTd === mat.id ? 'td-row-all' : ''}`"
            :key="mat.id"
            @click="
              e => {
                emit('clickMat', mat, type);
                active(mat.id);
              }
            "
            :data-testid="`TableMaterial-TableRow-Material${mat.id}`"
          >
            <td :data-testid="`TableMaterial-TableCell-MaterialName${mat.id}`">
              {{ mat.name
              }}<span
                class="exclamation_item"
                v-if="mat.attention"
                :data-testid="`TableMaterial-Span-Attention${mat.id}`"
                >!</span
              >
            </td>
          </tr>
          <tr data-testid="TableMaterial-TableBody">
            <td data-testid="TableMaterial-TableCell-Empty">...</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, ref, toRefs, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { useMaterialStore } from '@/stores/material';
import { ITableMaterialProps } from '@/components/Materials/interfaces/interfaces';

const materialStore = useMaterialStore();
const emit = defineEmits(['unmount_clear_items', 'clickMat', 'sortToMyObject']);
const props = withDefaults(defineProps<ITableMaterialProps>(), {
  items: () => [],
  title: '',
  count: 0,
  subtypeMaterialId: null,
  typeMaterialId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});
const {
  items,
  type,
  title,
  width,
  attention,
  hide_filter_responsibil,
  count,
  pagination_req,
  instans,
  subtypeMaterialId,
  typeMaterialId
} = toRefs(props);

const state = reactive({
  page: 1,
  seatchString: '',
  loader: false,
  filterByAttention: false,
  filterByTime: false,
  activeTd: null,
  typeMaterialIdFromProps: null,
  subtypeMaterialIdFromProps: null
});

const tableContainerRef = ref(null);

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    clearPaginationData();
    state.activeTd = null;
    await updateData();
  }
});

watch(typeMaterialId, async (newValue, oldValue) => {
  if (
    newValue !== oldValue &&
    type.value !== 'typeMaterial' &&
    newValue !== null
  ) {
    state.typeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});

watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value === 'material' && newValue !== null) {
    state.subtypeMaterialIdFromProps = newValue;
    state.activeTd = null;
    clearPaginationData();
    await updateData();
  }
});

const unmount_filter_attention = async (): Promise<void> => {
  state.filterByAttention = !state.filterByAttention;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_time = async (): Promise<void> => {
  state.filterByTime = !state.filterByTime;
  emit('unmount_clear_items');
  await updateData();
};

const active = (id: number): void => {
  state.activeTd = id;
};

const clearFilters = async (): Promise<void> => {
  state.loader = true;
  state.activeTd = null;
  state.subtypeMaterialIdFromProps = null;
  state.typeMaterialIdFromProps = null;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = (): void => {
  state.seatchString = '';
  state.page = 1;
  state.filterByTime = false;
  state.filterByAttention = false;
  emit('unmount_clear_items');
};

const keySearch = async (key: string): Promise<void> => {
  clearPaginationData();
  state.activeTd = null;
  state.seatchString = String(key);
  await updateData();
};

const updateData = async (): Promise<void> => {
  state.loader = true;
  await materialStore[pagination_req.value]({
    page: state.page,
    instans: instans.value,
    searchString: state.seatchString,
    subtypeMaterialId: state.subtypeMaterialIdFromProps,
    typeMaterialId: state.typeMaterialIdFromProps,
    filterByAttention: state.filterByAttention,
    filterByTime: state.filterByTime
  });
  state.loader = false;
};

const paginationFetch = async (): Promise<void> => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};
const callPagination = async (event): Promise<void> => {
  state.loader = true;
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: count.value,
    allFilesLength: items.value.length,
    state: state,
    scrollElement: `.${type.value}`,
    el: document
  });

  state.loader = false;
};

onMounted(async () => {
  emit('unmount_clear_items');
  await updateData();
  tableContainerRef.value.addEventListener('scroll', callPagination);
});
defineExpose({
  clearFilters
});
</script>
<style scoped>
.scroll-table {
  height: 490px;
  overflow-y: scroll;
  direction: none !important;
  width: max-content;
}

.cont {
  float: none !important;
}

.scrolls-type-490 {
  height: 490px !important;
}
</style>
