<template>
  <BasePage
    class="time-page"
    data-testid="TimeTracking"
    @unmount-support="startTour"
  >
    <template #title>Учёт времени</template>
    <section class="time-sheet">
      <header class="time-sheet__toolbar" data-tour-id="TimeTracking-Period">
        <h2>{{ periodLabel }}</h2>
        <div class="time-sheet__navigation">
          <YButton
            aria-label="Предыдущий период"
            data-testid="TimeTracking-Previous"
            size="small"
            type="outline"
            @click="shiftPeriod(-1)"
            >‹</YButton
          >
          <YButton
            data-testid="TimeTracking-Today"
            size="small"
            type="outline"
            @click="goToday"
            >Сегодня</YButton
          >
          <YButton
            aria-label="Следующий период"
            data-testid="TimeTracking-Next"
            size="small"
            type="outline"
            @click="shiftPeriod(1)"
            >›</YButton
          >
          <YSwitch
            data-testid="TimeTracking-Weeks"
            :default-value="periodMode"
            :items="periodModes"
            @change="changePeriod"
          />
          <YButton
            data-testid="TimeTracking-Refresh"
            size="small"
            type="outline"
            :disabled="loading"
            @click="load"
            >Обновить</YButton
          >
        </div>
      </header>

      <div class="time-sheet__filters" data-tour-id="TimeTracking-Filters">
        <YInput
          v-model="search"
          aria-label="Поиск сотрудника"
          class="time-sheet__search"
          data-testid="TimeTracking-Search"
          placeholder="Сотрудник или табельный номер"
          type="minor"
        />
        <YSwitch
          data-testid="TimeTracking-Source"
          :default-value="sourceMode"
          :items="sourceModes"
          @change="changeSource"
        />
        <span class="time-sheet__people">Сотрудников: {{ rows.length }}</span>
      </div>

      <div class="time-sheet__legend">
        <span
          ><i class="time-sheet__dot time-sheet__dot--task" />Задачи:
          {{ formatTrackedTime(taskTotal) }}</span
        >
        <span
          ><i class="time-sheet__dot time-sheet__dot--work" />Результаты работ:
          {{ formatTrackedTime(workTotal) }}</span
        >
        <span v-if="!canReadTasks">Время задач недоступно для вашей роли</span>
      </div>

      <div
        class="time-sheet__scroll"
        data-tour-id="TimeTracking-Table"
        :aria-busy="loading"
      >
        <table
          class="time-sheet__table"
          data-testid="TimeTracking-Table"
          :style="{ minWidth: `${268 + days.length * 64}px` }"
        >
          <caption class="time-sheet__caption">
            Фактическое время сотрудников за
            {{
              periodLabel
            }}
          </caption>
          <colgroup>
            <col class="time-sheet__person-col" />
            <col class="time-sheet__total-col" />
            <col
              v-for="day in days"
              :key="day.key"
              class="time-sheet__day-col"
            />
          </colgroup>
          <thead>
            <tr>
              <th class="time-sheet__person" rowspan="2" scope="col">
                Сотрудник
              </th>
              <th class="time-sheet__total" rowspan="2" scope="col">Всего</th>
              <th
                v-for="week in weekLabels"
                :key="week"
                class="time-sheet__week"
                colspan="7"
                scope="colgroup"
              >
                {{ week }}
              </th>
            </tr>
            <tr>
              <th
                v-for="day in days"
                :key="day.key"
                scope="col"
                :class="dayClass(day)"
              >
                <span>{{ day.label }}</span
                ><small>{{ day.weekday }}</small>
              </th>
            </tr>
          </thead>
          <tbody v-if="!loading && !error && rows.length">
            <tr class="time-sheet__summary" data-testid="TimeTracking-Summary">
              <th class="time-sheet__person" scope="row">Суммарное время</th>
              <td class="time-sheet__total">{{ formatTrackedTime(total) }}</td>
              <td v-for="day in days" :key="day.key" :class="dayClass(day)">
                {{ formatTrackedTime(dayTotals[day.key] ?? 0) }}
              </td>
            </tr>
            <tr
              v-for="row in rows"
              :key="row.key"
              data-testid="TimeTracking-Row"
            >
              <th class="time-sheet__person" scope="row">
                <span class="time-sheet__employee" :title="row.employee">{{
                  row.employee
                }}</span>
                <small>{{ row.serviceNumber }}</small>
              </th>
              <td class="time-sheet__total">
                {{ formatTrackedTime(row.total) }}
              </td>
              <td v-for="day in days" :key="day.key" :class="dayClass(day)">
                <button
                  v-if="entryDays.has(`${row.key}/${day.key}`)"
                  class="time-sheet__cell"
                  data-testid="TimeTracking-Cell"
                  type="button"
                  :aria-label="`${row.employee}, ${day.label}: ${formatTrackedTime(row.days[day.key] ?? 0)}. Показать записи`"
                  @click="openCell(row, day.key)"
                >
                  {{ formatTrackedTime(row.days[day.key] ?? 0) }}
                </button>
                <span v-else class="time-sheet__empty">·</span>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr>
              <td
                class="time-sheet__state"
                role="status"
                :colspan="days.length + 2"
              >
                {{
                  loading
                    ? 'Загрузка времени…'
                    : error ||
                      (search
                        ? 'Сотрудники не найдены'
                        : 'За этот период время ещё не записано')
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="time-sheet__note">
        Задачи учитываются по дате записи времени, результаты работ по дате
        выполнения. Нажмите на время, чтобы увидеть записи.
      </p>
    </section>

    <YModal
      data-testid="TimeTracking-Details"
      position="center"
      width="min(640px, calc(100vw - 32px))"
      :open="Boolean(selection)"
      @close="selection = null"
    >
      <div class="time-details">
        <h3>{{ selection?.employee }}</h3>
        <p class="time-details__summary">
          {{ selectedDateLabel }} · {{ formatTrackedTime(selectedTotal) }}
        </p>
        <ul class="time-details__list">
          <li v-for="entry in selectedEntries" :key="entry.key">
            <div class="time-details__heading">
              <span
                :class="[
                  'time-details__source',
                  `time-details__source--${entry.source}`
                ]"
                >{{
                  entry.source === 'task' ? 'Задача' : 'Результат работы'
                }}</span
              ><strong>{{ formatTrackedTime(entry.minutes) }}</strong>
            </div>
            <RouterLink
              rel="noopener noreferrer"
              target="_blank"
              :to="entry.href"
              >{{ entry.title }}</RouterLink
            >
            <p v-if="entry.context">{{ entry.context }}</p>
            <p v-if="entry.comment">{{ entry.comment }}</p>
          </li>
        </ul>
        <YButton size="small" type="outline" @click="selection = null"
          >Закрыть</YButton
        >
      </div>
    </YModal>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { useOnboardingStore } from '@/stores/onboarding';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { loadTaskTime, loadWorkTime } from './load-time-entries';
import {
  buildTimeRows,
  formatTrackedTime,
  getTimeDays,
  shiftTimeDate,
  timeDateKey,
  timeWeekStart
} from './time-tracking';
import { timeTrackingTour } from './time-tracking.tour';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import type {
  ITimeDay,
  ITimeEntry,
  ITimeRow,
  ITimeSelection
} from './interface/time-tracking';

const auth = useAuthStore();
const permissions = usePermissionsStore();
const onboarding = useOnboardingStore();
const periodModes = ['Неделя', '2 недели', '4 недели'];
const sourceModes = ['Все записи', 'Задачи', 'Результаты работ'];
const periodMode = ref('2 недели');
const sourceMode = ref('Все записи');
const weeks = computed(
  () => [1, 2, 4][periodModes.indexOf(periodMode.value)] ?? 2
);
const start = ref(timeWeekStart(new Date()));
const search = ref('');
const entries = ref<ITimeEntry[]>([]);
const loading = ref(false);
const error = ref('');
const selection = ref<ITimeSelection | null>(null);
const canReadTasks = computed(() =>
  permissions.canRequirement(PROJECTS_PERMISSIONS.view)
);
const days = computed(() => getTimeDays(start.value, weeks.value));
const end = computed(() => shiftTimeDate(start.value, weeks.value * 7));
const periodLabel = computed(
  () =>
    `${start.value.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} – ${shiftTimeDate(end.value, -1).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`
);
const weekLabels = computed(() =>
  Array.from(
    { length: weeks.value },
    (_, index) =>
      `${days.value[index * 7].label} – ${days.value[index * 7 + 6].label}`
  )
);
const visibleEntries = computed(() =>
  entries.value.filter(entry => {
    const needle = search.value.trim().toLocaleLowerCase('ru-RU');

    return (
      (!needle ||
        `${entry.employee} ${entry.serviceNumber}`
          .toLocaleLowerCase('ru-RU')
          .includes(needle)) &&
      (sourceMode.value === 'Все записи' ||
        entry.source === (sourceMode.value === 'Задачи' ? 'task' : 'work'))
    );
  })
);
const rows = computed(() => buildTimeRows(visibleEntries.value));
const entryDays = computed(
  () =>
    new Set(
      visibleEntries.value.map(entry => `${entry.employeeKey}/${entry.date}`)
    )
);
const total = computed(() =>
  rows.value.reduce((sum, row) => sum + row.total, 0)
);
const taskTotal = computed(() =>
  visibleEntries.value
    .filter(entry => entry.source === 'task')
    .reduce((sum, entry) => sum + entry.minutes, 0)
);
const workTotal = computed(() =>
  visibleEntries.value
    .filter(entry => entry.source === 'work')
    .reduce((sum, entry) => sum + entry.minutes, 0)
);
const dayTotals = computed(() =>
  Object.fromEntries(
    days.value.map(day => [
      day.key,
      rows.value.reduce((sum, row) => sum + (row.days[day.key] ?? 0), 0)
    ])
  )
);
const selectedEntries = computed(() =>
  visibleEntries.value.filter(
    entry =>
      entry.employeeKey === selection.value?.employeeKey &&
      entry.date === selection.value.date
  )
);
const selectedTotal = computed(() =>
  selectedEntries.value.reduce((sum, entry) => sum + entry.minutes, 0)
);
const selectedDateLabel = computed(() =>
  selection.value
    ? new Date(`${selection.value.date}T12:00:00`).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    : ''
);
let requestId = 0;

/** Отбрасывает ответ старого периода или аккаунта и не показывает неполную сумму. */
async function load(): Promise<void> {
  const current = ++requestId;
  const isCurrent = (): boolean => current === requestId;
  loading.value = true;
  error.value = '';
  entries.value = [];
  selection.value = null;

  try {
    const [work, tasks] = await Promise.all([
      loadWorkTime(start.value, end.value, isCurrent),
      canReadTasks.value
        ? loadTaskTime(start.value, end.value, isCurrent)
        : Promise.resolve([])
    ]);
    if (isCurrent()) entries.value = [...work, ...tasks];
  } catch {
    if (isCurrent()) {
      error.value = 'Не удалось загрузить учёт времени';
      // Останавливаем оставшуюся пагинацию второго источника при ошибке первого.
      requestId += 1;
      loading.value = false;
    }
  } finally {
    if (isCurrent()) loading.value = false;
  }
}

/** Переключает целый показанный период, сохраняя понедельник первым днём. */
function shiftPeriod(direction: number): void {
  start.value = shiftTimeDate(start.value, direction * weeks.value * 7);
}

/** Возвращает текущую неделю. */
function goToday(): void {
  start.value = timeWeekStart(new Date());
}

/** Меняет плотность таблицы штатным переключателем. */
function changePeriod({ value }: ISwitchEmitItem<string>): void {
  if (periodModes.includes(value)) periodMode.value = value;
}

/** Фильтрует уже загруженные записи без повторного чтения систем. */
function changeSource({ value }: ISwitchEmitItem<string>): void {
  if (sourceModes.includes(value)) sourceMode.value = value;
  selection.value = null;
}

/** Открывает расшифровку одной ячейки без изменения записанного времени. */
function openCell(row: ITimeRow, date: string): void {
  selection.value = { employeeKey: row.key, employee: row.employee, date };
}

/** Подсвечивает выходные, сегодняшний день и начало недели. */
function dayClass(day: ITimeDay): Record<string, boolean> {
  return {
    'time-sheet__weekend': day.weekend,
    'time-sheet__today': day.key === timeDateKey(new Date()),
    'time-sheet__monday': day.weekday === 'пн'
  };
}

/** Запускает подсказки для нового экрана. */
function startTour(): void {
  onboarding.registerTour('time-tracking', timeTrackingTour);
  onboarding.runTour('time-tracking');
}

watch([start, weeks, canReadTasks, () => auth._sessionRevision], load, {
  immediate: true
});
onBeforeUnmount(() => {
  requestId += 1;
});
</script>

<style scoped>
.time-page {
  min-width: 0;
}
.time-sheet {
  background: var(--surface-overlay);
  border-radius: 10px;
  padding: 16px;
  min-width: 0;
}
.time-sheet__toolbar,
.time-sheet__navigation,
.time-sheet__filters,
.time-sheet__legend {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.time-sheet__toolbar {
  justify-content: space-between;
  margin-bottom: 16px;
}
.time-sheet__toolbar h2 {
  font-size: 20px;
  line-height: 1.4;
  margin: 0;
  color: var(--text-primary);
}
.time-sheet__navigation {
  gap: 6px;
}
.time-sheet__filters {
  margin-bottom: 12px;
}
.time-sheet__search {
  width: 280px;
  max-width: 100%;
}
.time-sheet__people {
  color: var(--text-secondary);
  font-size: 12px;
  margin-left: auto;
}
.time-sheet__legend {
  color: var(--text-secondary);
  font-size: 12px;
  gap: 18px;
  margin-bottom: 12px;
  min-height: 20px;
}
.time-sheet__legend > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.time-sheet__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.time-sheet__dot--task {
  background: var(--text-brand);
}
.time-sheet__dot--work {
  background: var(--status-success);
}
.time-sheet__scroll {
  width: 100%;
  overflow: auto;
  max-height: calc(100vh - 300px);
  border: 1px solid var(--border-table);
  border-radius: 8px;
}
.time-sheet__table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  font-size: 12px;
  color: var(--text-primary);
  font-variant-numeric: tabular-nums;
}
.time-sheet__caption {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.time-sheet__person-col {
  width: 190px;
}
.time-sheet__total-col {
  width: 78px;
}
.time-sheet__day-col {
  width: auto;
}
.time-sheet__table th,
.time-sheet__table td {
  border-bottom: 1px solid var(--border-table);
  border-right: 1px solid var(--border-table);
  height: 36px;
  padding: 5px 7px;
  text-align: center;
  white-space: nowrap;
  background: var(--surface-overlay);
  box-sizing: border-box;
}
.time-sheet__table tbody td {
  white-space: normal;
}
.time-sheet__table thead th {
  position: sticky;
  top: 0;
  z-index: 3;
  font-weight: 500;
  height: 28px;
  background: var(--surface-input-secondary);
}
.time-sheet__table thead tr:nth-child(2) th {
  top: 28px;
  height: 40px;
}
.time-sheet__table .time-sheet__person {
  position: sticky;
  left: 0;
  z-index: 2;
  text-align: left;
  min-width: 190px;
  max-width: 190px;
  padding-left: 12px;
  font-weight: 400;
}
.time-sheet__table .time-sheet__total {
  position: sticky;
  left: 190px;
  z-index: 2;
  min-width: 78px;
  font-weight: 600;
}
.time-sheet__table thead .time-sheet__person,
.time-sheet__table thead .time-sheet__total {
  z-index: 4;
}
.time-sheet__employee {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
}
.time-sheet__table small {
  display: block;
  color: var(--text-secondary);
  font-size: 10px;
  line-height: 14px;
}
.time-sheet__table .time-sheet__summary th,
.time-sheet__table .time-sheet__summary td {
  font-weight: 600;
  background: var(--surface-input-secondary);
}
.time-sheet__table .time-sheet__weekend {
  background: var(--surface-input-secondary);
}
.time-sheet__table .time-sheet__today {
  background: var(--surface-brand);
}
.time-sheet__table .time-sheet__monday {
  border-left: 1px solid var(--border-hover);
}
.time-sheet__cell {
  display: block;
  width: 100%;
  min-height: 26px;
  padding: 2px 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-brand);
  font: inherit;
  cursor: pointer;
  white-space: normal;
}
.time-sheet__cell:hover {
  background: var(--surface-brand);
}
.time-sheet__cell:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 1px;
}
.time-sheet__empty {
  color: var(--text-secondary);
}
.time-sheet__table .time-sheet__state {
  height: 140px;
  color: var(--text-secondary);
}
.time-sheet__note {
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.5;
  margin: 12px 0 0;
}
.time-details {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.time-details h3,
.time-details p {
  margin: 0;
}
.time-details__summary {
  color: var(--text-secondary);
}
.time-details__list {
  list-style: none;
  padding: 0;
  margin: 0;
  max-height: 55vh;
  overflow: auto;
}
.time-details__list li {
  padding: 14px 0;
  border-bottom: 1px solid var(--border-table);
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-wrap: anywhere;
}
.time-details__list a {
  color: var(--text-brand);
}
.time-details__list p {
  color: var(--text-secondary);
  font-size: 12px;
  white-space: pre-wrap;
}
.time-details__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.time-details__source {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
  background: var(--surface-brand);
  color: var(--text-brand);
}
.time-details__source--work {
  background: color-mix(
    in srgb,
    var(--status-success) 12%,
    var(--surface-overlay)
  );
  color: var(--status-success);
}
@media (max-width: 700px) {
  .time-sheet {
    padding: 10px;
  }
  .time-sheet__people {
    margin-left: 0;
  }
  .time-sheet__scroll {
    max-height: 65vh;
  }
}
</style>
