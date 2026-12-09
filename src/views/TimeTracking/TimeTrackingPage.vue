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
        <div class="time-sheet__employee-actions">
          <YButton
            data-testid="TimeTracking-Today"
            data-tour-id="TimeTracking-Today"
            size="small"
            type="primary"
            @click="goToday"
          >
            Сегодня
          </YButton>
          <YBaseFilter
            v-model="selectedEmployeeKeys"
            data-testid="TimeTracking-EmployeeFilter"
            data-tour-id="TimeTracking-Employees"
            default-option="Все"
            title="Сотрудники:"
            is-posible-to-clear
            is-search
            is-show-mini-options
            :options="employeeOptions"
          />
          <YButton
            v-if="canReadReport"
            v-permission-disabled="TIME_TRACKING_CREATE_PERMISSION"
            aria-label="Добавить время"
            data-testid="TimeTracking-AddTime"
            data-tour-id="TimeTracking-AddTime"
            size="small"
            type="primary"
            @click="isTimeFormOpen = true"
          >
            <YIcon name="plus" :height="14" :width="14" />
          </YButton>
        </div>
        <div class="time-sheet__switches">
          <YSwitch
            data-testid="TimeTracking-Source"
            theme="default"
            :default-value="sourceMode"
            :items="sourceModes"
            @change="changeSource"
          />
          <YSwitch
            data-testid="TimeTracking-View"
            data-tour-id="TimeTracking-View"
            theme="default"
            :default-value="viewMode"
            :items="viewModes"
            @change="changeView"
          />
        </div>
      </div>
      <p v-if="!canReadTasks" class="time-sheet__access-note">
        Время задач недоступно для вашей роли
      </p>
      <p v-if="!canReadWork" class="time-sheet__access-note">
        Время результатов работ недоступно для вашей роли
      </p>

      <KeepAlive>
        <TimeTrackingAnalytics
          v-if="viewMode === 'Аналитика'"
          :days="days"
          :employees="rows"
          :entries="visibleEntries"
          :error="
            error || (!canReadReport ? 'Нет доступа к учёту времени' : '')
          "
          :loading="loading"
          @select="openChartSelection"
        />
      </KeepAlive>
      <div
        v-show="viewMode === 'Таблица'"
        ref="tableWrapper"
        class="time-sheet__table-wrapper"
      >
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
              <YTableTh
                class="time-sheet__person"
                data-excel-column="employee"
                rowspan="2"
                scope="col"
                >Сотрудник</YTableTh
              >
              <YTableTh
                v-for="week in weeks"
                :key="week.key"
                scope="colgroup"
                :colspan="week.span"
                >{{ week.label }}</YTableTh
              >
              <YTableTh
                class="time-sheet__total"
                data-excel-column="total"
                rowspan="2"
                scope="col"
                >Всего</YTableTh
              >
            </YHeadTableRow>
            <YHeadTableRow class="time-sheet__days-header">
              <YTableTh
                v-for="day in days"
                :key="day.key"
                scope="col"
                :aria-current="day.key === todayKey ? 'date' : undefined"
                :class="dayClass(day)"
                :data-excel-column="`day:${day.key}`"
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
                aria-hidden="true"
                class="time-sheet__row"
                data-testid="TimeTracking-Loading"
              >
                <YTableTd
                  v-for="column in days.length + 2"
                  :key="column"
                  :class="{
                    'time-sheet__person': column === 1,
                    'time-sheet__total': column === days.length + 2
                  }"
                >
                  <YSkeleton class="time-sheet__skeleton" />
                </YTableTd>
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
                    class="link time-sheet__cell"
                    data-testid="TimeTracking-Cell"
                    type="button"
                    :aria-label="`${row.employee}, ${day.label}: ${formatTrackedTime(row.days[day.key] ?? 0)}. Показать записи за период`"
                    @click="openCell(row)"
                  >
                    {{ formatTrackedTime(row.days[day.key] ?? 0) }}
                  </button>
                  <span v-else>0</span>
                </YTableTd>
                <YTableTd class="time-sheet__total">
                  <button
                    class="link time-sheet__cell"
                    type="button"
                    :aria-label="`${row.employee}: ${formatTrackedTime(row.total)} за период. Показать записи`"
                    @click="openCell(row)"
                  >
                    {{ formatTrackedTime(row.total) }}
                  </button>
                </YTableTd>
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
      <div v-show="viewMode === 'Таблица'" class="time-sheet__actions">
        <TableExcelExportControl
          data-testid="TimeTracking-ExcelExport"
          data-tour-id="TimeTracking-ExcelExport"
          selection-key="views/TimeTracking:excel"
          side-panel-target=".time-sheet__table-wrapper"
          side-panel
          :column-definitions="excelColumns"
          :create-request="createExcelRequest"
          :disabled="Boolean(excelDisabledReason)"
          :disabled-reason="excelDisabledReason"
        />
      </div>
    </section>

    <ModalRight
      data-testid="TimeTracking-Details"
      position="right"
      display-close-btn
      :loader="loading && Boolean(selection)"
      :open="Boolean(selection)"
      @unmount-close="selection = null"
    >
      <template #title>{{
        selection?.employeeKey ? 'Учёт времени сотрудника' : 'Учёт времени'
      }}</template>
      <p class="time-details__metadata">
        {{ selection?.employeeKey ? 'Сотрудник' : 'Сотрудники' }}:
        {{ selection?.employee || 'Все выбранные' }}
      </p>
      <p class="time-details__metadata">Период: {{ selectedPeriodLabel }}</p>
      <p v-if="selection?.source" class="time-details__metadata">
        Источник: {{ sourceLabel(selection.source) }}
      </p>
      <YTable
        class="time-details__table"
        data-testid="TimeTracking-DetailsTable"
        :column-count="selection?.employeeKey ? 5 : 6"
      >
        <template #colspan>
          <col class="time-details__date-col" />
          <col
            v-if="!selection?.employeeKey"
            class="time-details__employee-col"
          />
          <col class="time-details__type-col" />
          <col class="time-details__record-col" />
          <col />
          <col class="time-details__time-col" />
        </template>
        <template #head>
          <YHeadTableRow>
            <YTableTh scope="col">Дата</YTableTh>
            <YTableTh v-if="!selection?.employeeKey" scope="col"
              >Сотрудник</YTableTh
            >
            <YTableTh scope="col">Тип</YTableTh>
            <YTableTh scope="col">Запись</YTableTh>
            <YTableTh scope="col">Комментарий</YTableTh>
            <YTableTh scope="col">Время</YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow v-for="entry in selectedEntries" :key="entry.key">
            <YTableTd>{{ formatEntryDate(entry.date) }}</YTableTd>
            <YTableTd v-if="!selection?.employeeKey">{{
              entry.employee
            }}</YTableTd>
            <YTableTd>{{
              entry.source === 'task'
                ? 'Задача'
                : entry.source === 'work'
                  ? 'Отметка'
                  : 'Запись времени'
            }}</YTableTd>
            <YTableTd class="time-details__record">
              <span v-if="entry.source === 'manual'">Запись времени</span>
              <button
                v-else
                class="link time-sheet__cell"
                type="button"
                :title="
                  [entry.title, entry.context].filter(Boolean).join(' / ')
                "
                @click="openRecord(entry)"
              >
                {{ entry.title }}
              </button>
              <span v-if="entry.context">{{ entry.context }}</span>
            </YTableTd>
            <YTableTd class="time-details__comment">{{
              entry.comment
            }}</YTableTd>
            <YTableTd>{{ formatTrackedTime(entry.minutes) }}</YTableTd>
          </YTableRow>
          <YTableRow
            class="time-sheet__summary"
            data-testid="TimeTracking-DetailsTotal"
          >
            <YTableTd
              class="time-sheet__summary-label"
              :colspan="selection?.employeeKey ? 4 : 5"
              >Итого:</YTableTd
            >
            <YTableTd>{{ formatTrackedTime(selectedTotal) }}</YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </ModalRight>
    <ProjectPage
      v-if="taskRecord"
      :key="`${auth._sessionRevision}:${taskRecord.projectId}`"
      modal-only
      :modal-project-id="taskRecord.projectId"
    />
    <ModalMark
      data-testid="TimeTracking-Mark"
      :is-hide-complet="true"
      :mark-id="markId"
      :open="Boolean(markId)"
      :update="true"
      @close="sourceRecord = null"
      @unmount="load(true)"
    />
    <ModalTaskTime
      data-testid="TimeTracking-TimeModal"
      standalone
      :is-saving="isSavingTime"
      :open="isTimeFormOpen"
      @unmount-close="isTimeFormOpen = false"
      @unmount-save="createStandaloneTimeEntry"
    />
  </BasePage>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  ref,
  watch
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  ExcelExportReportType,
  TimeTrackingExportFiltersSchema,
  timeTrackingExportColumns
} from '@pksep/zod-shared';
import type {
  CreateTimeTrackingExcelExport,
  ExcelExportColumnDefinition,
  TimeTrackingExportFilters
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalTaskTime from '@/views/TaskBoard/ModalTaskTime.vue';
import TimeTrackingAnalytics from './TimeTrackingAnalytics.vue';
import useBoardApi, { extractBoardApiError } from '@/api/board';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import type { ICreateTaskTimeEntryPayload } from '@/views/TaskBoard/interface/task-time';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { usePermissionsStore } from '@/stores/permissions';
import { useOnboardingStore } from '@/stores/onboarding';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS,
  TIME_TRACKING_VIEW_PERMISSION,
  TIME_TRACKING_CREATE_PERMISSION,
  WORK_RESULTS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';
import { loadTaskTime, loadWorkTime } from './load-time-entries';
import {
  buildTimeRows,
  filterTimeSelection,
  formatTrackedTime,
  getTimeDays,
  getTimeMonthRange,
  getTimePeriod,
  getTimeWeeks,
  timeDateKey
} from './time-tracking';
import { timeTrackingTour } from './time-tracking.tour';
import { scrollTimeDayIntoView } from './time-table-navigation';
import {
  sourceModes,
  viewModes,
  useTimeTrackingPreferences
} from './use-time-tracking-preferences';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import type {
  ITimeDay,
  ITimeEntry,
  ITimeRecord,
  ITimeRow,
  ITimeSelection
} from './interface/time-tracking';
import type { TimeSource } from './interface/time-tracking';

const ProjectPage = defineAsyncComponent(
  () => import('@/views/TaskBoard/ProjectPage.vue')
);

const auth = useAuthStore();
const boardApi = useBoardApi();
const { showError } = useBoardNotifications();
const isTimeFormOpen = ref(false);
const isSavingTime = ref(false);
const users = useUsersStore();
const route = useRoute();
const router = useRouter();
const permissions = usePermissionsStore();
const onboarding = useOnboardingStore();
const {
  range,
  handleChange,
  sourceMode,
  viewMode,
  selectedEmployeeKeys,
  getFilterQuery
} = useTimeTrackingPreferences();
const tableWrapper = ref<HTMLElement | null>(null);
const todayKey = ref(timeDateKey(new Date()));
const entries = ref<ITimeEntry[]>([]);
const directory = ref<Pick<ITimeRow, 'key' | 'employee' | 'serviceNumber'>[]>(
  []
);
const loading = ref(false);
const error = ref('');
const selection = ref<ITimeSelection | null>(null);
const sourceRecord = ref<ITimeRecord | null>(null);
const canReadReport = computed(() =>
  permissions.canRequirement(TIME_TRACKING_VIEW_PERMISSION)
);
const canReadTasks = computed(() =>
  permissions.canRequirement(PROJECTS_PERMISSIONS.view)
);
const canReadWork = computed(() =>
  permissions.canRequirement(WORK_RESULTS_VIEW_PERMISSION)
);
const canReadDirectory = computed(
  () =>
    canReadReport.value && permissions.canRequirement(EMPLOYEES_VIEW_PERMISSION)
);
const taskRecord = computed(() =>
  canReadReport.value &&
  canReadTasks.value &&
  sourceRecord.value?.kind === 'task' &&
  route.query.task
    ? sourceRecord.value
    : null
);
const markId = computed(() =>
  canReadReport.value &&
  canReadWork.value &&
  sourceRecord.value?.kind === 'work'
    ? sourceRecord.value.markId
    : undefined
);
const period = computed(() => getTimePeriod(range.value));
const days = computed(() =>
  period.value ? getTimeDays(period.value.start, period.value.end) : []
);
const weeks = computed(() => getTimeWeeks(days.value));

const excelFilters = computed((): TimeTrackingExportFilters | null => {
  const sources: Array<'task' | 'work' | 'manual'> = [];

  if (sourceMode.value === 'Все записи') sources.push('manual');

  if (canReadTasks.value && sourceMode.value !== 'Результаты работ')
    sources.push('task');
  if (canReadWork.value && sourceMode.value !== 'Задачи') sources.push('work');

  const parsed = TimeTrackingExportFiltersSchema.safeParse({
    start: period.value?.start.toISOString(),
    end: period.value?.end.toISOString(),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    sources
  });

  return parsed.success ? parsed.data : null;
});

const excelColumns = computed(
  (): Record<string, ExcelExportColumnDefinition> =>
    excelFilters.value ? timeTrackingExportColumns(excelFilters.value) : {}
);

const excelDisabledReason = computed((): string => {
  if (!canReadReport.value) return 'Нет доступа к учёту времени';
  if (loading.value) return 'Дождитесь загрузки таблицы';
  if (error.value) return 'Дождитесь полной загрузки данных';
  if (
    employeeSelection.value.size &&
    employees.value.some(employee => !employeeSelection.value.has(employee.key))
  )
    return 'Для выгрузки выберите всех сотрудников';
  if (!excelFilters.value)
    return 'Выберите доступный источник и период не более года';

  return '';
});

/** Передаёт выбранные колонки и текущие фильтры в общую очередь экспорта. */
const createExcelRequest = (
  columns: string[]
): CreateTimeTrackingExcelExport => {
  if (!excelFilters.value)
    throw new Error('Выберите период и источник времени');

  return {
    reportType: ExcelExportReportType.timeTracking,
    columns,
    filters: excelFilters.value
  };
};

const employees = computed(() => {
  const byKey = new Map(
    directory.value.map(employee => [employee.key, employee])
  );
  for (const entry of entries.value) {
    if (!byKey.has(entry.employeeKey)) {
      byKey.set(entry.employeeKey, {
        key: entry.employeeKey,
        employee: entry.employee,
        serviceNumber: entry.serviceNumber
      });
    }
  }

  return [...byKey.values()].sort(
    (left, right) =>
      left.employee.localeCompare(right.employee, 'ru') ||
      left.key.localeCompare(right.key)
  );
});
const employeeOptions = computed(() => [
  ...employees.value.map(employee => ({
    key: employee.key,
    value: employee.employee,
    hint: employee.serviceNumber
      ? `${employee.employee} (${employee.serviceNumber})`
      : employee.employee
  })),
  ...selectedEmployeeKeys.value
    .filter(key => !employees.value.some(employee => employee.key === key))
    .map(key => ({
      key,
      value: 'Сотрудник недоступен',
      hint: 'Нет доступных данных о выбранном сотруднике'
    }))
]);
const employeeSelection = computed(() => new Set(selectedEmployeeKeys.value));

const visibleEntries = computed(() =>
  entries.value.filter(
    entry =>
      (!employeeSelection.value.size ||
        employeeSelection.value.has(entry.employeeKey)) &&
      (sourceMode.value === 'Все записи' ||
        entry.source === (sourceMode.value === 'Задачи' ? 'task' : 'work'))
  )
);
const rows = computed<ITimeRow[]>(() => {
  const totals = new Map(
    buildTimeRows(visibleEntries.value).map(row => [row.key, row])
  );

  return employees.value
    .filter(
      employee =>
        !employeeSelection.value.size ||
        employeeSelection.value.has(employee.key)
    )
    .map(employee => ({
      total: 0,
      days: {},
      ...totals.get(employee.key),
      ...employee
    }));
});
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
  filterTimeSelection(visibleEntries.value, selection.value).sort(
    // После объединения источников упорядочиваем весь день по созданию, учитывая часовой пояс.
    (left, right) =>
      left.date.localeCompare(right.date) ||
      Date.parse(left.createdAt) - Date.parse(right.createdAt)
  )
);
const selectedTotal = computed(() =>
  selectedEntries.value.reduce((sum, entry) => sum + entry.minutes, 0)
);
const selectedPeriodLabel = computed(() =>
  selection.value?.date
    ? formatEntryDate(selection.value.date)
    : days.value.length
      ? `${formatEntryDate(days.value[0].key)} – ${formatEntryDate(days.value[days.value.length - 1].key)}`
      : ''
);
let requestId = 0;

