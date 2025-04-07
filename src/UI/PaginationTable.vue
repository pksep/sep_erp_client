<template>
  <div :data-testid="props.dataTestid">
    <div
      @scroll="callPagination"
      :class="`cont scroll-table scrolls-type-490 ${props.type}`"
      data-testid="PaginationTable-ScrollContainer-Container"
    >
      <QuickFilter
        v-if="props.attention"
        @attention="unmount_filter_attention"
        @date_first="unmount_filter_time"
        @my_object="unmount_filter_own"
        :hide_filter_responsibil="props.hide_filter_responsibil"
        data-testid="PaginationTable-QuickFilter-Component"
      />
      <table class="type-table" data-testid="PaginationTable-Table-Component">
        <tbody
          class="fixed_table_10"
          data-testid="PaginationTable-TableHeader-Container"
        >
          <tr data-testid="PaginationTable-TableHeader-Row">
            <th
              :style="{ width: `${props.width}px` }"
              data-testid="PaginationTable-TableHeader-Title"
            >
              {{ props.title }}
            </th>
          </tr>
          <tr
            v-if="props.showSearch"
            data-testid="PaginationTable-TableHeader-SearchRow"
          >
            <td data-testid="PaginationTable-TableHeader-SearchCell">
              <Search
                :placeholder="`Поиск по наименованиям`"
                @unmount="keySearch"
                data-testid="PaginationTable-Search-Component"
              />
            </td>
          </tr>
        </tbody>
        <tbody data-testid="PaginationTable-TableBody-Container">
          <MiniLoader
            v-if="state.loader"
            data-testid="PaginationTable-MiniLoader-Component"
          />
          <tr
            v-else
            v-for="item in props.items"
            :class="getClassForItem(item, state.activeId)"
            :key="item.id"
            @click="
              e => {
                clickItem(item);
              }
            "
            :data-testid="`PaginationTable-TableBody-ItemRow${item.id}`"
          >
            <td data-testid="PaginationTable-TableBody-ItemCell">
              {{ item.name
              }}<span
                class="exclamation_item"
                v-if="item.attention"
                data-testid="PaginationTable-TableBody-ExclamationItem"
                >!</span
              >
            </td>
          </tr>
          <tr data-testid="PaginationTable-TableBody-EmptyRow">
            <td data-testid="PaginationTable-TableBody-Empty">...</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { computedClass } from '@sep-erp-server/zod-shared';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'clickItem',
  'sortToMyObject',
  'paginationfunction'
]);
const props = withDefaults(defineProps<IPaginationTableProps>(), {
  showSearch: true,
  items: () => [],
  type: '',
  title: '',
  width: 350,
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
  isScrolling: false,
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
    'td-row': true,
    del_background: item?.ban,
    'td-row-all': activeId === item.id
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
  state.activeId = null;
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
  if (props.instans) {
    data.instance_type = props.instans;
  }
  await emit('paginationfunction', data);
  state.loader = false;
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
    state: state,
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
.scroll-table {
  height: 490px;
  overflow-y: scroll;
  direction: none !important;
  width: max-content;
}

.width-150 {
  width: 150px;
}

.cont {
  float: none !important;
}

.scrolls-type-490 {
  height: 490px !important;
}
</style>
