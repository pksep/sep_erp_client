<template>
  <div>
    <div
      ref="tableContainerRef"
      :class="`cont scroll-table scrolls-type-490 ${props.type}`"
    >
      <QuickFilter
        v-if="props.attention"
        @attention="unmount_filter_attention"
        @date_first="unmount_filter_time"
        @my_object="unmount_filter_own"
        :hide_filter_responsibil="props.hide_filter_responsibil"
      />

      <table class="type-table">
        <tbody class="fixed_table_10">
          <tr>
            <th :class="width ? props.width : 'width-350'">
              {{ props.title }}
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
        <MiniLoader v-if="state.loader" />
        <tr
          v-else
          v-for="item in props.items"
          :class="getClassForItem(item, state.activeId)"
          :key="item"
          @click="
            e => {
              clickItem(item);
            }
          "
        >
          <td>
            {{ item.name
            }}<span class="exclamation_item" v-if="item.attention">!</span>
          </td>
        </tr>
        <tr>
          <td>...</td>
        </tr>
      </table>
    </div>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { handleScroll } from '@/js/pagination';
import { computedClass } from '@/js/methods';

const emit = defineEmits([
  'unmount_clear_items',
  'clickItem',
  'sortToMyObject',
  'paginationfunction'
]);
const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  type: {
    type: String,
    default: ''
  },
  title: {
    type: String,
    default: ''
  },
  width: {
    type: String,
    default: ''
  },
  attention: {
    type: Boolean,
    default: false
  },
  isTypeTable: {
    type: Boolean,
    default: false
  },
  isMainTable: {
    type: Boolean,
    default: false
  },
  hide_filter_responsibil: {
    type: Boolean,
    default: false
  },
  count: {
    type: Number,
    default: 0
  },
  instans: {
    type: Number,
    default: 0
  },
  subTypeId: {
    type: Number,
    default: null
  },
  typeId: {
    type: Number,
    default: null
  }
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
const tableContainerRef = ref(null);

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
  state.filterByTime = false;
  state.filterByAttention = false;
  state.isFilteredByOwn = false;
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
  const data = {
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
  await handleScroll(
    event,
    paginationFetch,
    props.count,
    props.items.length,
    changeTableScroll,
    state.isTableScrolling,
    `.${props.type}`,
    document
  );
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