/** Отбрасывает ответ старого периода или аккаунта и не показывает неполную сумму. */
async function load(keepSelection = false): Promise<void> {
  const current = ++requestId;
  const isCurrent = (): boolean => current === requestId;
  const selectedPeriod = period.value;
  loading.value = Boolean(selectedPeriod && canReadReport.value);
  error.value = '';
  entries.value = [];
  if (!keepSelection || !canReadReport.value) {
    selection.value = null;
    sourceRecord.value = null;
  }
  if (!selectedPeriod || !canReadReport.value) return;

  try {
    const [work, tasks, manual] = await Promise.all([
      canReadWork.value
        ? loadWorkTime(selectedPeriod.start, selectedPeriod.end, isCurrent)
        : Promise.resolve([]),
      canReadTasks.value
        ? loadTaskTime(selectedPeriod.start, selectedPeriod.end, isCurrent)
        : Promise.resolve([]),
      loadTaskTime(selectedPeriod.start, selectedPeriod.end, isCurrent, true)
    ]);
    if (isCurrent()) {
      entries.value = [...work, ...tasks, ...manual];
      if (
        selection.value &&
        !filterTimeSelection(entries.value, selection.value).length
      ) {
        selection.value = null;
      }
    }
  } catch {
    if (isCurrent()) {
      error.value = 'Не удалось загрузить учёт времени';
      selection.value = null;
      sourceRecord.value = null;
      // Останавливаем оставшуюся пагинацию второго источника при ошибке первого.
      requestId += 1;
      loading.value = false;
    }
  } finally {
    if (isCurrent()) loading.value = false;
  }
}

