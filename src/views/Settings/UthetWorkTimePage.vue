<template>
  <div data-testid="UthetWorkTimePage-Container">
    <h3 data-testid="UthetWorkTimePage-Title">11. Учет рабочего времени</h3>
    <div class="cont">
      <span data-testid="UthetWorkTimePage-Description"
        >Установка количества рабочих дней</span
      >
      <div class="block" data-testid="UthetWorkTimePage-YearSelection">
        <p>
          <span>Выбор года: </span>
          <input
            type="text"
            value="2021"
            style="margin-left: 10px; text-align: end"
            data-testid="UthetWorkTimePage-YearInput"
          />
        </p>
      </div>

      <table data-testid="UthetWorkTimePage-WorkTimeTable-Component">
        <thead data-testid="UthetWorkTimePage-TableHead">
          <tr data-testid="UthetWorkTimePage-TableHeadRow">
            <th data-testid="UthetWorkTimePage-TableHead-Number">№</th>
            <th data-testid="UthetWorkTimePage-TableHead-Month">Месяц</th>
            <th data-testid="UthetWorkTimePage-TableHead-WorkDays">
              Кол-во раб. дней
            </th>
            <th data-testid="UthetWorkTimePage-TableHead-WorkHours">
              Рабочие часы
            </th>
          </tr>
        </thead>
        <tbody data-testid="UthetWorkTimePage-TableBody">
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
            :data-testid="`UthetWorkTimePage-TableBodyRow${index}`"
          >
            <td :data-testid="`UthetWorkTimePage-TableBody-Number${index}`">
              {{ index + 1 }}
            </td>
            <td :data-testid="`UthetWorkTimePage-TableBody-Month${index}`">
              {{ i }}
            </td>
            <td
              :data-testid="`UthetWorkTimePage-TableBody-WorkDays${index}`"
              style="text-align: end"
            >
              21
            </td>
            <td
              :data-testid="`UthetWorkTimePage-TableBody-WorkHours${index}`"
              style="text-align: end"
            >
              {{ index + 198 }}
            </td>
          </tr>
        </tbody>
      </table>

      <div
        class="btn-control"
        v-if="state.hasAcess"
        data-testid="UthetWorkTimePage-ButtonControl"
      >
        <button
          class="btn-add btn-small"
          data-testid="UthetWorkTimePage-Button-Обновить"
        >
          Обновить
        </button>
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
