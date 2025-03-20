<template>
  <div class="table-container" data-testid="ResultWork-Container">
    <table data-testid="ResultWork-Table">
      <thead class="fixed_table" data-testid="ResultWork-Header">
        <tr data-testid="ResultWork-Tr">
          <th data-testid="ResultWork-Th-Number">№</th>
          <th data-testid="ResultWork-Th-Tabel">Табель</th>
          <th data-testid="ResultWork-Th-User">Сотрудник</th>
          <th data-testid="ResultWork-Th-Date">Дата</th>
          <th data-testid="ResultWork-Th-Operation">Операция</th>
          <th data-testid="ResultWork-Th-Type">Тип</th>
          <th data-testid="ResultWork-Th-Designation">Обозначение</th>
          <th data-testid="ResultWork-Th-Name">Наименование</th>
          <th data-testid="ResultWork-Th-Quantity">Кол-во</th>
        </tr>
      </thead>
      <tbody data-testid="ResultWork-Body">
        <tr
          v-for="(item, inx) of props.items"
          :key="inx"
          :class="{
            'td-row': true,
            'td-row-all': item.id === state.selectItem?.id,
            tooltip: true
          }"
          @dblclick="dbClick(item)"
          @click="click(item)"
          data-testid="ResultWork-Tbody-Tr"
        >
          <td class="center" data-testid="ResultWork-Td-Number">
            {{ inx + 1 }}
          </td>
          <td data-testid="ResultWork-Td-Tabel">
            {{ item.user?.tabel }}
          </td>
          <td class="center" data-testid="ResultWork-Td-User">
            {{ item.user?.login }}
          </td>
          <td class="center" data-testid="ResultWork-Td-Date">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center" data-testid="ResultWork-Td-Operation">
            {{ item.operation.full_name }}
          </td>
          <td class="center" data-testid="ResultWork-Td-Type">
            {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
          </td>

          <td class="center" data-testid="ResultWork-Td-Designation">
            {{ item.entity.designation }}
          </td>

          <td class="center" data-testid="ResultWork-Td-Name">
            {{ item.entity.name }}
          </td>

          <td class="center" data-testid="ResultWork-Td-Quantity">
            {{ item.quantity }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { StockOrderType } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

interface ITaskTableProps {
  items: any[];
  showStatus: boolean;
}
const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true
});

const state = reactive({
  selectItem: null
});

const emits = defineEmits(['unmount-click', 'unmount-db-click']);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-click', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmount-db-click', item);
};
</script>

<style soped>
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
