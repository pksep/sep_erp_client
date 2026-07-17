<template>
  <div :class="`base-pagination-table ${type}`" :data-testid="props.dataTestid">
    <div
      class="base-pagination-table__wrapper"
      :data-testid="`${props.dataTestid}-Wrapper`"
    >
      <div
        class="table-yui-kit__border"
        :data-testid="`${props.dataTestid}-Table-Box`"
      >
        <table class="table-yui-kit" :data-testid="`${props.dataTestid}-Table`">
          <thead
            class="table-yui-kit__thead"
            :data-testid="`${props.dataTestid}-Table-Thead`"
          >
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-Thead-TableRow`"
            >
              <th
                class="table-yui-kit__th colored"
                :data-testid="`${props.dataTestid}-Thead-Title`"
              >
                {{ title }}
              </th>
            </tr>
            <tr
              class="table-yui-kit__tr"
              :data-testid="`${props.dataTestid}-TableRow-Search`"
            >
              <td
                class="table-yui-kit__td table-yui-kit__td-search"
                :data-testid="`${props.dataTestid}-Search`"
              >
                <YSearch
                  v-model="state.searchString"
                  placeholder="Поиск по наименованию"
                  show-history
                  :data-testid="`${props.dataTestid}-SearchInput`"
                  @enter="handleSearch"
                />
              </td>
            </tr>
          </thead>
          <tbody
            ref="scroll"
            class="table-yui-kit__tbody"
            :data-testid="`${props.dataTestid}-Tbody`"
            @scroll="e => nextTick(() => callPagination(e))"
          >
            <template v-if="isLoading">
              <YTableRow
                v-for="l in 25"
                :key="l"
                class="pagination-table__row table-yui-kit__tr"
              >
                <YTableTd
                  v-for="i in 1"
                  :key="i"
                  class="pagination-table__td table-yui-kit__td"
                >
                  <YSkeleton class="pagination-table__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>

            <template v-else> </template>
            <tr
              v-for="mat in items"
              :key="mat.id"
              :class="[
                'table-yui-kit__tr',
                { active: isActiveRow(mat).value },
                { passive: isPassiveRow(mat).value }
              ]"
              :data-testid="`${props.dataTestid}-Tbody-TableRow`"
              @click="() => handleClick(mat, type)"
              @dblclick.stop="dbHandle(mat.id)"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`${props.dataTestid}-Tbody-Title`"
              >
                {{ mat.name }}

                <AlertTriangle v-if="mat?.attention" :text="mat?.description" />
              </td>
            </tr>

            <YTableRow
              v-if="isPaginating"
              class="pagination-table__row table-yui-kit__tr"
            >
              <YTableTd
                v-for="i in 1"
                :key="i"
                class="pagination-table__td table-yui-kit__td"
              >
                <YSkeleton class="pagination-table__skeleton" />
              </YTableTd>
            </YTableRow>

            <tr
              class="table-yui-kit__empty"
              :data-testid="`${props.dataTestid}-TableRow-Empty`"
            ></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import {
  onMounted,
  reactive,
  ref,
  toRefs,
  watch,
  nextTick,
  computed
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';
import AlertTriangle from './AlertTriangle.vue';

const emit = defineEmits([
  'unmountClearItems',
  'paginationFunction',
  'change',
  'dbchange'
]);

const props = withDefaults(defineProps<IPaginationTableProps>(), {
  items: () => [],
  title: '',
  count: 0,
  searchString: '',
  subTypeId: null,
  typeId: null,
  itemId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});

const state = reactive({
  isActive: false,
  page: 0,
  searchString: props.searchString,
  isTableScrolling: false
});

const scroll = ref<HTMLElement | null>(null);

const { items, type, title, count, instans, subTypeId, typeId, itemId } =
  toRefs(props);

const isActiveRow = (mat: any) => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && !subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && !itemId.value) {
      return mat.id === subTypeId.value;
    }

    if (type.value === PaginationTableTypes.item) {
      return mat.id === itemId.value;
    }

    return false;
  });
};

const isPassiveRow = (mat: any) => {
  return computed(() => {
    if (type.value === PaginationTableTypes.type && subTypeId.value) {
      return mat.id === typeId.value;
    }

    if (type.value === PaginationTableTypes.subtype && itemId.value) {
      return mat.id === subTypeId.value;
    }

    return false;
  });
};

const handleClick = async (entity, type) => {
  emit('change', {
    id: entity.id,
    type,
    active: isActiveRow(entity).value
  });
};

const dbHandle = (id: number) => {
  emit('dbchange', id);
};

const clearSelectedTypes = (): void => {
  emit('change', {
    id: null,
    type: PaginationTableTypes.type,
    active: true
  });
};

const scrollToTop = (): void => {
  if (!scroll.value) return;
  scroll.value.scrollTop = 0;
};

const clearFilters = async () => {
  scrollToTop();
  clearPaginationData();
  await updateData();
};

const clearPaginationData = () => {
  emit('unmountClearItems');
  state.page = 0;
};

const updateData = async () => {
  await emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subTypeId: props.subTypeId,
    typeId: props.typeId
  });
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = (event: Event): void => {
  if (scroll.value.scrollTop > 0) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      itemsCount: count.value,
      itemsLength: items.value.length,
      state: state,
      scrollElement: `.${type.value}`
    });
  }
};

const handleSearch = async (): Promise<void> => {
  clearPaginationData();
  await updateData();
};

onMounted(async () => {
  emit('unmountClearItems');
  await updateData();
});

watch(
  () => props.searchString,
  newValue => {
    state.searchString = newValue || '';
  }
);

watch(
  () => props.instans,
  async (newValue, oldValue) => {
    if (newValue !== oldValue) {
      clearPaginationData();
      clearSelectedTypes();
      await updateData();
    }
  }
);

watch(
  () => props.typeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value !== PaginationTableTypes.type) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.subTypeId,
  async (newValue, oldValue) => {
    if (newValue !== oldValue && type.value === PaginationTableTypes.item) {
      clearPaginationData();
      await updateData();
    }
  }
);

watch(
  () => props.filterParams,
  async () => {
    clearPaginationData();
    clearSelectedTypes();
    await updateData();
  },
  { deep: true }
);

defineExpose({
  clearFilters
});
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  border-radius: 10px;
  align-content: start;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--surface-overlay));
  width: 100%;
  z-index: 1;
}

div.table-yui-kit__border {
  width: 26.9vw;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid var(--border-table);
  }
}

.pagination-tables__table__wrapper {
  padding: 12px;
}

.pagination-tables__table {
  width: 28.3vw;
  border-radius: 10px;
  background: white;
  overflow-y: auto;
  height: 58vh;
}

table.table-yui-kit th.table-yui-kit__th {
  height: 66px;
  color: #1d2433;
  font-size: 14px;
}

table.table-yui-kit > tbody {
  margin-bottom: 10px;
  --offset-height: calc(var(--offset, 0px) - 85px);
}

table.table-yui-kit > tbody > tr.table-yui-kit__tr {
  cursor: pointer;
}

div.table-yui-kit__border {
  margin: 12px;
  overflow: visible;
  box-sizing: content-box;
}

th.table-yui-kit__th {
  border-radius: 15px 15px 0 0 !important;
}

.pagination-table__skeleton {
  min-height: 1lh;
}
</style>
