<template>
  <div>
    <h3>11. Учет рабочего времени</h3>
    <div class="cont">
      <span>Установка количества рабочих дней</span>
      <div class="block">
        <p>
          <span>Выбор года: </span>
          <input
            type="text"
            value="2021"
            style="margin-left: 10px; text-align: end"
          />
        </p>
      </div>

      <table>
        <thead>
          <tr>
            <th>№</th>
            <th>Месяц</th>
            <th>Кол-во раб. дней</th>
            <th>Рабочие часы</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(i, index) in [
              `Январь`,
              `Февраль`,
              `Март`,
              `Апрель`,
              `Май`,
              `Июнь`,
              `Июль`,
              `Август`,
              `Сентябрь`,
              `Октябрь`,
              `Ноябрь`,
              `Декабрь`
            ]"
            :key="i"
          >
            <td>{{ index + 1 }}</td>
            <td>{{ i }}</td>
            <td style="text-align: end">21</td>
            <td style="text-align: end">{{ index + 198 }}</td>
          </tr>
        </tbody>
      </table>

      <div class="btn-control" v-if="state.hasAcess">
        <button class="btn-add btn-small">Обновить</button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const state = reactive({
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  )
});
</script>

<style scoped>
.cont > span {
  font-size: 21px;
}
.block {
  margin-top: 20px;
}
</style>
