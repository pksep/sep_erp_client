<template>
  <div class="table-container">
    <table>
      <thead class="fixed_table">
        <tr>
          <th>№</th>
          <th>Дата Создания</th>
          <th>ПЗ на сборку/металлообработку</th>
          <th>Общее время выполнения ПЗ, мин./часы</th>
          <th>Общий % выполнения ПЗ</th>
          <th>Дата выполнения</th>
          <!-- Действующее не действующее  -->
          <th v-if="props.showStatus">Статус</th>
          <th>Информация о сортировке</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, inx) of props.items"
          :key="inx"
          :class="{
            'td-row': true,
            'td-row-all': item.id === state.selectItem?.id
          }"
          @dblclick="dbClick(item)"
          @click="click(item)"
        >
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center">
            {{ item.working_type === StockOrderType.metall ? 'М' : 'Сб' }}
          </td>
          <td class="center">{{ item.commonTimeExecution }}</td>
          <td class="center"></td>
          <td class="center">
            {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center" v-if="props.showStatus">
            <select
              class="select"
              v-model="item.status"
              @change="changeStatus(item)"
            >
              <option
                v-for="status in Object.values(StatusProductionTask)"
                :key="status"
                :value="status"
              >
                {{ status }}
              </option>
            </select>
          </td>
          <td class="center">
            <img
              src="@/assets/img/link.jpg"
              @click="openDetilsSorting(item)"
              class="link_img"
              atl="Показать"
            />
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

const openDetilsSorting = ({ details_filters }): void => {
  console.log(details_filters);
};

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
.table-container {
  width: 100%;
}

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
