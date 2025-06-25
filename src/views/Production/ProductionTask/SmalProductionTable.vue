<template>
  <div data-testid="TaskTable-Container">
    <table data-testid="TaskTable-Table">
      <thead class="fixed_table" data-testid="TaskTable-Header">
        <tr data-testid="TaskTable-Tr">
          <th data-testid="TaskTable-Th-Number">№</th>
          <th data-testid="TaskTable-Th-NumberPZ">Номер ПЗ</th>
          <th data-testid="TaskTable-Th-NumberPZ">Дата</th>
          <th data-testid="TaskTable-Th-NumberPZ">Описание</th>
        </tr>
      </thead>
      <tbody data-testid="TaskTable-Body">
        <tr
          v-for="(item, inx) of props.items"
          :key="inx"
          :class="{
            'td-row': true,
            'td-row-all': item === state.selectItem,
            tooltip: true
          }"
          @dblclick="dbClick(item)"
          @click="click(item)"
          data-testid="TaskTable-Tbody-Tr"
        >
          <td class="center" data-testid="TaskTable-Td-Number">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="TaskTable-Td-NumberPZ">
            {{ item?.id }}
          </td>
          <td class="center" data-testid="TaskTable-Td-due_data">
            {{ item?.due_data ? dateToFormat(item?.due_data) : '-' }}
          </td>
          <td class="center" data-testid="TaskTable-Td-description">
            {{ item?.description }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { dateToFormat, ModelProductionTask } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

interface ISmallTaskTableProps {
  items: ModelProductionTask[];
}

const props = withDefaults(defineProps<ISmallTaskTableProps>(), {
  items: () => []
});

const state = reactive({
  selectItem: null,
  currentPage: 0
});

const emits = defineEmits(['unmount-click', 'unmount-dbclick']);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-dbclick', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmount-click', item);
};
</script>

<style soped>
.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}

thead.fixed_table {
  z-index: 2;
  background-color: #b6b6b6;
}

.fixed_table:after {
  content: '';
  display: block;
  position: absolute;
  width: 100%;
  height: 32px;
  background-color: #b6b6b6;
  border-bottom: 1px solid rgb(211, 211, 211);
  top: -1px;
  left: 0;
  z-index: -1;
}
</style>
