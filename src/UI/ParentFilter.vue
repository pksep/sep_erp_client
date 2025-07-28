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
        :disabled="state.items?.length === 0"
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

      <Teleport to="body">
        <ModalBaseProduct
          :open="state.openBaseProduct"
          :list="state.items"
          :is-one="props.isOne"
          :is-show-detal
          @unmount="unmountBaseProduct"
          @close="state.openBaseProduct = false"
          :data-testid="`${props.dataTestid}Modal`"
        />
      </Teleport>
    </template>
    <template #options>
      <hr class="parent-filter__hr" />
      <ParentFilterTable
        v-if="state.items?.length"
        :items="state.items"
        @unmount-remove="deleteItem"
        :multiple="props.multiple"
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
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type {
  IParentFilterType,
  IParentFilterEmits,
  EntriesEntityType,
  IParentItems
} from './interfaces/parent-filter';

import ParentFilterTable from './ParentFilterTable.vue';
import ModalBaseProduct from '@/components/BaseProduct/ModalBaseProductNew.vue';

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter',
  isShowDetal: true,
  multiple: false
});

const emits = defineEmits<IParentFilterEmits>();

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  items: []
});

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};

const removeAllItems = (): void => {
  state.items = [];
  if (!props.multiple) {
    emits('unmount-select', null);
  } else {
    emits('unmount-select', state.items);
  }
};

const unmountBaseProduct = (
  items: EntriesEntityType[] | IParentItems[]
): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
};

const deleteItem = (items: EntriesEntityType[] | IParentItems[]): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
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

      border-bottom: 1px solid transparent;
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
