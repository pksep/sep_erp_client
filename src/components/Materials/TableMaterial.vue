<template>
  <div>
    <div
      ref="tableContainerRef"
      :class="`cont scroll-table scrolls-type-490 ${type}`"
    >
      <QuickFilter
        v-if="attention"
        @attention="unmount_filter_attention"
        @date_first="unmount_filter_time"
        @my_object="emit('sortToMyObject')"
        :hide_filter_responsibil="hide_filter_responsibil"
      />

      <table class="type-table">
        <tbody class="fixed_table_10">
          <tr>
            <th :class="width ? width : 'width-350'">
              {{ title }}
            </th>
          </tr>
          <tr>
            <td>
              <Search
                :placeholder="`Поиск по наименованиям`"
                @unmount="keySearch"
              />
            </td>
          </tr>
        </tbody>
        <MiniLoader v-if="loader" />
        <tr
          v-else
          v-for="mat in items"
          :class="`td-row ${mat?.ban ? 'del_background' : ''} ${activeTd === mat.id ? 'td-row-all' : ''}`"
          :key="mat.id"
          @click="
            e => {
              emit('clickMat', mat, type);
              active(mat.id);
            }
          "
        >
          <td>
            {{ mat.name
            }}<span class="exclamation_item" v-if="mat.attention">!</span>
          </td>
        </tr>
        <tr>
          <td>...</td>
        </tr>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref, toRefs, watch } from 'vue';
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

const tableContainerRef = ref(null);
const page = ref(1);
const loader = ref(false);
const seatchString = ref('');
const isTableScrolling = ref(false);
const filterByAttention = ref(false);
const filterByTime = ref(false);
const activeTd = ref(null);
const typeMaterialIdFromProps = ref(null);
const subtypeMaterialIdFromProps = ref(null);

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    clearPaginationData();
    activeTd.value = null;
    await updateData();
  }
});
watch(typeMaterialId, async (newValue, oldValue) => {
  if (
    newValue !== oldValue &&
    type.value !== 'typeMaterial' &&
    newValue !== null
  ) {
    typeMaterialIdFromProps.value = newValue;
    activeTd.value = null;
    clearPaginationData();
    await updateData();
  }
});
watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value === 'material' && newValue !== null) {
    subtypeMaterialIdFromProps.value = newValue;
    activeTd.value = null;
    clearPaginationData();
    await updateData();
  }
});

const unmount_filter_attention = async () => {
  filterByAttention.value = !filterByAttention.value;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_time = async () => {
  filterByTime.value = !filterByTime.value;
  emit('unmount_clear_items');
  await updateData();
};

const active = id => {
  activeTd.value = id;
};

const clearFilters = async () => {
  loader.value = true;
  subtypeMaterialIdFromProps.value = null;
  typeMaterialIdFromProps.value = null;
  clearPaginationData();
  await updateData();
  loader.value = false;
};

const clearPaginationData = () => {
  seatchString.value = '';
  page.value = 1;
  filterByTime.value = false;
  filterByAttention.value = false;
  emit('unmount_clear_items');
};

const keySearch = async key => {
  clearPaginationData();
  activeTd.value = null;
  seatchString.value = String(key);
  await updateData();
};

const updateData = async () => {
  loader.value = true;
  await materialStore[pagination_req.value]({
    page: page.value,
    instans: instans.value,
    searchString: seatchString.value,
    subtypeMaterialId: subtypeMaterialIdFromProps.value,
    typeMaterialId: typeMaterialIdFromProps.value,
    filterByAttention: filterByAttention.value,
    filterByTime: filterByTime.value
  });
  loader.value = false;
};
const changeTableScroll = parametr => {
  isTableScrolling.value = parametr;
};
const paginationFetch = async () => {
  loader.value = true;
  page.value += 1;
  await updateData();
  loader.value = false;
};
const callPagination = async event => {
  loader.value = true;
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: count.value,
    allFilesLength: items.value.length,
    changeIsScrol: changeTableScroll,
    isScrolling: isTableScrolling.value,
    scrollElement: `.${type.value}`,
    el: document
  });

  loader.value = false;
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