/** Сохраняет самостоятельное время и перечитывает итог из общего серверного отчёта. */
async function createStandaloneTimeEntry(
  payload: ICreateTaskTimeEntryPayload
): Promise<void> {
  if (
    isSavingTime.value ||
    !canReadReport.value ||
    !permissions.canRequirement(TIME_TRACKING_CREATE_PERMISSION)
  )
    return;

  const revision = auth._sessionRevision;
  isSavingTime.value = true;

  try {
    const result = await boardApi.createStandaloneTimeEntry(payload);

    if (revision !== auth._sessionRevision) return;
    if (!result.ok) {
      showError(extractBoardApiError(result.data, 'Не удалось добавить время'));

      return;
    }

    isTimeFormOpen.value = false;
    await load(true);
  } catch {
    if (revision === auth._sessionRevision)
      showError('Не удалось добавить время');
  } finally {
    isSavingTime.value = false;
  }
}

/** Фильтрует уже загруженные записи стандартным переключателем источника. */
function changeSource({ value }: ISwitchEmitItem<string>): void {
  if (sourceModes.includes(value)) sourceMode.value = value;
  selection.value = null;
  sourceRecord.value = null;
}

/** Меняет представление уже загруженного отчёта, сохраняя период и фильтры. */
function changeView({ value }: ISwitchEmitItem<string>): void {
  if (viewModes.includes(value)) viewMode.value = value;
}

