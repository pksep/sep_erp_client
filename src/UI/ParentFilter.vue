<template>
  <!-- <YSelectList
    class="parent-filter"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isParentFilterOpened || props.isPrint"
    @change="val => (state.isParentFilterOpened = val)"
  >
    <template #header>
      <YButton
        size="little"
        type="primary"
        :data-testid="`${props.dataTestid}-Button-Choose`"
        @click.stop="handleBaseProduct"
      >
        {{ $tt('parentFilter.buttons.chooseObject') }}
      </YButton>
      <YButton
        size="little"
        type="outline"
        :data-testid="`${props.dataTestid}-Button-Clear`"
        :disabled="state.items?.length === 0"
        @click.stop="removeAllItems"
      >
        {{ $tt('parentFilter.buttons.clear') }}
      </YButton>
      <YIcon
        v-if="state.isParentFilterOpened"
        class="parent-filter__close-icon"
        name="chevron-up"
        :data-testid="`${props.dataTestid}-ArrowUp`"
      />
      <YIcon
        v-if="!state.isParentFilterOpened"
        class="parent-filter__close-icon"
        name="chevron-down"
        :data-testid="`${props.dataTestid}-ArrowDown`"
      />

      <Teleport to="body">
        <ModalBaseProduct
          :data-testid="`${props.dataTestid}Modal`"
          :is-show-detal="props.isShowDetal"
          :list="state.items"
          :open="state.openBaseProduct"
          :select-is-many="props.multiple"
          @close="state.openBaseProduct = false"
          @unmount="unmountBaseProduct"
        />
      </Teleport>
    </template>
    <template #options>
      <hr class="parent-filter__hr" />
      <ParentFilterTable
        v-if="state.items?.length"
        :items="state.items"
        :multiple="props.multiple"
        @unmount-remove="deleteItem"
      />
      <span
        v-else
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        <span class="red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </template>
  </YSelectList> -->

  <div
    class="parent-filter"
    :class="{
      'parent-filter_active': state.isParentFilterOpened
    }"
  >
    <div class="parent-filter__header" @click="handleClickHeader">
      <div class="parent-filter__buttons">
        <YButton
          size="little"
          type="primary"
          :data-testid="`${props.dataTestid}-Button-Choose`"
          @click.stop="handleBaseProduct"
        >
          {{ $tt('parentFilter.buttons.chooseObject') }}
        </YButton>

        <YButton
          size="little"
          type="outline"
          :data-testid="`${props.dataTestid}-Button-Clear`"
          :disabled="state.items?.length === 0"
          @click.stop="removeAllItems"
        >
          {{ $tt('parentFilter.buttons.clear') }}
        </YButton>
      </div>

      <div class="parent-filter__icon">
        <YIcon
          class="parent-filter__close-icon"
          height="16"
          name="chevron-down"
          width="16"
          :data-testid="`${props.dataTestid}-ArrowDown`"
        />
      </div>

      <Teleport to="body">
        <ModalBaseProduct
          :data-testid="`${props.dataTestid}Modal`"
          :is-show-detal="props.isShowDetal"
          :list="state.items"
          :open="state.openBaseProduct"
          :select-is-many="props.multiple"
          @close="state.openBaseProduct = false"
          @unmount="unmountBaseProduct"
        />
      </Teleport>
    </div>

    <div class="parent-filter__options">
      <ParentFilterTable
        v-if="state.items?.length"
        :items="state.items"
        :multiple="props.multiple"
        @unmount-remove="deleteItem"
      />
      <span
        v-else
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        <span class="color_red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineAsyncComponent, reactive, watch } from 'vue';
import type {
  IParentFilterType,
  IParentFilterEmits,
  EntriesEntityType,
  IParentItems
} from './interfaces/parent-filter';

import ParentFilterTable from './ParentFilterTable.vue';

import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { EntityTypes } from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const ModalBaseProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalBaseProductNew.vue')
);

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter',
  isShowDetal: true,
  multiple: false,
  initialIds: () => []
});

const emits = defineEmits<IParentFilterEmits>();

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  items: []
});

