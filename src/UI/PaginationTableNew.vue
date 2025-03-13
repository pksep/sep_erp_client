<template>
  <div :class="`base-pagination-table ${type}`">
    <MiniLoader v-if="state.loader" />
    <YTable
      ref="table"
      class="base-pagination-table__table table-yui-kit"
      is-show-vertical-scroll
      @unmount-scroll="callPagination"
    >
      <template #head>
        <YHeadTableRow class="table-yui-kit__tr">
          <YTableTh class="table-yui-kit__th">{{ title }}</YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          placeholder="Поиск по наименованию"
          v-model="state.searchString"
          :showHistory="true"
          @input="scrollToTop"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="mat in items"
          :key="mat.id"
          class="base-pagination-table__row"
          :class="[
            'table-yui-kit__tr',
            { active: isActiveRow(mat).value },
            { passive: isPassiveRow(mat).value }
          ]"
          @click="() => handleClick(mat, type)"
          @dblclick="dbHandle"
        >
          <YTableTd class="table-yui-kit__td">
            {{ mat.name }}
            <span class="warning-block" v-if="mat.attention">
              <YIcon name="alert-triangle" width="20" height="20" />
            </span>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>
<script setup lang="ts">
import {
  onMounted,
  reactive,
  toRefs,
  watch,
  computed,
  useTemplateRef
} from 'vue';
import { handleScroll } from '@/utils/pagination';
import { IPaginationTableProps } from '@/UI/interfaces/interfaces';
import { PaginationTableTypes } from '@/components/PaginationTable/enums/enums';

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
  subTypeId: null,
  typeId: null,
  itemId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0
});

const state = reactive({
  isActive: false,
  loader: false,
  page: 0,
  searchString: '',
  isTableScrolling: false
});

// const scroll = ref<HTMLElement | null>(null);
const table = useTemplateRef('table');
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

const dbHandle = () => {
  emit('dbchange');
};

const clearSelectedTypes = (): void => {
  emit('change', {
    id: null,
    type: PaginationTableTypes.type,
    active: true
  });
};

const scrollToTop = (): void => {
  if (table.value) {
    (table.value as unknown as { scrollToTop: () => void })?.scrollToTop();
  }
};

const clearFilters = async () => {
  scrollToTop();
  state.loader = true;
  clearPaginationData();
  await updateData();
  state.loader = false;
};

const clearPaginationData = () => {
  emit('unmountClearItems');
  state.page = 0;
};

const updateData = async () => {
  state.loader = true;
  await emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subTypeId: props.subTypeId,
    typeId: props.typeId
  });
  state.loader = false;
};

const paginationFetch = async () => {
  state.loader = true;
  state.page += 1;
  await updateData();
  state.loader = false;
};

const callPagination = (event: Event): void => {
  state.loader = true;
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: count.value,
    allFilesLength: items.value.length,
    state: state,
    scrollElement: `.${type.value}`,
    el: document
  });

  state.loader = false;
};

onMounted(async () => {
  emit('unmountClearItems');
  await updateData();
});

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
  () => state.searchString,
  async () => {
    state.page = 0;
    await updateData();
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
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;
}
.base-pagination-table__row {
  transition: all 0.2 ease;
  cursor: pointer;
}

.base-pagination-table__row:hover,
.base-pagination-table__row.active,
.base-pagination-table__row.passive {
  background-color: var(--blue11);
}
/* 
div.table-yui-kit__border {
  width: 26.9vw;
}

table.table-yui-kit tr.table-yui-kit__tr {
  & td.table-yui-kit__td-search {
    border-bottom: 0.5px solid #e2e2e2;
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
} */
</style>
