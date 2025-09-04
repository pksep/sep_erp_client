<template>
  <div class="uni-table__wrapper" :data-testid="`${props.dataTestid}-Wrapper`">
    <YTable
      :class="`uni-table__table ${props.data.type}`"
      ref="tableRef"
      :data-testid="`${props.dataTestid}-Table`"
      @unmount-scroll="unmountScroll"
    >
      <template #head>
        <YHeadTableRow
          class="uni-table__head-row"
          :data-testid="`${props.dataTestid}-TableRow`"
        >
          <template v-for="item of props.data.header" :key="item.label">
            <YTableTh
              :class="`uni-table__th uni-table__${item.label}`"
              :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
            >
              {{ $tt(`${props.translationPrefix}.${item.label}`) }}
            </YTableTh>
          </template>
        </YHeadTableRow>
      </template>
      <template #search>
        <YSearch
          class="large-table__search"
          v-model="state.searchString"
          :placeholder="props.data.placeholder"
          show-history
          @enter="unmountSearch"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="(item, inx) in props.data.body"
          :key="inx"
          :class="[`uni-table__row`, item.styleClass]"
          :data-testid="`${props.dataTestid}-TableRow-${inx}`"
          @click.stop="unmountClick(item)"
          @dblclick.stop="unmountDblClick(item)"
        >
          <template v-for="entity of props.data.header" :key="entity.label">
            <YTableTd
              :class="['uni-table__td', `uni-table__${entity.label}`]"
              :data-testid="`${props.dataTestid}-TableCell-${entity.label}`"
            >
              {{ item[entity.label] }}
            </YTableTd>
          </template>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts" generic="T extends { styleClass: ClassValue }">
import { reactive, watch } from 'vue';
import { toPascalCase } from '@/utils';

import type { IUniTableProps, IUniTableEmits } from './interfaces/uni-table.ts';
import { ClassValue } from '@/utils/types/types';

const props = withDefaults(defineProps<IUniTableProps<T>>(), {
  dataTestid: `UniTable`
});

const emits = defineEmits<IUniTableEmits<T>>();

const state = reactive<{ searchString: string }>({
  searchString: ''
});

watch(
  () => props.data.searchString,
  () => {
    state.searchString = props.data.searchString;
  }
);

const unmountClick = (item: T): void => {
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
</script>

<style scoped>
.uni-table__wrapper {
  color: var(--text-black);
  background-color: var(--white);
}
</style>
