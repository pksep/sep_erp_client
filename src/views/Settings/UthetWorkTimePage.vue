<template>
  <BasePage class="uthet-work-time">
    <template #title>{{ $tt('views.settings.uthetWorkTime') }}</template>

    <template #default>
      <div class="uthet-work-time__content">
        <div class="uthet-work-time__column">
          <YCalendar is-range :range class="uthet-work-time__calendar" />

          <UthetWorkTimeTable class="uthet-work-time__table" />
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
  <!-- <div data-testid="UthetWorkTimePage-Container">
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
          data-testid="UthetWorkTimePage-ButtonUpdate"
        >
          Обновить
        </button>
      </div>
    </div>
  </div> -->
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import { IRangeForDatePicker } from 'sep-yui';
import UthetWorkTimeTable from '@/components/UthetWorkTime/UthetWorkTimeTable.vue';

const defaultRange: IRangeForDatePicker = {
  start: new Date(2021, 0, 1),
  end: new Date()
};

const { range } = useCalendar({
  defaultRange: defaultRange
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});
</script>

<style scoped>
.uthet-work-time {
  --base-page-font-size: 16px;
}
.uthet-work-time__content {
  display: flex;
}

.uthet-work-time__column {
  max-width: 770px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.uthet-work-time__calendar {
}

.uthet-work-time__table {
}

.uthet-work-time__calendar :deep(.button-yui-kit) {
  padding: 0;
  min-height: auto;
}
</style>
