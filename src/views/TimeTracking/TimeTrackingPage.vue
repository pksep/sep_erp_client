<template>
  <BasePage
    class="time-page"
    data-testid="TimeTracking"
    @unmount-support="startTour"
  >
    <template #title>Учёт времени</template>
    <section class="time-sheet">
      <div class="time-sheet__filters" data-tour-id="TimeTracking-Filters">
        <YCalendar
          data-testid="TimeTracking-Calendar"
          data-tour-id="TimeTracking-Period"
          is-range
          :range="range"
          @change="handleChange"
        />
        <YSwitch
          data-testid="TimeTracking-Source"
          theme="contrast"
          :default-value="sourceMode"
          :items="sourceModes"
          @change="changeSource"
        />
      </div>
      <p v-if="!canReadTasks" class="time-sheet__access-note">
        Время задач недоступно для вашей роли
      </p>
      <p v-if="!canReadWork" class="time-sheet__access-note">
        Время результатов работ недоступно для вашей роли
      </p>

      <div class="time-sheet__table-wrapper">
        <YTable
          class="time-sheet__table"
          data-testid="TimeTracking-Table"
          data-tour-id="TimeTracking-Table"
          :aria-busy="loading"
          :column-count="days.length + 2"
          :style="{ '--time-table-width': `${290 + days.length * 80}px` }"
        >
          <template #colspan>
            <col class="time-sheet__person-col" />
            <col
              v-for="day in days"
              :key="day.key"
              class="time-sheet__day-col"
            />
            <col class="time-sheet__total-col" />
          </template>
          <template #head>
            <YHeadTableRow>
              <YTableTh class="time-sheet__person" rowspan="2" scope="col"
                >Сотрудник</YTableTh
              >
              <YTableTh
                v-for="week in weeks"
                :key="week.key"
                scope="colgroup"
                :colspan="week.span"
                >{{ week.label }}</YTableTh
              >
              <YTableTh class="time-sheet__total" rowspan="2" scope="col"
                >Всего</YTableTh
              >
            </YHeadTableRow>
            <YHeadTableRow class="time-sheet__days-header">
              <YTableTh
                v-for="day in days"
                :key="day.key"
                scope="col"
                :class="dayClass(day)"
              >
                <span>{{ day.label }}</span
                ><span class="time-sheet__weekday">{{ day.weekday }}</span>
              </YTableTh>
            </YHeadTableRow>
          </template>
          <template #body>
            <template v-if="loading">
              <YTableRow
                v-for="row in 3"
                :key="row"
                data-testid="TimeTracking-Loading"
              >
                <YTableTd v-for="column in days.length + 2" :key="column"
                  ><YSkeleton
                /></YTableTd>
              </YTableRow>
            </template>
            <template v-else-if="!error && rows.length">
              <YTableRow
                v-for="row in rows"
                :key="row.key"
                class="time-sheet__row"
                data-testid="TimeTracking-Row"
              >
                <YTableTd class="time-sheet__person">
                  <span class="time-sheet__employee" :title="row.employee">{{
                    row.employee
                  }}</span>
                  <span class="time-sheet__service-number">{{
                    row.serviceNumber
                  }}</span>
                </YTableTd>
                <YTableTd
                  v-for="day in days"
                  :key="day.key"
                  class="time-sheet__day"
                  :class="dayClass(day)"
                >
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
                  <span v-else>·</span>
                </YTableTd>
                <YTableTd class="time-sheet__total">{{
                  formatTrackedTime(row.total)
                }}</YTableTd>
              </YTableRow>
              <YTableRow
                class="time-sheet__summary"
                data-testid="TimeTracking-Summary"
              >
                <YTableTd class="time-sheet__person time-sheet__summary-label"
                  >Итого:</YTableTd
                >
                <YTableTd
                  v-for="day in days"
                  :key="day.key"
                  class="time-sheet__day"
                  >{{ formatTrackedTime(dayTotals[day.key] ?? 0) }}</YTableTd
                >
                <YTableTd class="time-sheet__total">{{
                  formatTrackedTime(total)
                }}</YTableTd>
              </YTableRow>
            </template>
            <YTableRow v-else>
              <YTableTd
                class="time-sheet__state"
                role="status"
                :colspan="days.length + 2"
              >
                {{
                  error ||
                  (period
                    ? 'За этот период время ещё не записано'
                    : 'Выберите период')
                }}
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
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
import useCalendar from '@/extensions/use-calendar';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { useOnboardingStore } from '@/stores/onboarding';
import {
  PROJECTS_PERMISSIONS,
  TIME_TRACKING_VIEW_PERMISSION,
  WORK_RESULTS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';
import { loadTaskTime, loadWorkTime } from './load-time-entries';
import {
  buildTimeRows,
  formatTrackedTime,
  getTimeDays,
  getTimeMonthRange,
  getTimePeriod,
  getTimeWeeks,
  timeDateKey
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
const { range, handleChange } = useCalendar({
  defaultRange: getTimeMonthRange()
});
const sourceModes = ['Все записи', 'Задачи', 'Результаты работ'];
const sourceMode = ref('Все записи');
const entries = ref<ITimeEntry[]>([]);
const loading = ref(false);
const error = ref('');
const selection = ref<ITimeSelection | null>(null);
const canReadReport = computed(() =>
  permissions.canRequirement(TIME_TRACKING_VIEW_PERMISSION)
);
const canReadTasks = computed(() =>
  permissions.canRequirement(PROJECTS_PERMISSIONS.view)
);
const canReadWork = computed(() =>
  permissions.canRequirement(WORK_RESULTS_VIEW_PERMISSION)
);
const period = computed(() => getTimePeriod(range.value));
const days = computed(() =>
  period.value ? getTimeDays(period.value.start, period.value.end) : []
);
const weeks = computed(() => getTimeWeeks(days.value));
const visibleEntries = computed(() =>
  entries.value.filter(
    entry =>
      sourceMode.value === 'Все записи' ||
      entry.source === (sourceMode.value === 'Задачи' ? 'task' : 'work')
  )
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
  const selectedPeriod = period.value;
  loading.value = Boolean(selectedPeriod && canReadReport.value);
  error.value = '';
  entries.value = [];
  selection.value = null;
  if (!selectedPeriod || !canReadReport.value) return;

  try {
    const [work, tasks] = await Promise.all([
      canReadWork.value
        ? loadWorkTime(selectedPeriod.start, selectedPeriod.end, isCurrent)
        : Promise.resolve([]),
      canReadTasks.value
        ? loadTaskTime(selectedPeriod.start, selectedPeriod.end, isCurrent)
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

/** Фильтрует уже загруженные записи стандартным переключателем источника. */
function changeSource({ value }: ISwitchEmitItem<string>): void {
  if (sourceModes.includes(value)) sourceMode.value = value;
  selection.value = null;
}

/** Открывает исходные записи выбранного сотрудника за день. */
function openCell(row: ITimeRow, date: string): void {
  selection.value = { employeeKey: row.key, employee: row.employee, date };
}

/** Подсвечивает календарные выходные и сегодняшний день штатными цветами таблицы. */
function dayClass(day: ITimeDay): Record<string, boolean> {
  return {
    'time-sheet__weekend': day.weekend,
    'time-sheet__today': day.key === timeDateKey(new Date())
  };
}

/** Запускает подсказки для экрана учёта времени. */
function startTour(): void {
  onboarding.registerTour('time-tracking', timeTrackingTour);
  onboarding.runTour('time-tracking');
}

watch(
  [
    period,
    canReadReport,
    canReadTasks,
    canReadWork,
    () => auth._sessionRevision
  ],
  load,
  { immediate: true }
);
onBeforeUnmount(() => {
  requestId += 1;
});
</script>

<style scoped>
.time-page {
  min-width: 0;
}
.time-sheet {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.time-sheet__filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.time-sheet__access-note {
  margin: 0;
  color: var(--text-secondary);
}
/* Та же компоновка и размеры таблицы, что в ResultWork.vue / ResultWorkTable.vue. */
.time-sheet__table-wrapper {
  padding: 15px 6px 15px 15px;
  background-color: var(--table-surface);
  border-radius: 10px;
}
.time-sheet__table-wrapper:not(:has(.scroll-wrapper__track_vertical)) {
  padding: 15px;
}
.time-sheet__table {
  height: calc(100vh - 300px);
  --th-vertical-padding: 10px;
  --th-horizontal-padding: 8px;
}
.time-sheet__table :deep(.table__table) {
  min-width: var(--time-table-width);
}
.time-sheet__person-col {
  width: 190px;
}
.time-sheet__total-col {
  width: 100px;
}
.time-sheet__day-col {
  width: 80px;
}
.time-sheet__row {
  background-color: var(--table-surface);
}
.time-sheet__person,
.time-sheet__total {
  position: sticky;
  z-index: 1;
}
.time-sheet__person {
  left: 0;
}
td.time-sheet__person {
  text-align: left;
}
.time-sheet__total {
  right: 0;
  text-align: center;
}
td.time-sheet__person,
td.time-sheet__total {
  background-color: inherit;
}
.time-sheet__employee {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.time-sheet__service-number,
.time-sheet__weekday {
  display: block;
}
.time-sheet__day {
  text-align: center;
}
.time-sheet__days-header,
.time-sheet__days-header:hover {
  color: var(--text-brand);
}
/* Слева уже находится rowspan сотрудника, поэтому первый день не является краем таблицы. */
.time-sheet__days-header > th.table-th:first-child {
  border-left: 0.5px solid var(--border-table);
}
.time-sheet__weekend {
  background-color: var(--table-surface-accent);
}
.time-sheet__today {
  background-color: var(--surface-brand);
}
.time-sheet__summary {
  position: sticky;
  bottom: 0;
  z-index: 2;
  background-color: var(--table-surface-accent);
  height: 40px;
}
.time-sheet__summary-label {
  font-weight: 700;
}
.time-sheet__summary:hover {
  background-color: var(--table-surface-accent);
}
.time-sheet__cell {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-brand);
  font: inherit;
  cursor: pointer;
}
.time-sheet__cell:hover {
  background: var(--surface-brand);
}
.time-sheet__cell:focus-visible {
  outline: 2px solid var(--border-hover);
}
.time-sheet__state {
  padding: 32px;
  text-align: center;
  color: var(--text-secondary);
}
/* Штатная поправка ResultWork: крестик не должен увеличивать высоту даты за рамку. */
:deep(button.date-picker-yui-kit__header-btn button.ghost-yui-kit) {
  padding: 0;
  margin: 0;
  min-height: 24px;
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
</style>
