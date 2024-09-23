<template>
  <div ref="tableContainerRef" :class="`material-tables__table ${type}`">
    <YScroll
      :style="{ height: '70vh', width: '532px' }"
      :railStyle="{
        y: {
          right: '4px'
        }
      }"
    >
      <div class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="520">
                {{ title }}
              </th>
            </tr>
            <tr class="table-yui-kit__tr">
              <td class="table-yui-kit__td table-yui-kit__td-search">
                <YSearch
                  :placeholder="`Поиск по наименованиям`"
                  @unmount="keySearch"
                  :showHistory="true"
                />
              </td>
            </tr>
          </thead>
          <MiniLoader v-if="loader" />
          <tr
            v-else
            v-for="mat in items"
            class="table-yui-kit__tr"
            :key="mat.id"
            @click="
              e => {
                emit('clickMat', mat, type);
                active(mat.id);
              }
            "
          >
            <td class="table-yui-kit__td">
              {{ mat.name }}
              <span class="exclamation_item" v-if="mat.attention">!</span>
            </td>
          </tr>
        </table>
      </div>
    </YScroll>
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
div.table-yui-kit__border {
  overflow: clip !important;
  width: 520px;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e2e2e2;
  }
}

.table-yui-kit {
  font-size: 14px;
  margin-top: 0;
  border: none;
  width: 520px;
  table-layout: fixed;
  & td {
    text-align: left;
  }
}

.material-tables__table {
  padding: 12px;
  width: 545px;
  border-radius: 10px;
  background: white;
  overflow-y: auto;
  height: 70vh;
}

.ps__thumb-x,
.ps__rail-x {
  display: none !important;
}
</style>
