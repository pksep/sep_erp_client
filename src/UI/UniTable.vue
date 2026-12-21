<template>
  <div
    class="uni-table__wrapper"
    :column-count="props.data?.header?.length"
    :data-testid="`${props.dataTestid}-Wrapper`"
    :data-tour-id="props.dataTourId"
  >
    <YTable
      ref="tableRef"
      :class="`uni-table__table ${props.data.type}`"
      :data-testid="`${props.dataTestid}-Table`"
      :is-error="props.isErrorFetch"
      @error-handler="unmountRefresh"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRow
          class="uni-table__head-row"
          :data-testid="`${props.dataTestid}-TableRow`"
          :data-tour-id="
            props.dataTourId ? `${props.dataTourId}-Header` : undefined
          "
        >
          <slot name="header-row" />
          <template v-for="item of props.data.header" :key="item.label">
            <YTableTh
              :class="`uni-table__th uni-table__${item.label}`"
              :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
              :data-tour-id="
                props.dataTourId
                  ? `${props.dataTourId}-${toPascalCase(item.label)}`
                  : 'Header-Row-TableHead'
              "
            >
              <div class="uni-table-checkbox__wrapper">
                <YCheckbox
                  v-if="item.label === 'checkbox'"
                  v-model="allCheckedValue"
                  size="small"
                  :data-testid="`${props.dataTestid}-Thead-Checkbox`"
                  :data-tour-id="
                    props.dataTourId
                      ? `${props.dataTourId}-SelectAll`
                      : undefined
                  "
                  :disabled="props.data?.body?.length === 0"
                  @change="handleCheckAll"
                />
                <template v-else>
                  {{ $tt(`${props.translationPrefix}.${item.label}`) }}
                </template>
              </div>
            </YTableTh>
          </template>
        </YHeadTableRow>
      </template>
      <template v-if="props.showSearch" #search>
        <YSearch
          v-model="state.searchString"
          class="large-table__search"
          show-history
          :data-tour-id="
            props.dataTourId
              ? `${props.dataTourId}-Search`
              : 'Header-Row-Search'
          "
          :placeholder="props.data.placeholder"
          @enter="unmountSearch"
        />
      </template>

      <template #body>
        <template v-if="props.isLoading">
          <YTableRow
            v-for="row in SKELETON_ROWS_COUNT"
            :key="row"
            class="uni-table__row"
            :data-testid="`${props.dataTestid}-SkeletonRow-${row}`"
          >
            <YTableTd
              v-for="column in skeletonColumnsCount"
              :key="column"
              class="uni-table__td"
              :data-testid="`${props.dataTestid}-SkeletonRow-${row}-Cell-${column}`"
            >
              <YSkeleton class="uni-table__skeleton" />
            </YTableTd>
          </YTableRow>
        </template>

        <template v-else>
          <YTableRow
            v-for="(item, inx) in props.data.body"
            :key="props.usePageWindow && 'id' in item ? String(item.id) : inx"
            :class="[`uni-table__row`, item.styleClass]"
            :data-table-page-row="
              props.usePageWindow && 'id' in item ? item.id : undefined
            "
            :data-testid="`${props.dataTestid}-TableRow-${inx}`"
            @click.stop="unmountClick(item)"
            @dblclick.stop="unmountDblClick(item)"
          >
            <slot name="body-row" />

            <template v-for="entity of props.data.header" :key="entity.label">
              <YTableTd
                :class="['uni-table__td', `uni-table__${entity.label}`]"
                :data-testid="`${props.dataTestid}-TableCell-${entity.label}`"
              >
                <div
                  v-if="entity.label === 'checkbox'"
                  class="uni-table-checkbox__wrapper"
                >
                  <YCheckbox
                    size="small"
                    :data-testid="`${props.dataTestid}-Tbody-Checkbox`"
                    :model-value="state.checked.has(item['id'])"
                    @change="() => handleSelect(item['id'] as number)"
                    @click.stop
                  />
                </div>
                <template
                  v-else-if="
                    entity.label === 'name' &&
                    props.data.type === ActionEntityTypes.material
                  "
                >
                  <div class="uni-table__name-cell">
                    <span
                      v-permission-disabled="props.linkPermission"
                      :class="{
                        'uni-table__cell-link': isLinkCell(entity.label)
                      }"
                    >
                      {{ item[entity.label] }}
                    </span>
                    <div
                      v-if="getItemAliases(item).length"
                      class="uni-table__aliases"
                    >
                      <span
                        v-for="materialAlias in getItemAliases(item)"
                        :key="materialAlias.id"
                        class="uni-table__alias-badge"
                      >
                        {{ materialAlias.alias }}
                      </span>
                    </div>
                  </div>
                </template>
                <template v-else-if="isLinkCell(entity.label)">
                  <span
                    v-permission-disabled="props.linkPermission"
                    class="uni-table__cell-link"
                  >
                    {{ item[entity.label] }}
                  </span>
                </template>
                <template v-else>
                  {{ item[entity.label] }}
                </template>
              </YTableTd>
            </template>
          </YTableRow>
        </template>

        <YTableRow
          v-if="props.isPaginating"
          class="uni-table__row"
          :data-testid="`${props.dataTestid}-PaginationSkeletonRow`"
        >
          <YTableTd
            v-for="column in skeletonColumnsCount"
            :key="column"
            class="uni-table__td"
            :data-testid="`${props.dataTestid}-PaginationSkeletonCell-${column}`"
          >
            <YSkeleton class="uni-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts" generic="T extends { styleClass?: ClassValue }">
