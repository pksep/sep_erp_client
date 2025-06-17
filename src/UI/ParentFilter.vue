<template>
  <YSelectList
    class="parent-filter"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isParentFilterOpened || props.isPrint"
    @change="val => (state.isParentFilterOpened = val)"
  >
    <template #header>
      <YButton
        :data-testid="`${props.dataTestid}-Button-Choose`"
        type="primary"
        size="little"
        @click.stop="handleBaseProduct"
      >
        {{ $tt('parentFilter.buttons.chooseObject') }}
      </YButton>
      <YButton
        type="outline"
        :disabled="isEntityMapEmpty(state.tableItems)"
        @click.stop="removeAllItems"
        size="little"
        :data-testid="`${props.dataTestid}-Button-Clear`"
      >
        {{ $tt('parentFilter.buttons.clear') }}
      </YButton>
      <YIcon
        v-if="state.isParentFilterOpened"
        class="parent-filter__close-icon"
        name="chevron-up"
        width="16px"
        height="16px"
        :data-testid="`${props.dataTestid}-ArrowUp`"
      />
      <YIcon
        name="chevron-down"
        width="16px"
        height="16px"
        class="parent-filter__close-icon"
        v-if="!state.isParentFilterOpened"
        :data-testid="`${props.dataTestid}-ArrowDown`"
      />
    </template>
    <template #options>
      <hr class="parent-filter__hr" />
      <ParentFilterTable
        v-if="!isEntityMapEmpty(state.tableItems)"
        :items="state.items"
        :table-items="state.tableItems"
        @unmount-remove="deleteItem"
      />
      <span
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
        v-else
      >
        <span class="red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </template>
  </YSelectList>
  <ModalBaseProduct
    :open="state.openBaseProduct"
    :list="state.items"
    :is-one="props.isOne"
    @unmount="unmountBaseProduct"
    @close="state.openBaseProduct = false"
    :data-testid="`${props.dataTestid}Modal`"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type {
  IParentFilterType,
  IParentFilterEmits
} from './interfaces/parent-filter';
import { isEntityMapEmpty, useParentTableItems } from './items/parent-filter';

import ParentFilterTable from './ParentFilterTable.vue';
import ModalBaseProduct from '@/components/BaseProduct/ModalBaseProductNew.vue';

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter'
});

const emits = defineEmits<IParentFilterEmits>();

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  tableItems: new Map(),
  items: []
});

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};

const removeAllItems = (): void => {
  state.tableItems.clear();
  state.items = [];
  emits('unmount', state.items);
};

const unmountBaseProduct = (items): void => {
  state.tableItems = useParentTableItems({
    entities: items
  });
  state.items = items;
  emits('unmount', items);
};

const deleteItem = (inx: number): void => {
  state.tableItems.forEach(item => {
    if (item.entities) {
      item.entities = item.entities.filter(entity => entity.id !== inx);
      state.items = item.entities;
    }
  });
  emits('unmount', state.items);
};
</script>

<style scoped>
.parent-filter {
  --width: inital;

  &:deep(.select-list-yui-kit__current) {
    gap: 10px;
    justify-content: start;
    padding: 6px 5px;

    &.active-yui-kit {
      border-bottom-left-radius: 0;
      border-bottom-right-radius: 0;

      border-bottom: 0;
    }

    & .parent-filter__close-icon {
      margin-left: auto;
    }
  }
}

.parent-filter :deep(.select-list-yui-kit__list) {
  border-top: 0;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  margin-top: -1px;
  padding: 5px;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;

  & .red {
    color: var(--red4);
  }
}

.parent-filter__hr {
  border: 0.5px solid var(--grey1);
  margin: 0;
  margin-top: 2px;
  margin-bottom: 7px;
  height: 1px;
  width: calc(inherit - 2px);
}

</style>
