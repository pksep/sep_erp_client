<template>
  <div class="table-container" data-testid="TaskTable-Container">
    <table data-testid="TaskTable-Table">
      <thead class="fixed_table" data-testid="TaskTable-Header">
        <tr data-testid="TaskTable-Tr">
          <th data-testid="TaskTable-Th-Number">№</th>
          <th data-testid="TaskTable-Th-NumberPZ">Номер ПЗ</th>
          <th data-testid="TaskTable-Th-DateCreate">Дата создания</th>
          <th data-testid="TaskTable-Th-TypePZ">
            ПЗ на сборку/металлообработку
          </th>
          <th data-testid="TaskTable-Th-TimeExecution">
            Общее время выполнения ПЗ, мин./часы
          </th>
          <th data-testid="TaskTable-Th-PrecentExecution">
            Общий % выполнения ПЗ
          </th>
          <th data-testid="TaskTable-Th-DateDone">Дата выполнения</th>
          <!-- Действующее не действующее  -->
          <th v-if="props.showStatus" data-testid="TaskTable-Th-Status">
            Статус
          </th>
        </tr>
      </thead>
      <tbody data-testid="TaskTable-Body">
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
          data-testid="TaskTable-Tbody-Tr"
        >
          <td class="center" data-testid="TaskTable-Td-Number">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="TaskTable-Td-NumberPZ">
            {{ item.id }}
          </td>
          <td class="center" data-testid="TaskTable-Td-DateCreate">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center" data-testid="TaskTable-Td-TaskType">
            {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
          </td>
          <td class="center" data-testid="TaskTable-Td-ExecutionTime">
            {{ item.commonTimeExecution }}
          </td>
          <td
            class="center"
            data-testid="TaskTable-Td-CompletionPercentage"
          ></td>
          <td class="center" data-testid="TaskTable-Td-DueDate">
            {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}
          </td>
          <td
            class="center tooltip"
            v-if="props.showStatus"
            data-testid="TaskTable-Td-Status"
          >
            <select
              class="select"
              v-model="item.status"
              @change="changeStatus(item)"
              data-testid="TaskTable-Td-StatusSelect"
            >
              <option
                v-for="status in Object.values(StatusProductionTask)"
                :key="status"
                :value="status"
                data-testid="TaskTable-Td-StatusOption"
              >
                {{ status }}
              </option>
            </select>
            <span class="tooltiptext">Примечание: {{ item.description }}</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { StatusProductionTask } from '@/stores/enums/production-task/index';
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

const emits = defineEmits([
  'unmount-click',
  'change-status',
  'unmount-dbclick'
]);

const changeStatus = item => emits('change-status', item);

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