import { reactive, watch } from 'vue';
import { toPascalCase } from '@/utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { getAliases } from '@/utils/helpers/alias.utils';

import type { IUniTableProps, IUniTableEmits } from './interfaces/uni-table.ts';
import { ClassValue } from '@/utils/types/types';
import { computed } from 'vue';

const props = withDefaults(defineProps<IUniTableProps<T>>(), {
  dataTestid: `UniTable`,
  isLoading: false,
  isPaginating: false,
  showSearch: true
});

const emits = defineEmits<IUniTableEmits<T>>();
const SKELETON_ROWS_COUNT = 25;

const state = reactive<{ searchString: string; checked: Set<number> }>({
  searchString: props.data.searchString || '',
  checked: new Set()
});

const allCheckedValue = computed(
  () =>
    state.checked.size === props.data.body.length && props.data.body.length > 0
);

/**
 * Возвращает количество колонок для skeleton-строк.
 * @returns Количество колонок таблицы или безопасный fallback.
 */
const skeletonColumnsCount = computed(() => {
  // Количество skeleton-колонок должно совпадать с количеством заголовков.
  return Math.max(props.data.header?.length || 0, 1);
});

const isLinkCell = (label: string): boolean => {
  return props.linkCellLabels?.includes(label) || false;
};

const getItemAliases = (item: T) => {
  if (props.data.type !== ActionEntityTypes.material) return [];

  const normalizedSearch = props.data.searchString.trim().toLowerCase();
  if (!normalizedSearch) return [];

  return getAliases(item as { aliases?: unknown }).filter(materialAlias =>
    materialAlias.alias.toLowerCase().includes(normalizedSearch)
  );
};

watch(
  () => props.data.searchString,
  () => {
    // Синхронизируем локальный v-model поиска с внешним значением таблицы.
    state.searchString = props.data.searchString;
  },
  {
    immediate: true
  }
);

const unmountClick = (item: T): void => {
  const hasCheckbox = !!props.data.header.find(
    item => item.label === 'checkbox'
  );
  if (hasCheckbox) {
    handleSelect(item['id']);
    return;
  }
  emits('unmount-click', item);
};

const unmountDblClick = (item: T): void => {
  emits('unmount-dbl-click', item);
};

const unmountScroll = (event: Event): void => {
  emits('unmount-scroll', event);
};

const unmountSearch = (str: string): void => {
  emits('unmount-search', str);
};

/**
 * Запрашивает повторную загрузку данных у компонента-владельца запроса.
 */
const unmountRefresh = (): void => {
  // Внешний компонент повторяет запрос с текущими параметрами таблицы.
  emits('unmount-refresh');
};

const unmountSelect = (): void => {
  emits('unmount-select', state.checked);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    props.data.body.forEach(item => state.checked.add(item['id']));
  } else state.checked.clear();
  unmountSelect();
};

const handleSelect = (id: number): void => {
  if (state.checked.has(id)) {
    state.checked.delete(id);
  } else {
    state.checked.add(id);
  }
  unmountSelect();
};
</script>

<style scoped>
.uni-table__wrapper {
  color: var(--text-primary);
  background-color: var(--surface-overlay);
}

.uni-table__checkbox {
  width: 52px;
}

.uni-table-checkbox__wrapper {
  display: grid;
  place-items: center;
}

.uni-table__skeleton {
  min-height: 1lh;
}
.uni-table__td {
  height: 40px;
}

.uni-table__name-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.uni-table__cell-link {
  color: var(--text-link);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.uni-table__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.uni-table__alias-badge {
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
</style>
