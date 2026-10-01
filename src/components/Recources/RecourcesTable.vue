<template>
  <YTable
    class="resources-table__table"
    is-show-vertical-scroll
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isFetchError"
    @error-handler="emit('unmount-refresh')"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="resources-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="resources-table__th"
          :data-testid="`${props.dataTestid}-HeadRow-Title`"
          data-tour-id="RecourcesTable-Column-Stolbec1-1"
        >
          {{ headerTitle }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchString"
        class="resources-table__search"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        :placeholder="searchPlaceholder"
        @choosed="unmountSearch"
        @enter="unmountSearch"
        data-tour-id="RecourcesTable-Filter-Filtr1-1"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 5" :key="l" class="resources-table__row">
          <YTableTd class="resources-table__td">
            <YSkeleton class="resources-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="item in state.items"
          :key="item.id"
          class="resources-table__row"
          :class="{
            'table-row_active': item.id === state.selectedId
          }"
          :data-testid="`${props.dataTestid}-Row-${item.id}`"
          @click="handleClick(item.id)"
          @dblclick="handleDoubleClick(item as T)"
        >
          <YTableTd
            class="resources-table__td resources-table__td_content"
            :data-testid="`${props.dataTestid}-Row-${item.id}-Name`"
          >
            <div class="resources-table__name">
              {{ item.name }}
            </div>
            <div
              v-if="getResourceAliases(item).length"
              class="resources-table__aliases"
            >
              <span
                v-for="matchedAlias in getResourceAliases(item)"
                :key="matchedAlias.id"
                class="resources-table__alias-badge"
              >
                {{ matchedAlias.alias }}
              </span>
            </div>
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow v-if="isPaginating" class="resources-table__row">
        <YTableTd class="resources-table__td">
          <YSkeleton class="resources-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts" generic="T extends { id: number; name: string }">
import {
  IRecourcesTableEmit,
  IRecourcesTableProps
} from '@/components/Recources/interface/interface';
import { AliasItem, getAliases } from '@/utils/helpers/alias.utils';
import { EnumEntityDeliveryItem } from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'RecourcesTable'
});

const props = withDefaults(defineProps<IRecourcesTableProps<T>>(), {
  hidenIds: () => [],
  isFetchError: false,
  searchString: '',
  type: EnumEntityDeliveryItem.material,
  dataTestid: 'RecourcesTable'
});

const emit = defineEmits<IRecourcesTableEmit<T>>();

const state = reactive<{
  selectedId: number | null;
  searchString: string;
  items: T[];
}>({
  selectedId: props.selectedId || null,
  searchString: props.searchString,
  items: []
});

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmountSearch = (value: string): void => emit('unmount-search', value);

/** Возвращает типизированные алиасы строки таблицы ресурсов. */
const getResourceAliases = (item: unknown): AliasItem[] => {
  // Приводим generic-строку к минимальному контракту helper-функции.
  return getAliases(item as { aliases?: unknown });
};

watch([() => props.items, () => props.hidenIds], () => {
  const selectedItem = props.items.find(item => item.id === state.selectedId);

  if (!selectedItem) state.selectedId = null;

  init();
});

watch([() => props.type, () => props.instance], () => {
  state.selectedId = null;
  state.searchString = props.searchString;
});

watch(
  () => props.selectedId,
  () => {
    state.selectedId = props.selectedId;
  }
);

const handleClick = (id: number): void => {
  if (state.selectedId !== id) {
    state.selectedId = id;
  } else {
    state.selectedId = null;
  }

  emit('unmount-select', state.selectedId);
};

const handleDoubleClick = (item: T): void => {
  emit('unmount-doublt-click', item);
};

const init = (): void => {
  state.items = reactive(
    props.items.filter(item => !props.hidenIds.includes(item.id))
  );
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.resources-table__th {
  height: 60px;
}

.resources-table__td {
  height: 40px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.resources-table__name {
  overflow-wrap: anywhere;
}

.resources-table__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.resources-table__alias-badge {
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

.resources-table__alias-text {
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.2;
}

.resources-table__skeleton {
  min-height: 1lh;
}
</style>
