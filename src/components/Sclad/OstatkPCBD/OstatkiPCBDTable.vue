<template>
  <div class="ostatkipcbd-table" :data-testid="props.dataTestid">
    <h3
      class="ostatkipcbd-table__title"
      data-testid="OstatkiPCBDTable-Title"
      :data-tour-id="`OstatkiPCBDTable-${props.type}-Title`"
    >
      {{ props.title }}
    </h3>

    <div class="ostatkipcbd-table__table-wrapper">
      <YTable
        class="ostatkipcbd-table__table"
        is-show-vertical-scroll
        :data-testid="`${props.dataTestid}-Table`"
        @unmount-scroll="callPagination"
      >
        <template #head>
          <YHeadTableRow data-testid="OstatkiPCBDTable-Header-Thead">
            <template
              v-for="item of state.ostatkiTableItems.header"
              :key="item.label"
            >
              <YTableTh
                v-if="item.show === props.isShowInKit || item.show === 'both'"
                :class="`${transformToClasses(item.label, ['ostatki', 'table'])}`"
                :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
                :data-tour-id="`OstatkiPCBDTable-${props.type}-Column-${item.label.split('.').pop()}`"
              >
                {{ $tt(item.label) }}
              </YTableTh>
            </template>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch
            v-model="state.searchString"
            data-testid="OstatkiPCBDTable-SearchInput"
            show-history
            :data-tour-id="`OstatkiPCBDTable-${props.type}-Search`"
            :placeholder="props.keySearchText"
            @choosed="search"
            @enter="search"
          />
        </template>

        <template #body>
          <template v-if="isLoading">
            <YTableRow v-for="l in 30" :key="l" class="ostatkipcbd-table__row">
              <YTableTd v-for="i in 5" :key="i" class="ostatkipcbd-table__td">
                <YSkeleton class="ostatkipcbd-table__skeleton" />
              </YTableTd>
            </YTableRow>
          </template>

          <template v-else>
            <YTableRow
              v-for="item in props.items"
              :key="item.id"
              :class="{
                passive: props.entity?.id === item.id && props.entity?.isPassive
              }"
              :data-testid="`OstatkiPCBDTable-Row${item.id}`"
              :type="
                props.entity?.id === item.id &&
                props.entity?.isActive &&
                'selected'
              "
              @click="setItem({ item })"
              @dblclick="emits('dblclickItem', item.id)"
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
                <TableNameCell
                  :attention="item?.attention"
                  :data-testid="`${dataTestid}-Row${item.id}-Name-TableNameCell`"
                  :description="item?.description"
                  :discontinued="item?.discontinued"
                  :is-link="false"
                >
                  {{ item.name }}
                </TableNameCell>
              </YTableTd>

              <YTableTd
                class="ostatkipcbd-table__body-center"
                data-testid="OstatkiPCBDTable-Row-Stock"
              >
                {{ item.quantity }}
              </YTableTd>

              <YTableTd
                class="ostatkipcbd-table__body-center"
                data-testid="OstatkiPCBDTable-Row-PlannedArrival"
              >
                {{ item.production_ordered }}
              </YTableTd>

              <YTableTd
                v-if="props.isShowInKit"
                class="ostatkipcbd-table__body-center"
                data-testid="OstatkiPCBDTable-Row-InKits"
              >
                {{ item.in_kit }}
              </YTableTd>
            </YTableRow>
          </template>

          <YTableRow v-if="isPaginating" class="ostatkipcbd-table__row">
            <YTableTd v-for="i in 5" :key="i" class="ostatkipcbd-table__td">
              <YSkeleton class="ostatkipcbd-table__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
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
import { ActionEntityTypes, ParentTypeEnum } from '@pksep/zod-shared';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const emits = defineEmits<IOstatkiPCBDTableEmits>();

const props = withDefaults(defineProps<IOstatkiPCBDTableProps>(), {
  items: () => [],
  itemsCount: 0,
  isShowInKit: false,
  keySearchText: '',
  relativeData: () => ({
    parentType: null,
    parentId: null
  }),
  searchString: ''
});

