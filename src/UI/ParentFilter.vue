<template>
  <YSelectList class="parent-filter" :data-testid="`${props.dataTestid}`">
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
        name="chevron-up"
        :data-testid="`${props.dataTestid}-ArrowUp`"
      />
      <YIcon
        name="chevron-down"
        v-if="!state.isParentFilterOpened"
        :data-testid="`${props.dataTestid}-ArrowDown`"
      />
    </template>
    <template #options>
      <span :data-testid="`${props.dataTestid}-Empty`">
        * {{ $tt('parentFilter.description') }}
      </span>
      <table :data-testid="`${props.dataTestid}-Table`">
        <thead :data-testid="`${props.dataTestid}-Thead`">
          <YHeadTableRowNew :data-testid="`${props.dataTestid}-Thead-TableRow`">
            <YTableTh :data-testid="`${props.dataTestid}-Thead-Designation`">{{
              $tt('parentFilter.table.designation')
            }}</YTableTh>
            <YTableTh :data-testid="`${props.dataTestid}-Thead-Name`">{{
              $tt('parentFilter.table.name')
            }}</YTableTh>
            <YTableTh :data-testid="`${props.dataTestid}-Thead-Remove`" />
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
          >
            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-DesignationProduct`"
            >
              000000
            </YTableTd>
            <YTableTd :data-testid="`${props.dataTestid}-Tbody-NameProduct`">
              13.05.24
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
    </template>
  </YSelectList>
  <ModalBaseProductAll
    v-if="state.openBaseProduct"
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
  isParentFilterOpened: false
});

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};
</script>

<style scoped>
.parent-filter {
  --width: inital;
  &:deep(.select-list-yui-kit__current) {
    gap: 10px;
  }
}
</style>
