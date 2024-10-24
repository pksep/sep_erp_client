<template>
  <div class="pagination-table">
    <div :class="`${props.type}`">
      <YScroll
        :style="{ height: '63vh' }"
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
                <th class="table-yui-kit__th colored">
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
                :class="`table-yui-kit__tr ${item?.ban ? 'ban' : ''}`"
                :key="item"
                @click="
                  e => {
                    clickItem(e.target.parentElement, item);
                  }
                "
              >
                <td class="table-yui-kit__td">
                  {{ item.name }}
                  <span class="warning-block" v-if="item.attention">
                    <YIcon name="alert-triangle" />
                  </span>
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
import { onMounted, reactive, ref, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';

const emit = defineEmits([
  'unmount_clear_items',
  'change',
  'sortToMyObject',
  'paginationFunction'
]);
const props = withDefaults(defineProps<IPaginationTableProps>(), {
  items: () => [],
  type: '',
  title: '',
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
  activeId: null,
  typeIdFromProps: null,
  subtypeIdFromProps: null
});

const selectedTdElement = ref<HTMLElement | null>(null);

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

const changeTdActive = (type, entities) => {
  if (selectedTdElement.value == null) return;
  if (props.type != type) {
    selectedTdElement.value.classList.replace('active', 'passive');
  } else {
    selectedTdElement.value.classList.add('active');
  }
  if (
    Object.keys(entities).indexOf(props.type) >
    Object.keys(entities).indexOf(type)
  ) {
    selectedTdElement.value?.classList.remove('passive');
  }
};

const clickItem = (e, item) => {
  selectedTdElement.value?.classList.remove('active');
  selectedTdElement.value?.classList.remove('passive');
  selectedTdElement.value = e;
  emit('change', {
    id: item.id,
    type: props.type
  });
};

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
    typeId: state.typeIdFromProps
  };
  if (!props.instans) {
    data.instance_type = props.instans;
  }
  await emit('paginationFunction', data);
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
  clearFilters,
  changeTdActive
});
</script>

<style scoped>
.pagination-table {
  border-radius: 10px;
  display: grid;
  justify-items: center;
  overflow-y: auto;
  overflow-x: hidden;
  width: 27.8vw;
  background: white;
}

div.table-yui-kit__border {
  margin-top: 12px;
  margin-left: 12px;
  margin-right: 12px;
  margin-bottom: 12px !important;
  width: 26.6vw;
  overflow: clip !important;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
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
