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
          <th v-if="props.showStatus">Статус</th>
          <!-- Действующее не действующее  -->
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, inx) of props.items"
          :key="inx"
          class="td-row"
          @click="emits('click', item)"
        >
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </td>
          <td class="center">
            {{ item.working_type === WorkingType.metall ? 'М' : 'Сб' }}
          </td>
          <td class="center"></td>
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
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { WorkingType, StatusProductionTask } from '@/stores/production-task';
import { PropType, defineEmits } from 'vue';

const props = defineProps({
  items: {
    type: Array as PropType<any[]>,
    default: () => []
  },
  showStatus: {
    type: Boolean,
    default: true
  }
});

const emits = defineEmits(['click', 'changeStatus']);

const changeStatus = item => emits('changeStatus', item);
</script>

<style>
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
