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
        @my_object="emit('sortToMyObject')"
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
          :class="`td-row ${item?.ban ? 'del_background' : ''} ${state.activeTd === item.id ? 'td-row-all' : ''}`"
          :key="item"
          @click="
            e => {
              emit('clickMat', item, props.type);
              active(item.id);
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
import { useMaterialStore } from '@/stores/material';

const materialStore = useMaterialStore();
const emit = defineEmits(['unmount_clear_items', 'clickMat', 'sortToMyObject']);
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
  hide_filter_responsibil: {
    type: Boolean,
    default: false
  },
  count: {
    type: Number,
    default: 0
  },
  pagination_req: {
    type: String,
    required: true
  },
  instans: {
    type: Number,
    default: 0
  },
  subtypeMaterialId: {
    type: Number,
    default: null
  },
  typeMaterialId: {
    type: Number,
    default: null
  }
});

const state = reactive({
  page: 0,
  loader: false,
  seatchString: '',
  isTableScrolling: false,
  filterByAttention: false,
  filterByTime: false,
  activeTd: null,
  typeMaterialIdFromProps: null,
  subtypeMaterialIdFromProps: null
});
const tableContainerRef = ref(null);

watch(
  () => props.instans,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      state.activeTd = null;
      await updateData();
    }
  }
);
watch(
  () => props.typeMaterialId,
  async (newValue, oldValue) => {
    if (
      newValue !== oldValue &&
      props.type !== 'typeMaterial' &&
      newValue !== null
    ) {
      state.typeMaterialIdFromProps = newValue;
      state.activeTd = null;
      clearPaginationData();
      await updateData();
    }
  }
);
watch(
  () => props.subtypeMaterialId,
  async (newValue, oldValue) => {
    if (
      newValue !== oldValue &&
      props.type === 'material' &&
      newValue !== null
    ) {
      state.subtypeMaterialIdFromProps = newValue;
      state.activeTd = null;
      clearPaginationData();
      await updateData();
    }
  }
);

const unmount_filter_attention = async () => {
  state.filterByAttention = !state.filterByAttention;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_time = async () => {
  state.filterByTime = !state.filterByTime;
  emit('unmount_clear_items');
  await updateData();
};

const active = id => {
  state.activeTd = id;
};

const clearFilters = async () => {
  state.loader = true;
  state.subtypeMaterialIdFromProps = null;
  state.typeMaterialIdFromProps = null;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  state.seatchString = '';
  state.page = 0;
  state.filterByTime = false;
  state.filterByAttention = false;
  emit('unmount_clear_items');
};

const keySearch = async key => {
  clearPaginationData();
  state.activeTd = null;
  state.seatchString = String(key);
  await updateData();
};

const updateData = async () => {
  state.loader = true;
  await materialStore[props.pagination_req]({
    page: state.page,
    instans: props.instans,
    searchString: state.seatchString,
    subtypeMaterialId: state.subtypeMaterialIdFromProps,
    typeMaterialId: state.typeMaterialIdFromProps,
    filterByAttention: state.filterByAttention,
    filterByTime: state.filterByTime
  });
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
