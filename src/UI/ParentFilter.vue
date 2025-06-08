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
        size="small"
        @click.stop="handleBaseProduct"
      >
        {{ $tt('parentFilter.buttons.chooseObject') }}
      </YButton>
      <YButton
        type="outline"
        disabled
        size="small"
        :data-testid="`${props.dataTestid}-Button-Clear`"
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
        name="chevron-down"
        class="parent-filter__close-icon"
        v-if="!state.isParentFilterOpened"
        :data-testid="`${props.dataTestid}-ArrowDown`"
      />
    </template>
    <template #options>
      <hr class="parent-filter__hr" />
      <table
        v-if="state.tableItems.length"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead :data-testid="`${props.dataTestid}-Thead`">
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
        </thead>
        <tbody :data-testid="`${props.dataTestid}-Tbody`">
          <YTableRowNew
            :data-testid="`${props.dataTestid}-Tbody-TableRowTitleProduct`"
          >
            <YTableTd
              :data-testid="`${props.dataTestid}-TableRow-TitleProduct`"
            >
              {{ $tt('parentFilter.table.rowTitle.product') }}
            </YTableTd>
          </YTableRowNew>
          <YTableRowNew
            :data-testid="`${props.dataTestid}-Tbody-TableRowProduct`"
            v-for="item of state.tableItems"
            :key="item.id"
          >
            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-DesignationProduct`"
            >
              {{ item?.designation }}
            </YTableTd>
            <YTableTd :data-testid="`${props.dataTestid}-Tbody-NameProduct`">
              {{ item?.name }}
            </YTableTd>
            <YTableTd :data-testid="`${props.dataTestid}-Tbody-RemoveProduct`">
              <YButton
                type="ghost"
                size="small"
                :data-testid="`${props.dataTestid}-Remove-Button`"
              >
                <!-- @click="deleteItem(item.id)" -->
                <YIcon name="delete-small" />
              </YButton>
            </YTableTd>
          </YTableRowNew>
        </tbody>
      </table>
      <span
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
        v-else
      >
        <span class="red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </template>
  </YSelectList>
  <ModalBaseProductAll
    v-if="state.openBaseProduct"
    @unmount="unmountBaseProduct"
    @close="state.openBaseProduct = false"
    :data-testid="`${props.dataTestid}Modal`"
  />
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type { IParentFilterType } from './interfaces/parent-filter';

import ModalBaseProductAll from '@/components/BaseProduct/ModalBaseProductAll.vue';

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter'
});

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  tableItems: []
});

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};

const unmountBaseProduct = (items): void => {
  state.tableItems = [items.obj];
};
</script>

<style scoped>
.parent-filter {
  --width: inital;
  &:deep(.select-list-yui-kit__current) {
    gap: 10px;
    justify-content: start;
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
