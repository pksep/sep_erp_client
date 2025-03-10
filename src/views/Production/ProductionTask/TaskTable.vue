<template>
  <div class="table-container" data-testid="TaskTable-Container">
    <table data-testid="TaskTable-Table">
      <thead class="fixed_table" data-testid="TaskTable-Header">
        <tr data-testid="TaskTable-Table-TableRow">
          <th data-testid="TaskTable-Table-TableHead-Number">№</th>
          <th data-testid="TaskTable-Table-TableHead-DateCreate">
            Дата Создания
          </th>
          <th data-testid="TaskTable-Table-TableHead-Metalloworking">
            ПЗ на сборку/металлообработку
          </th>
          <th data-testid="TaskTable-Table-TableHead-GeneralTime">
            Общее время выполнения ПЗ, мин./часы
          </th>
          <th data-testid="TaskTable-Table-TableHead-MainPercent">
            Общий % выполнения ПЗ
          </th>
          <th data-testid="TaskTable-Table-TableHead-DateExucution">
            Дата выполнения
          </th>
          <!-- Действующее не действующее  -->
          <th v-if="props.showStatus" data-testid="TaskTable-StatusHeader">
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
            'td-row-all': item.id === state.selectItem?.id
          }"
          @dblclick="dbClick(item)"
          @click="click(item)"
          :data-testid="`TaskTable-TBody-Row${item.id}`"
        >
          <td class="center" data-testid="TaskTable-TBody-Number">
            {{ inx + 1 }}
          </td>
          <td class="center" data-testid="TaskTable-TBody-CreationDate">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center" data-testid="TaskTable-TBody-TaskType">
            {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
          </td>
          <td class="center" data-testid="TaskTable-TBody-ExecutionTime">
            {{ item.commonTimeExecution }}
          </td>
          <td
            class="center"
            data-testid="TaskTable-TBody-CompletionPercentage"
          ></td>
          <td class="center" data-testid="TaskTable-TBody-DueDate">
            {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}
          </td>
          <td
            class="center"
            v-if="props.showStatus"
            data-testid="TaskTable-TBody-Status"
          >
            <select
              class="select"
              v-model="item.status"
              @change="changeStatus(item)"
              data-testid="TaskTable-TBody-StatusSelect"
            >
              <option
                v-for="status in Object.values(StatusProductionTask)"
                :key="status"
                :value="status"
                :data-testid="`TaskTable-TBody-StatusOption${status}`"
              >
                {{ status }}
              </option>
            </select>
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

const emits = defineEmits(['unmountClick', 'changeStatus', 'unmountDbclick']);

const changeStatus = item => emits('changeStatus', item);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmountDbclick', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmountClick', item);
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