/** Открывает записи сотрудника за весь период календаря с текущим фильтром источника. */
function openCell(row: ITimeRow): void {
  selection.value = { employeeKey: row.key, employee: row.employee };
}

/** Использует то же окно расшифровки, уточняя его до выбранного сегмента графика. */
function openChartSelection(scope: ITimeSelection): void {
  if (
    loading.value ||
    error.value ||
    !canReadReport.value ||
    !filterTimeSelection(visibleEntries.value, scope).length
  )
    return;

  sourceRecord.value = null;
  selection.value = {
    ...scope,
    employee: employees.value.find(
      employee => employee.key === scope.employeeKey
    )?.employee
  };
}

/** Сохраняет одинаковые названия источников в фильтре и расшифровке графика. */
function sourceLabel(source: TimeSource): string {
  return { task: 'Задачи', work: 'Результаты работ', manual: 'Записи времени' }[
    source
  ];
}

/** Открывает штатное окно исходной сущности поверх отчёта, сохраняя текущий путь. */
async function openRecord(entry: ITimeEntry): Promise<void> {
  if (
    !canReadReport.value ||
    !selectedEntries.value.some(item => item.key === entry.key)
  )
    return;

  if (entry.record.kind === 'work') {
    if (canReadWork.value) sourceRecord.value = entry.record;

    return;
  }
  if (entry.record.kind === 'manual') return;
  if (!canReadTasks.value) return;

  const sessionRevision = auth._sessionRevision;
  const selectedScope = selection.value;
  // ProjectPage уже управляет загрузкой, правами, автосохранением и закрытием задачи.
  await router.replace({
    query: {
      ...route.query,
      ...getFilterQuery(),
      taskProject: String(entry.record.projectId),
      task: String(entry.record.taskId)
    }
  });
  if (
    sessionRevision !== auth._sessionRevision ||
    selection.value !== selectedScope ||
    !canReadReport.value ||
    !canReadTasks.value
  )
    return;

  sourceRecord.value = entry.record;
}

