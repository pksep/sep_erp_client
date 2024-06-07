<template>
  <div class="table-container">
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Дата Создания</th>
          <th>ПЗ на сборку/металлообработку</th>
          <th>Общее время выполнения ПЗ, мин./часы</th>
          <th>Общий % выполнения ПЗ</th>
          <th>Дата выполнения</th>
          <th>Статус</th>
          <!-- Действующее не действующее  -->
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, inx) of items" :key="inx">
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
          <td class="center">{{ item.status }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { WorkingType } from '../../../stores/production_task';

defineProps({
  items: {
    type: Array,
    default: () => []
  }
});
</script>

<style>
.table-container {
  width: 800px;
}
</style>
