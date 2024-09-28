<template>
  <div class="pagination-table">
    <div :class="`${props.type}`">
      <YScroll
        :style="{ height: '63vh', width: '532px' }"
        :railStyle="{
          y: {
            right: '4px'
          }
        }"
        @scroll="callPagination"
      >
        <div class="table-yui-kit__border">
          <table class="table-yui-kit">
            <thead class="table-yui-kit__thead">
              <tr class="table-yui-kit__tr">
                <th
                  class="table-yui-kit__th colored"
                  :width="`${props.width}px`"
                >
                  {{ props.title }}
                </th>
              </tr>
              <tr class="table-yui-kit__tr">
                <td class="table-yui-kit__td">
                  <YSearch
                    :placeholder="`Поиск по наименованиям`"
                    @unmount="keySearch"
                    :showHistory="true"
                  />
                </td>
              </tr>
            </thead>
            <MiniLoader v-if="state.loader" />
            <tbody v-else>
              <tr
                v-for="item in props.items"
                :class="`table-yui-kit__tr ${getClassForItem(item, state.activeId)}`"
                :key="item"
                @click="
                  e => {
                    clickItem(item);
                  }
                "
              >
                <td class="table-yui-kit__td">
                  {{ item.name
                  }}<span class="exclamation_item" v-if="item.attention"
                    >!</span
                  >
                </td>
              </tr>
              <tr class="table-yui-kit__empty"></tr>
            </tbody>
          </table>
        </div>
      </YScroll>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { computedClass } from '@/utils/methods';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'clickItem',
  'sortToMyObject',
  'paginationfunction'
]);
const props = withDefaults(defineProps<IPaginationTableProps>(), {
  items: () => [],
  type: '',
  title: '',
  width: 532,
  attention: false,
  isTypeTable: false,
  isMainTable: false,
  hide_filter_responsibil: true,
  count: 0,
  instans: 0,
  subTypeId: null,
  typeId: null
});

const state = reactive({
  page: 0,
  loader: false,
  searchString: '',
  isTableScrolling: false,
  filterByAttention: false,
  filtereByOwn: false,
  filterByTime: false,
  activeId: null,
  typeIdFromProps: null,
  subtypeIdFromProps: null
});

watch(
  () => props.instans,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      state.activeId = null;
      await updateData();
    }
  }
);
watch(
  () => props.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && !props.isTypeTable && newValue !== null) {
      state.subtypeIdFromProps = null;
      state.typeIdFromProps = newValue;
      state.activeId = null;
      clearPaginationData();
      await updateData();
    }
  }
);
watch(
  () => props.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && props.isMainTable && newValue !== null) {
      state.subtypeIdFromProps = newValue;
      state.activeId = null;
      clearPaginationData();
      await updateData();
    }
  }
);

const clickItem = item => {
  emit('clickItem', item, props.type);
  if (state.activeId === item.id) {
    state.activeId = null;
  } else {
    active(item.id);
  }
};

const unmount_filter_attention = async () => {
  state.searchString = '';
  state.page = 0;
  state.filterByAttention = !state.filterByAttention;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_time = async () => {
  state.searchString = '';
  state.page = 0;
  state.filterByTime = !state.filterByTime;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_own = async () => {
  state.searchString = '';
  state.page = 0;
  state.filtereByOwn = !state.filtereByOwn;
  emit('unmount_clear_items');
  await updateData();
};
const active = id => {
  state.activeId = id;
};

const getClassForItem = (item, activeId) =>
  computedClass({
    ban: item?.ban,
    active: activeId === item.id
  });

const clearFilters = async () => {
  state.loader = true;
  state.subtypeIdFromProps = null;
  state.typeIdFromProps = null;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  state.searchString = '';
  state.page = 0;
  state.filterByTime = false;
  state.filterByAttention = false;
  state.filtereByOwn = false;
  emit('unmount_clear_items');
};

const keySearch = async key => {
  clearPaginationData();
  state.activeId = null;
  state.searchString = String(key);
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  const data: any = {
    page: state.page,
    searchString: state.searchString,
    subTypeId: state.subtypeIdFromProps,
    typeId: state.typeIdFromProps,
    isFilteredByDate: state.filterByTime,
    isFilteredByOwn: state.filtereByOwn,
    isFilteredByAttention: state.filterByAttention
  };
  if (!props.instans) {
    data.instance_type = props.instans;
  }
  await emit('paginationfunction', data);
  state.loader = false;
};
const changeTableScroll = parametr => {
  state.isTableScrolling = parametr;
};
const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};
const callPagination = async event => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.count,
    allFilesLength: props.items?.length,
    changeIsScrol: changeTableScroll,
    isScrolling: state.isTableScrolling,
    scrollElement: `.${props.type}`,
    el: document
  });

  state.loader = false;
};
onMounted(async () => {
  state.loader = true;
  await clearFilters();
  state.loader = false;
});
defineExpose({
  clearFilters
});
</script>

<style scoped>
.pagination-table {
  border-radius: 10px;
  display: grid;
  justify-items: center;
  overflow-y: auto;
  overflow-x: hidden;
  background: white;
}

div.table-yui-kit__border {
  margin-top: 12px;
  margin-left: 12px;
  margin-right: 12px;
  margin-bottom: 12px !important;
  overflow: clip !important;
}

:global(table.table-yui-kit) {
  height: 60vh;
}

:global(table.table-yui-kit td) {
  border: initial;
  text-align: left;
  white-space: pre-wrap !important;
}
</style>