/** Показывает календарную дату записи без сдвига дня из-за часового пояса. */
function formatEntryDate(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU');
}

/** Подсвечивает календарные выходные и сегодняшний день штатными цветами таблицы. */
function dayClass(day: ITimeDay): Record<string, boolean> {
  return {
    'time-sheet__weekend': day.weekend,
    'time-sheet__today': day.key === todayKey.value
  };
}

/** Возвращает текущий месяц при необходимости и плавно показывает сегодняшний день. */
async function goToday(): Promise<void> {
  const today = new Date();
  todayKey.value = timeDateKey(today);

  // Внутри выбранного периода меняется только прокрутка, без повторной загрузки отчёта.
  if (
    !period.value ||
    today < period.value.start ||
    today >= period.value.end
  ) {
    handleChange(getTimeMonthRange(today));
  }

  await nextTick();
  scrollTimeDayIntoView(tableWrapper.value, todayKey.value, 'smooth');
}

let hasCenteredTable = false;

watch(
  viewMode,
  async (view): Promise<void> => {
    if (view !== 'Таблица' || hasCenteredTable) return;
    // Восстановленная таблица центрируется после появления её содержимого.
    await nextTick();
    scrollTimeDayIntoView(tableWrapper.value, todayKey.value, 'instant');
    hasCenteredTable = true;
  },
  { immediate: true }
);

