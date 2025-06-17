<template>
  <YSelectList
    class="parent-filter"
    :data-testid="`${props.dataTestid}`"
    :is-opened="state.isParentFilterOpened"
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
      <YTableSimple
        class="parent-filter__table"
        v-if="!isEntityMapEmpty(state.tableItems)"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRowNew
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
            class="parent-filter-table__header-row"
          >
            <YTableTh
              :data-testid="`${props.dataTestid}-Thead-Designation`"
              class="parent-filter-table__header-designation"
              >{{ $tt('parentFilter.table.designation') }}</YTableTh
            >
            <YTableTh
              :data-testid="`${props.dataTestid}-Thead-Name`"
              class="parent-filter-table__header-name"
              >{{ $tt('parentFilter.table.name') }}</YTableTh
            >
            <YTableTh
              :data-testid="`${props.dataTestid}-Thead-Remove`"
              class="parent-filter-table__header-remove"
            />
          </YHeadTableRowNew>
        </template>

        <template #body>
          <template v-for="[title, model] in state.tableItems" :key="title">
            <YTableRowNew
              v-if="model.entities.length > 0"
              :data-testid="`${props.dataTestid}-Tbody-TableRowTitleProduct`"
            >
              <YTableTd
                class="parent-filter-table__sub-header-title"
                :data-testid="`${props.dataTestid}-TableRow-TitleProduct`"
                colspan="3"
              >
                {{ $tt(title) }}
              </YTableTd>
            </YTableRowNew>
            <YTableRowNew
              v-for="item in model.entities"
              :key="item.id"
              :data-testid="`${props.dataTestid}-Tbody-TableRowProduct`"
            >
              <YTableTd
                :data-testid="`${props.dataTestid}-Tbody-DesignationProduct`"
              >
                {{ item?.designation }}
              </YTableTd>
              <YTableTd :data-testid="`${props.dataTestid}-Tbody-NameProduct`">
                {{ item?.name }}
              </YTableTd>
              <YTableTd
                :data-testid="`${props.dataTestid}-Tbody-RemoveProduct`"
              >
                <YButton
                  type="ghost"
                  class="remove-button"
                  size="little"
                  :data-testid="`${props.dataTestid}-Remove-Button`"
                  @click="deleteItem(item.id)"
                >
                  <YIcon width="20" height="20" name="delete-small" />
                </YButton>
              </YTableTd>
            </YTableRowNew>
          </template>
        </template>
      </YTableSimple>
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

table.simple-table-yui-kit.parent-filter__table {
  --th-vertical-padding: 7.5px;
  --th-horizontal-padding: 7px;
  --td-vertical-padding: 5px;
  --td-horizontal-padding: 5px;
  --border-radius: 10px;
  font-size: 12px;

  & th.table-th {
    line-height: 100%;
  }

  & th.parent-filter-table__header-designation {
    width: 110px;
    line-height: 100%;
  }
  & th.parent-filter-table__header-remove {
    width: 30px;
    line-height: 100%;
  }
  & td.parent-filter-table__sub-header-title {
    --td-vertical-padding: 2.5px;
    --td-font-size: 12px;
    color: var(--text-blue);
    font-weight: bold;
    text-align: center;
  }
  & :deep(tbody.simple-table-yui-kit__body:has(tr.table-row:last-child)) {
    & .table-row > * {
      border-bottom: 0;
    }
  }
}

button.button-yui-kit.remove-button {
  padding: 1px;
  margin-left: -2px;
  & .icon-yui-kit {
    color: var(--color, var(--red5));
  }
}
</style>
