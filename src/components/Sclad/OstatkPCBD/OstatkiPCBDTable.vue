<template>
  <div
    @scroll="callPagination"
    :class="`scroll-table ${props.type}`"
    :data-testid="props.dataTestid"
  >
    <Loader v-if="state.loader" data-testid="OstatkiPCBDTable-Loader" />
    <table class="table-base-detal" :data-testid="`${props.dataTestid}-Table`">
      <thead class="fixed_table_10" data-testid="OstatkiPCBDTable-Header-Thead">
        <tr data-testid="OstatkiPCBDTable-Header-Row">
          <th
            colspan="5"
            scope="col"
            data-testid="OstatkiPCBDTable-Header-Title"
          >
            {{ props.title }}
          </th>
        </tr>
        <tr>
          <th
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Header-Designation"
            class="designation"
          >
            Обозначение
          </th>
          <th
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Header-Article"
            class="articl"
          >
            Артикул
          </th>
          <th
            v-else
            data-testid="OstatkiPCBDTable-Header-Designation"
            class="descignation"
          >
            Обозначение
          </th>
          <th data-testid="OstatkiPCBDTable-Header-Name" class="name">
            Наименование
          </th>
          <th data-testid="OstatkiPCBDTable-Header-Stock" class="numbers">
            Остаток на складе
          </th>
          <th
            data-testid="OstatkiPCBDTable-Header-PlannedArrival"
            class="numbers"
          >
            План. приход
          </th>
          <th
            v-if="props.isShowInKit"
            data-testid="OstatkiPCBDTable-Header-InKits"
            class="numbers"
          >
            В наборах
          </th>
        </tr>
        <tr data-testid="OstatkiPCBDTable-SearchRow">
          <td colspan="5" data-testid="OstatkiPCBDTable-Search-Data">
            <Search
              :placeholder="props.keySearchText"
              @unmount="keySearch"
              data-testid="OstatkiPCBDTable-SearchInput"
            />
          </td>
        </tr>
      </thead>
      <tbody data-testid="OstatkiPCBDTable-TableBody">
        <tr
          v-for="item in props.items"
          :key="item.id"
          class="td-row"
          @click="
            e => setItem({ item, e: (e.target as HTMLElement).parentElement })
          "
          @dblclick="emit('dblclickItem', item.id)"
          :data-testid="`OstatkiPCBDTable-Row${item.id}`"
        >
          <td
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Designation"
          >
            {{ item.designation }}
          </td>
          <td
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Article"
          >
            {{ item.articl }}
          </td>
          <td v-else data-testid="OstatkiPCBDTable-Row-Designation">
            {{ item.designation }}
          </td>
          <td data-testid="OstatkiPCBDTable-Row-Name">
            {{ item.name }} <DiscontinuedIcon v-if="item.discontinued" />
          </td>
          <td class="center" data-testid="OstatkiPCBDTable-Row-Stock">
            {{ item.quantity }}
          </td>
          <td class="center" data-testid="OstatkiPCBDTable-Row-PlannedArrival">
            {{ item.production_ordered }}
          </td>
          <td
            v-if="props.isShowInKit"
            class="center"
            data-testid="OstatkiPCBDTable-Row-InKits"
          >
            {{ item.in_kit }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { IOstatkiPCBDTableProps } from '@/components/Sclad/OstatkPCBD/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';

const emit = defineEmits([
  'paginationFetch',
  'clearItemData',
  'clickItem',
  'dblclickItem'
]);

const props = withDefaults(defineProps<IOstatkiPCBDTableProps>(), {
  items: () => [],
  itemsCount: 0,
  isShowInKit: false,
  keySearchText: '',
  listDetalIdsProps: () => [],
  listCbedIdsProps: () => []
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

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.itemsCount,
    allFilesLength: props.items.length,
    state: state,
    scrollElement: `.${props.type}`
  });
};

onMounted(async () => {
  clearPaginationData();
  await updateData();
});
</script>
<style scoped>
.scroll-table {
  height: 700px;
  overflow-y: scroll;
  width: fit-content;
}

table {
  width: 100%;
  font-size: 14px;
  table-layout: fixed;
}

.fixed_table_10 {
  top: 0;
}

th {
  word-break: break-all;
}

th.numbers {
  width: 10%;
}

th.name {
  width: 20%;
}

th.articl,
th.designation {
  width: 10%;
}
</style>