const fetchInitialItems = async () => {
  if (!props.initialIds || props.initialIds.length === 0) {
    if (state.items.length) state.items = [];
    return;
  }

  try {
    const fetchedItems = await Promise.all(
      props.initialIds.map(async item => {
        let fetchedEntity = null;
        if (item.type === EntityTypes.product) {
          fetchedEntity = await productStore.getAllProductByIdLight(item.id);
        } else if (item.type === EntityTypes.cbed) {
          fetchedEntity = await cbedStore.getOneCbEdById({
            id: item.id,
            isExtension: false
          });
        } else if (item.type === EntityTypes.detal) {
          fetchedEntity = await detalStore.getOneDetal({
            id: item.id,
            modelsInclude: []
          });
        }

        if (fetchedEntity) {
          return {
            ...fetchedEntity,
            type: item.type
          } as EntriesEntityType;
        }
        return null;
      })
    );

    state.items = fetchedItems.filter(
      item => item !== null
    ) as EntriesEntityType[];
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

watch(
  () => props.initialIds,
  () => fetchInitialItems(),
  { deep: true, immediate: true }
);

const handleClickHeader = (): void => {
  state.isParentFilterOpened = !state.isParentFilterOpened;

  console.log(state.isParentFilterOpened);
};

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
/* .parent-filter {
  --width: initial;
  --radius: 10px;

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
      font-size: 16px;
    }
  }
}

.parent-filter :deep(.select-list-yui-kit__list) {
  border: 1px solid var(--border-hover);
  border-top: 0;
  border-top-left-radius: 0;
  border-top-right-radius: 0;
  margin-top: -1px;
  padding: 5px;
  width: inherit;
  max-width: inherit;
  overflow-x: hidden;
}

.parent-filter :deep(.select-list-yui-kit__list .parent-filter__table) {
  width: 100%;
  max-width: 100%;
}

.parent-filter
  :deep(
    .select-list-yui-kit__list
      .parent-filter__table
      th.parent-filter-table__header-designation
  ) {
  width: 40%;
}

.parent-filter
  :deep(
    .select-list-yui-kit__list
      .parent-filter__table
      .parent-filter-table__header-name
  ) {
  width: auto;
}

.parent-filter :deep(.select-list-yui-kit__list .table__table) {
  width: 100%;
  max-width: 100%;
}

.parent-filter
  :deep(.select-list-yui-kit__list .table-name-cell__wrapper-name) {
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.parent-filter__description {
  font-size: 12px;
  cursor: pointer;

  & .red {
    color: var(--status-error);
  }
}

.parent-filter__hr {
  border: 0.5px solid var(--border-table);
  margin: 0;
  margin-top: 2px;
  margin-bottom: 7px;
  height: 1px;
  width: calc(inherit - 2px);
} */

.parent-filter {
  position: relative;
}
.parent-filter__header,
.parent-filter__buttons {
  display: flex;

  gap: 5px;
  justify-content: space-between;
  align-items: center;
}

.parent-filter__header {
  padding: 7px 10px;
  background-color: var(--surface-overlay);

  border: 1px solid var(--border-table);
  border-radius: 10px;

  cursor: pointer;
  transition: all 0.3s ease;
}

.parent-filter__header:hover {
  border: 1px solid var(--border-hover);
}

.parent-filter__icon {
  --w: 24px;
  width: var(--w);
  height: var(--w);

  display: flex;
  justify-content: center;
  align-items: center;
}

.parent-filter__close-icon {
  transition: all 0.3s ease;
}

.parent-filter__options {
  position: absolute;

  top: calc(100% + 5px);
  left: 0;

  z-index: 10;

  width: 400px;

  padding: 7px 5px;

  opacity: 0;
  visibility: hidden;

  background-color: var(--surface-overlay);
  border: 1px solid var(--border-hover);
  border-radius: 10px;

  transition: all 0.3s ease;
}

.parent-filter_active .parent-filter__options {
  opacity: 1;
  visibility: visible;
}

.parent-filter_active .parent-filter__close-icon {
  transform: rotatex(180deg);
}

.parent-filter__description {
  font-size: 12px;
}
</style>
