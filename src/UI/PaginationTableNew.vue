<template>
  <div
    :class="`base-pagination-table ${type}`"
    :data-testid="`${props.dataTestid}-Wrapper`"
  >
    <YTable
      ref="table"
      class="base-pagination-table__table table-yui-kit"
      is-show-vertical-scroll
      :data-testid="props.dataTestid"
      :is-error="props.isErrorFetch"
      @error-handler="unmountRefresh"
      @unmount-scroll="callPagination"
    >
      <template #head>
        <YHeadTableRow
          class="table-yui-kit__tr base-pagination-table__head-row"
          :data-testid="`${props.dataTestid}-Thead`"
        >
          <YTableTh
            class="table-yui-kit__th base-pagination-table__th"
            :data-testid="`${props.dataTestid}-Thead-Title`"
            :data-tour-id="
              props.dataTourId ? `${props.dataTourId}-Title` : 'Table-Title'
            "
            >{{ title }}</YTableTh
          >
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          v-model="state.searchString"
          placeholder="Поиск по наименованию"
          show-history
          :data-testid="`${props.dataTestid}-SearchInput`"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Search` : 'Table-Search'
          "
          @choosed="handleSearch"
          @enter="handleSearch"
          @input="scrollToTop"
        />
      </template>

      <template #body>
        <template v-if="props.isLoading">
          <YTableRow
            v-for="row in SKELETON_ROWS_COUNT"
            :key="row"
            class="base-pagination-table__row table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Tbody-SkeletonRow${row}`"
          >
            <YTableTd
              v-for="column in PAGINATION_TABLE_COLUMNS_COUNT"
              :key="column"
              class="table-yui-kit__td base-pagination-table__cell"
              :data-testid="`${props.dataTestid}-Tbody-SkeletonRow${row}-Cell${column}`"
            >
              <YSkeleton class="base-pagination-table__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="mat in items"
            :key="mat.id"
            class="base-pagination-table__row"
            :class="['table-yui-kit__tr', { passive: isPassiveRow(mat).value }]"
            :data-testid="`${props.dataTestid}-Tbody-TableRow`"
            :type="isActiveRow(mat).value && 'selected'"
            @click="() => handleClick(mat, type)"
            @dblclick="dbHandle(mat?.id)"
          >
            <YTableTd
              class="table-yui-kit__td base-pagination-table__cell"
              :data-testid="`${props.dataTestid}-Tbody-Title`"
            >
              <div class="base-pagination-table__name">
                <span>{{ mat.name }}</span>
                <AlertTriangle v-if="mat?.attention" :text="mat?.description" />
              </div>
              <div
                v-if="getAliases(mat).length"
                class="base-pagination-table__aliases"
              >
                <span
                  v-for="matchedAlias in getAliases(mat)"
                  :key="matchedAlias.id"
                  class="base-pagination-table__alias-badge"
                >
                  {{ matchedAlias.alias }}
                </span>
              </div>
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-if="props.isPaginating"
          class="base-pagination-table__row table-yui-kit__tr"
          :data-testid="`${props.dataTestid}-Tbody-PaginationSkeletonRow`"
        >
          <YTableTd
            v-for="column in PAGINATION_TABLE_COLUMNS_COUNT"
            :key="column"
            class="table-yui-kit__td base-pagination-table__cell"
            :data-testid="`${props.dataTestid}-Tbody-PaginationSkeletonCell${column}`"
          >
            <YSkeleton class="base-pagination-table__skeleton" />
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
  useTemplateRef,
  ComputedRef
} from 'vue';
import { getAliases } from '@/utils/helpers/alias.utils';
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
  subTypeId: null,
  typeId: null,
  itemId: null,
  attention: false,
  hide_filter_responsibil: true,
  instans: 0,
  dataTestid: 'PaginationTable',
  dataTourId: '',
  isErrorFetch: false
});

const SKELETON_ROWS_COUNT = 25;
const PAGINATION_TABLE_COLUMNS_COUNT = 1;

const state = reactive({
  isActive: false,
  page: 0,
  searchString: props.searchString || '',
  isTableScrolling: false
});

const table = useTemplateRef('table');
const { items, type, title, count, instans, subTypeId, typeId, itemId } =
  toRefs(props);

const isActiveRow = (mat: any): ComputedRef<boolean> => {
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

const isPassiveRow = (mat: any): ComputedRef<boolean> => {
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

const handleClick = async (entity, type): Promise<void> => {
  emit('change', {
    id: itemId.value !== entity.id ? entity.id : null,
    type,
    active: isActiveRow(entity).value
  });
};

const dbHandle = (id: number): void => {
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
  if (table.value) {
    (table.value as unknown as { scrollToTop: () => void })?.scrollToTop();
  }
};

const clearFilters = async (): Promise<void> => {
  scrollToTop();
  clearPaginationData();
  await updateData();
};

const clearPaginationData = (): void => {
  // Сохраняем текущие строки до успешного ответа первой страницы.
  state.page = 0;
};

const updateData = async (): Promise<void> => {
  emit('paginationFunction', {
    page: state.page,
    instans: instans.value,
    searchString: state.searchString,
    subTypeId: props.subTypeId,
    typeId: props.typeId
  });
};

/**
 * Повторно запрашивает текущую страницу таблицы после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Передаем родителю сохраненные страницу, поиск и связанные идентификаторы.
  await updateData();
};

const paginationFetch = async (): Promise<void> => {
  state.page += 1;
  await updateData();
};

const callPagination = (event: Event): void => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: count.value,
    itemsLength: items.value.length,
    state: state,
    scrollElement: `.${type.value}`
  });
};

const handleSearch = async (str: string): Promise<void> => {
  state.searchString = str;
  state.page = 0;
  await updateData();
};

onMounted(async () => {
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
.base-pagination-table {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  border-radius: 10px;
  align-content: start;
  color: #1d2433;

  --th-vertical-padding: 19px;
}

.base-pagination-table__heading {
  display: grid;
  justify-items: center;
  background: var(--background, var(--white));
  width: 100%;
  z-index: 1;
}

.base-pagination-table__table {
  height: var(--base-pagination-table-height);
  max-height: var(--base-pagination-table-max-height);
}
.base-pagination-table__row {
  transition: all 0.2s ease;
  cursor: pointer;
}

.base-pagination-table__row:hover,
.base-pagination-table__row.active {
  background-color: var(--primary-hover-light-color);
}

.base-pagination-table__row.passive {
  background-color: var(--button-neutral-color);
}

.table-yui-kit__td {
  min-height: 40px;
}
.base-pagination-table__cell {
  display: grid;
  gap: 6px;
}

.base-pagination-table__name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.base-pagination-table__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.base-pagination-table__alias-badge {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #f0e2ff;
  color: #8b3dff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

.base-pagination-table__alias-text {
  color: #757d8a;
  font-size: 14px;
}

.base-pagination-table__skeleton {
  min-height: 1lh;
}
</style>
