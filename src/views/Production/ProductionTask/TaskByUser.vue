<template>
  <div v-if="!state.loader">
    <h3>
      Производственное задание № {{ state.task.id }} дата
      {{ new Date(state.task.createdAt).toLocaleDateString('ru-RU') }}
    </h3>
    <p>Сотрудник: <span></span></p>
    <p>Операции:</p>
    <table>
      <thead>
        <th>№</th>
        <th>Наименование</th>
        <th>Кол-во</th>
        <th>Дата выполнения</th>
      </thead>
      <tbody>
        <tr v-for="(operation, inx) of operations" :key="inx">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ operation.full_name }}</td>
          <td class="center"></td>
          <td class="center"></td>
        </tr>
      </tbody>
    </table>

    <table>
      <thead class="fixed_table">
        <th>№</th>
        <th>Деталь/Сб/Изд</th>
        <th>Артикул</th>
        <th>Наименование</th>
        <th>Дата план. отгрузки</th>
        <th>Кол-во</th>
        <th>Время на изготовление мин./ч.</th>
        <th>Предыдущая операция</th>
        <th>Текущая операция</th>
        <th>Кол-во</th>
        <th>ФАКТИЧЕСКИ потраченное время в мин.</th>
        <th>Следующая операция</th>
        <th>Примечание</th>
      </thead>
      <tbody>
        <tr v-for="(item, inx) of items" :key="inx"></tr>
      </tbody>
    </table>

    <div class="btn-control out-btn-control">
      <button class="btn-small btn-add">Печать</button>
    </div>
  </div>
  <Loader v-else />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import { onMounted, reactive } from 'vue';
import { useProductionTaskStore } from '../../../stores/production_task';

const route = useRoute();
const productionTaskStore = useProductionTaskStore();

const state = reactive({
  loader: true,
  task: null
});

onMounted(async () => {
  const { taskId, userId } = route.params;
  state.task = await productionTaskStore.getTaskByUser({
    taskId,
    userId
  });

  console.log(state.task);

  state.loader = false;
});
</script>