/** Запускает подсказки для экрана учёта времени. */
function startTour(): void {
  onboarding.registerTour('time-tracking', timeTrackingTour);
  onboarding.runTour('time-tracking');
}

watch([canReadReport, () => auth._sessionRevision], () => {
  isTimeFormOpen.value = false;
});

watch(selectedEmployeeKeys, () => {
  selection.value = null;
  sourceRecord.value = null;
});
watch(
  [canReadDirectory, () => auth._sessionRevision],
  async (_current, _previous, onCleanup): Promise<void> => {
    let active = true;
    onCleanup(() => {
      active = false;
    });
    directory.value = [];
    if (!canReadDirectory.value) return;

    try {
      const result = await users.getAllUsersList();
      if (active) {
        directory.value = result.map(user => ({
          key: `erp:${user.id}`,
          employee: user.login,
          serviceNumber: user.tabel
        }));
      }
    } catch {
      // Записи времени остаются доступны, если справочник временно недоступен.
    }
  },
  { immediate: true, flush: 'sync' }
);
watch(
  [
    period,
    canReadReport,
    canReadTasks,
    canReadWork,
    () => auth._sessionRevision
  ],
  () => load(),
  { immediate: true }
);
watch(
  () => route.query.task,
  (task, previousTask) => {
    if (!task && previousTask && sourceRecord.value?.kind === 'task') {
      sourceRecord.value = null;
      // После закрытия задачи показываем время с учётом возможного добавления записи.
      void load(true);
    }
  }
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
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.time-sheet:has(.table-excel-export-control__column-selection_side-panel) {
  overflow-x: hidden;
}
.time-sheet:has(.table-excel-export-control__column-selection_side-panel)
  .time-sheet__table-wrapper,
.time-sheet:has(.table-excel-export-control__column-selection_side-panel)
  .time-sheet__actions {
  margin-right: 322px;
}
.time-sheet__actions {
  display: flex;
  justify-content: flex-end;
}
.time-sheet__filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.time-sheet__employee-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.time-sheet__switches {
  display: flex;
  flex-basis: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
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
.time-sheet__skeleton {
  width: 100%;
  min-height: 1lh;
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
  background-color: var(--table-surface-card-blue);
}
/* Контрастная пара календаря остаётся заметной в обеих темах. */
th.time-sheet__today {
  color: var(--text-on-brand);
  background-color: var(--action-primary-bg);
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
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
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
.time-details__metadata {
  margin: 0;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 400;
}
.time-details__table {
  width: min(900px, calc(100vw - 60px));
  max-height: calc(100vh - 190px);
  --th-vertical-padding: 10px;
  --th-horizontal-padding: 8px;
}
.time-details__date-col {
  width: 100px;
}
.time-details__employee-col {
  width: 130px;
}
.time-details__record-col {
  width: 210px;
}
.time-details__record {
  text-align: left;
  overflow-wrap: anywhere;
}
.time-details__record span {
  display: block;
}
.time-details__time-col,
.time-details__type-col {
  width: 90px;
}
.time-details__comment {
  text-align: left;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
