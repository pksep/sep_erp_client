<template>
  <div @scroll="callPagination" :class="`scroll-table ${props.type}`">
    <Loader v-if="state.loader" />
    <table class="table-base-detal">
      <tbody class="fixed_table_10">
        <tr>
          <th colspan="5" scope="col">{{ props.title }}</th>
        </tr>
        <tr>
          <th v-if="!props.isShowInKit">Заводской номер</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Остаток на складе</th>
          <th>План. приход</th>
          <th v-if="props.isShowInKit">В наборах</th>
        </tr>
        <tr>
          <td colspan="5">
            <Search :placeholder="props.keySearchText" @unmount="keySearch" />
          </td>
        </tr>
      </tbody>
      <tr
        v-for="item in props.items"
        :key="item.id"
        class="td-row"
        @click="e => setItem({ item, e: e.target.parentElement })"
        @dblclick="emit('dblclickItem', item.id)"
      >
        <td v-if="!props.isShowInKit">{{ item.fabricNumber }}</td>
        <td>{{ item.articl }}</td>
        <td>{{ item.name }}</td>
        <td class="center">{{ item.quantity }}</td>
        <td class="center">{{ item.production_ordered }}</td>
        <td v-if="props.isShowInKit" class="center">{{ item.in_kit }}</td>
      </tr>
    </table>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch, PropType } from 'vue';
import { eSelectSpan } from '@/js/methods';
import { handleScroll } from '@/js/pagination';

const emit = defineEmits([
  'paginationFetch',
  'clearItemData',
  'clickItem',
  'dblclickItem'
]);

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  items: {
    type: Array as PropType<any[]>,
    default: () => []
  },
  itemsCount: {
    type: Number,
    default: 0
  },
  isShowInKit: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  keySearchText: {
    type: String,
    default: ''
  },
  listDetalIdsProps: {
    type: Array as PropType<number[]>,
    default: () => []
  },
  listCbedIdsProps: {
    type: Array as PropType<number[]>,
    default: () => []
  }
});

const state = reactive({
  activeElementId: null,
  page: 0,
  searchString: '',
  loader: false,
  element: null,
  isScrolling: false,
  listDetalIds: [] as number[],
  listCbedIds: [] as number[]
});

watch(
  () => props.listCbedIdsProps,
  async (newVal: number[]) => {
    if (props.type === 'cbed') {
      state.loader = true;
      clearPaginationData();
      state.listCbedIds = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

watch(
  () => props.listDetalIdsProps,
  async (newVal: number[]) => {
    state.loader = true;
    if (props.type === 'detal') {
      clearPaginationData();
      state.listDetalIds = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

const clearPaginationData = () => {
  emit('clearItemData');
  state.page = 0;
  state.searchString = '';
};
const setItem = async ({ item, e }) => {
  state.loader = true;

  state.loader = false;
  if (item.id === state.activeElementId) {
    await emit('clickItem', {
      item: { ...item, listCbed: [], listDetal: [] },
      e
    });
    e.classList.remove('td-row-all');
    state.element = null;
    state.activeElementId = null;
  } else {
    await emit('clickItem', { item, e });
    state.activeElementId = item.id;
    state.element = eSelectSpan(state.element, e);
  }
};

const keySearch = async str => {
  state.loader = true;
  clearPaginationData();
  state.listCbedIds = [];
  state.listDetalIds = [];
  state.searchString = str;
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFetch', {
    page: state.page,
    searchString: state.searchString,
    listCbedIds: state.listCbedIds,
    listDetalIds: state.listDetalIds
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    props.itemsCount,
    props.items.length,
    changeScroll,
    state.isScrolling,
    `.${props.type}`,
    document
  );
};

onMounted(async () => {
  clearPaginationData();
  await updateData();
});
</script>
<style scoped>
.scroll-table {
  height: 700px;
  float: left;
  width: 470px;
  overflow-y: scroll;
}
</style>
