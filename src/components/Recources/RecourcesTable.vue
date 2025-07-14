<template>
  <YTable
    class="resources-table__table"
    is-show-vertical-scroll
    :data-testId="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="resources-table__head-row"
        :data-testId="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="resources-table__th"
          :data-testId="`${props.dataTestid}-HeadRow-Title`"
        >
          {{ headerTitle }}
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="resources-table__search"
        show-history
        v-model="state.searchString"
        :placeholder="searchPlaceholder"
        :data-testId="`${props.dataTestid}-Search`"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        class="resources-table__row"
        v-for="item in state.items"
        :key="item.id"
        :class="{
          'table-row_active': item.id === state.selectedId
        }"
        :data-testId="`${props.dataTestid}-Row-${item.id}`"
        @click="handleClick(item.id)"
        @dblclick="handleDoubleClick(item as T)"
      >
        <YTableTd
          class="resources-table__td"
          :data-testId="`${props.dataTestid}-Row-${item.id}-Name`"
        >
          {{ item.name }}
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
import { EnumEntityDeliveryItem } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'RecourcesTable'
});

const props = withDefaults(defineProps<IRecourcesTableProps<T>>(), {
  hidenIds: () => [],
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
  selectedId: null,
  searchString: props.searchString,
  items: []
});

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmountSearch = (value: string): void => emit('unmount-search', value);

watch([() => props.items, () => props.hidenIds], () => {
  const selectedItem = props.items.find(item => item.id === state.selectedId);

  if (!selectedItem) state.selectedId = null;

  init();
});

watch([() => props.type, () => props.instance], () => {
  state.selectedId = null;
  state.searchString = props.searchString;
});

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
  line-height: 100%;
  height: 60px;
}

.resources-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}
</style>