const state = reactive({
  page: 0,
  activeElement: {
    id: null,
    isActive: false,
    isPassive: false
  },
  relativeData: {
    parentType: null,
    parentId: null
  },
  searchString: '',
  isScrolling: false,
  listDetalIds: [] as number[],
  listCbedIds: [] as number[],
  ostatkiTableItems
});

watch(
  () => props.relativeData,
  async newVal => {
    const isUpdateData =
      newVal.parentType === ParentTypeEnum.product ||
      (newVal.parentType === ParentTypeEnum.cbed &&
        props.type === ActionEntityTypes.detal) ||
      !newVal.parentId;

    if (isUpdateData) {
      state.searchString = '';
      clearPaginationData();
      state.relativeData = newVal;
      await updateData();
    }
  }
);

watch(
  () => props.searchString,
  newSearchString => {
    // Поисковую строку восстанавливаем из route props.
    state.searchString = newSearchString || '';
  }
);

const clearPaginationData = () => {
  emits('clearItemData');
  state.page = 0;
};

const setItem = ({ item }) => {
  if (props.entity?.isActive && item.id === props.entity?.id) {
    emits('clickItem', {
      item: { id: null, listCbed: [], listDetal: [] },
      isActive: false
    });
  } else {
    emits('clickItem', { item, isActive: true });
  }
};

watch(
  () => state.searchString,
  async str => {
    state.searchString = str;
  }
);

const search = async (): Promise<void> => {
  clearPaginationData();
  state.listCbedIds = [];
  state.listDetalIds = [];
  emits('unmount-search', state.searchString);
  await updateData();
};

const updateData = async () => {
  emits('paginationFetch', {
    page: state.page,
    searchString: state.searchString,
    relativeData: state.relativeData
  });
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: props.itemsCount,
    itemsLength: props.items.length,
    state: state,
    scrollElement: `.scroll-wrapper__slot`
  });
};

onMounted(async () => {
  state.searchString = props.searchString || '';
  clearPaginationData();
  await updateData();
});
</script>
<style scoped>
.ostatkipcbd-table__table {
  height: calc(100vh - 240px);
  width: 100%;
}

h3.ostatkipcbd-table__title {
  font-weight: bold;
  margin: 0;
  justify-self: center;
  margin-top: 15px;
  font-size: 16px;
  color: var(--text-brand);
}

td.ostatkipcbd-table__body-center {
  text-align: center;
}

.ostatkipcbd-table {
  width: 100%;
  background: var(--surface-overlay);
  display: grid;
  align-content: start;
  gap: 15px;
  border-radius: 5px;
}

.ostatkipcbd-table__table {
  & :deep(.table__head) {
    background-color: var(--surface-overlay);
  }
  & th,
  td {
    overflow: hidden;
    hyphens: auto;
  }

  & td {
    hyphens: auto;
    overflow-wrap: anywhere;
  }
  & th.ostatki-table__th-designation {
    width: 120px;
    height: 40px;
  }
  & th.ostatki-table__th-articl {
    width: 90px;
  }
  & th.ostatki-table__th-name {
    width: 140px;
  }
  & th.ostatki-table__th-stock {
    width: 60px;
  }
  & th.ostatki-table__th-plannedArrival {
    width: 90px;
  }
  & th.ostatki-table__th-inKits {
    width: 90px;
  }
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-table);
  }
}

.ostatkipcbd-table__table:not(:has(.ostatki-table__th-articl))
  th.ostatki-table__th-name {
  width: 155px;
}

.ostatkipcbd-table__table:not(:has(.ostatki-table__th-articl))
  th.ostatki-table__th-plannedArrival {
  width: 90px;
}

.ostatkipcbd-table__table-wrapper {
  padding: 12px 3px 12px 12px;
  overflow: auto;
  scrollbar-width: none;
}

.ostatkipcbd-table__table-wrapper::-webkit-scrollbar {
  display: none;
}

.ostatkipcbd-table__skeleton {
  min-height: 1lh;
}

.ostatkipcbd-table td {
  height: 40px;
}
</style>
