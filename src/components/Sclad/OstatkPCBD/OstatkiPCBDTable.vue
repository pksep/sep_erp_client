<template>
  <div class="ostatkipcbd-table" :data-testid="props.dataTestid">
    <Loader v-if="state.loader" data-testid="OstatkiPCBDTable-Loader" />
    <h3 class="ostatkipcbd-table__title">{{ props.title }}</h3>
    <div class="table-yui-kit__border" @scroll="callPagination">
      <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
        <thead
          class="table-yui-kit__thead"
          data-testid="OstatkiPCBDTable-Header-Thead"
        >
          <tr class="table-yui-kit__tr">
            <template
              v-for="item of state.ostatkiTableItems.header"
              :key="item.label"
            >
              <th
                v-if="item.show === props.isShowInKit || item.show === 'both'"
                :class="`table-yui-kit__th colored ${transformToClasses(item.label, ['ostatki', 'table'])}`"
                :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
              >
                {{ $tt(item.label) }}
              </th>
            </template>
          </tr>
          <tr
            class="table-yui-kit__tr"
            data-testid="OstatkiPCBDTable-SearchRow"
          >
            <td
              class="table-yui-kit__td-search"
              colspan="5"
              data-testid="OstatkiPCBDTable-Search-Data"
            >
              <YSearch
                                v-model="state.searchString"
                :placeholder="props.keySearchText"
                show-history
                data-testid="OstatkiPCBDTable-SearchInput"
              />
            </td>
          </tr>
        </thead>
        <tbody
          data-testid="OstatkiPCBDTable-TableBody"
          class="table-yui-kit__tbody"
        >
          <tr
            v-for="item in props.items"
            :key="item.id"
            @click="
              e => setItem({ item, e: (e.target as HTMLElement).parentElement })
            "
            @dblclick="emit('dblclickItem', item.id)"
            :data-testid="`OstatkiPCBDTable-Row${item.id}`"
            class="table-yui-kit__tr"
          >
            <td
              v-if="!props.isShowInKit"
              data-testid="OstatkiPCBDTable-Row-Designation"
              class="table-yui-kit__td"
            >
              {{ item.designation }}
            </td>
            <td
              v-if="!props.isShowInKit"
              data-testid="OstatkiPCBDTable-Row-Article"
              class="table-yui-kit__td"
            >
              {{ item.articl }}
            </td>
            <td
              v-else
              data-testid="OstatkiPCBDTable-Row-Designation"
              class="table-yui-kit__td"
            >
              {{ item.designation }}
            </td>
            <td
              data-testid="OstatkiPCBDTable-Row-Name"
              class="table-yui-kit__td"
            >
              {{ item.name }}
            </td>
            <td
              data-testid="OstatkiPCBDTable-Row-Stock"
              class="table-yui-kit__td"
            >
              {{ item.quantity }}
            </td>
            <td
              data-testid="OstatkiPCBDTable-Row-PlannedArrival"
              class="table-yui-kit__td"
            >
              {{ item.production_ordered }}
            </td>
            <td
              v-if="props.isShowInKit"
              class="table-yui-kit__td"
              data-testid="OstatkiPCBDTable-Row-InKits"
            >
              {{ item.in_kit }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';
import { IOstatkiPCBDTableProps } from '@/components/Sclad/OstatkPCBD/interfaces/interfaces';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import { ostatkiTableItems } from './ostatki-pcbd-data';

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
  listCbedIds: [] as number[],
  ostatkiTableItems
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

watch(
  () => state.searchString,
  async str => {
    state.loader = true;
    clearPaginationData();
    state.listCbedIds = [];
    state.listDetalIds = [];
    state.searchString = str;
    await updateData();
    state.loader = false;
  }
);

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
.table-yui-kit__border {
  overflow-y: scroll;
  height: calc(100vh - 221px);
  margin: 12px;
  margin-top: 0;
}

h3.ostatkipcbd-table__title {
  font-weight: bold;
  margin: 0;
  justify-self: center;
  margin-top: 15px;
  font-size: 16px;
  color: var(--text-blue);
}

.ostatkipcbd-table {
  background: var(--white);
  display: grid;
  gap: 15px;
  border-radius: 5px;
}

table.table-yui-kit {
  table-layout: fixed;
  width: 100%;
  & th.ostatki-table__th-designation {
    width: 112px;
  }
  & th.ostatki-table__th-articl {
    width: 100px;
  }
  & th.ostatki-table__th-name {
    min-width: 160px;
    max-width: 175px;
  }
  & th.ostatki-table__th-stock {
    width: 85px;
  }
  & th.ostatki-table__th-plannedArrival {
    width: 70px;
  }
  & th.ostatki-table__th-inKits {
    width: 85px;
  }
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--grey13);
  }
}
</style>
