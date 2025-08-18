<template>
  <div class="ostatkipcbd-table" :data-testid="props.dataTestid">
    <Loader v-if="state.loader" data-testid="OstatkiPCBDTable-Loader" />
    <h3 data-testid="OstatkiPCBDTable-Title" class="ostatkipcbd-table__title">
      {{ props.title }}
    </h3>
    <YTableNew
      class="ostatkipcbd-table__table"
      @unmount-scroll="callPagination"
      is-show-vertical-scroll
      :data-testid="`${props.dataTestid}-Table`"
    >
      <template #head>
        <YHeadTableRowNew data-testid="OstatkiPCBDTable-Header-Thead">
          <template
            v-for="item of state.ostatkiTableItems.header"
            :key="item.label"
          >
            <YTableTh
              v-if="item.show === props.isShowInKit || item.show === 'both'"
              :class="`${transformToClasses(item.label, ['ostatki', 'table'])}`"
              :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YHeadTableRowNew>
      </template>
      <template #search>
        <YSearch
          v-model="state.searchString"
          :placeholder="props.keySearchText"
          show-history
          data-testid="OstatkiPCBDTable-SearchInput"
          @enter="search"
          @choosed="search"
        />
      </template>
      <template #body>
        <YTableRowNew
          v-for="item in props.items"
          :key="item.id"
          @click="setItem({ item })"
          @dblclick="emits('dblclickItem', item.id)"
          :data-testid="`OstatkiPCBDTable-Row${item.id}`"
          :type="
            props.entity?.id === item.id && props.entity?.isActive && 'selected'
          "
          :class="{
            passive: props.entity?.id === item.id && props.entity?.isPassive
          }"
        >
          <YTableTd
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Designation"
          >
            {{ item.designation }}
          </YTableTd>
          <YTableTd
            v-if="!props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-Article"
          >
            {{ item.articl }}
          </YTableTd>
          <YTableTd v-else data-testid="OstatkiPCBDTable-Row-Designation">
            {{ item.designation }}
          </YTableTd>
          <YTableTd data-testid="OstatkiPCBDTable-Row-Name">
            {{ item.name }}
            <AlertTriangle v-if="item?.attention" :text="item?.description" />
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            data-testid="OstatkiPCBDTable-Row-Stock"
            class="ostatkipcbd-table__body-center"
          >
            {{ item.quantity }}
          </YTableTd>
          <YTableTd
            data-testid="OstatkiPCBDTable-Row-PlannedArrival"
            class="ostatkipcbd-table__body-center"
          >
            {{ item.production_ordered }}
          </YTableTd>
          <YTableTd
            v-if="props.isShowInKit"
            data-testid="OstatkiPCBDTable-Row-InKits"
            class="ostatkipcbd-table__body-center"
          >
            {{ item.in_kit }}
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted, watch } from 'vue';
import { handleScroll } from '@/utils/pagination';
import { toPascalCase } from '@/utils';
import { transformToClasses } from '@/utils/translate';
import { ostatkiTableItems } from './ostatki-pcbd-data';
import type {
  IOstatkiPCBDTableProps,
  IOstatkiPCBDTableEmits
} from '@/components/Sclad/OstatkPCBD/interfaces/interfaces';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

const searchParams = new URLSearchParams(window.location.search);

const emits = defineEmits<IOstatkiPCBDTableEmits>();

const props = withDefaults(defineProps<IOstatkiPCBDTableProps>(), {
  items: () => [],
  itemsCount: 0,
  isShowInKit: false,
  keySearchText: '',
  listDetalIdsProps: () => [],
  listCbedIdsProps: () => []
});

const state = reactive({
  page: 0,
  activeElement: {
    id: null,
    isActive: false,
    isPassive: false
  },
  searchString: '',
  loader: false,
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
      state.searchString = '';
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
      state.searchString = '';
      clearPaginationData();
      state.listDetalIds = newVal;
      await updateData();
      state.loader = false;
    }
  }
);

const clearPaginationData = () => {
  emits('clearItemData');
  state.page = 0;
};

const setItem = ({ item }) => {
  state.loader = true;

  if (props.entity?.isActive && item.id === props.entity?.id) {
    emits('clickItem', {
      item: { id: null, listCbed: [], listDetal: [] },
      isActive: false
    });
  } else {
    emits('clickItem', { item, isActive: true });
  }
  state.loader = false;
};

watch(
  () => state.searchString,
  async str => {
    state.searchString = str;
  }
);

const search = async (): Promise<void> => {
  state.loader = true;
  clearPaginationData();
  state.listCbedIds = [];
  state.listDetalIds = [];
  await updateData();
  state.loader = false;
};

const updateData = async () => {
  state.loader = true;
  emits('paginationFetch', {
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
    itemsCount: props.itemsCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: `.ostatkipcbd-table__tWable`
  });
};

onMounted(async () => {
  if (searchParams.get('type') === props.type) {
    state.searchString = searchParams.get('q') || '';
  }
  clearPaginationData();
  await updateData();
});
</script>
<style scoped>
.ostatkipcbd-table__table {
  margin: 12px;
  margin-top: 0;
  height: calc(100vh - 221px);
}

h3.ostatkipcbd-table__title {
  font-weight: bold;
  margin: 0;
  justify-self: center;
  margin-top: 15px;
  font-size: 16px;
  color: var(--text-blue);
}

td.ostatkipcbd-table__body-center {
  text-align: center;
}

.ostatkipcbd-table {
  background: var(--white);
  display: grid;
  align-content: start;
  gap: 15px;
  border-radius: 5px;
  --th-vertical-padding: 19px;
  --th-horizontal-padding: 6px;
  & th {
    line-height: 100%;
  }
}

.ostatkipcbd-table__table {
  table-layout: fixed;
  & :deep(.table__head) {
    background-color: var(--white);
  }
  & th,
  td {
    overflow-wrap: break-word;
    overflow: hidden;
  }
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

.ostatkipcbd-table__table:has(.scroll-wrapper__track_vertical) {
  margin-right: 3px;
}
</style>
