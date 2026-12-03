<template>
  <div class="workload-executer-table-scroll">
    <YTable class="workload-executer-table" :data-testid>
      <template #head>
        <YHeadTableRow
          class="workload-executer-table__head-row"
          :data-testid="`${dataTestid}-HeadRow`"
        >
          <YTableTh
            class="workload-executer-table__th workload-executer-table__th_number"
            data-tour-id="WorkloadExecuterTable-Th-Number"
            :data-testid="`${dataTestid}-HeadRow-ThNumber`"
          >
            №
          </YTableTh>

          <YTableTh
            class="workload-executer-table__th workload-executer-table__th_executer"
            data-tour-id="WorkloadExecuterTable-Th-Executer"
            :data-testid="`${dataTestid}-HeadRow-ThExecuter`"
          >
            {{ executerLabel }}
          </YTableTh>

          <YTableTh
            class="workload-executer-table__th workload-executer-table__th_debt workload-executer-table__th_past"
            data-tour-id="WorkloadExecuterTable-Th-Debt"
            :data-testid="`${dataTestid}-HeadRow-ThDebt`"
          >
            Задолженность
          </YTableTh>

          <!-- Период запроса известен до появления первой строки ресурсов. -->
          <template v-if="isInitialLoading">
            <YTableTh
              v-for="day in WORKLOAD_PAGE_DAYS"
              :key="`loading-date-${day}`"
              class="workload-executer-table__th workload-executer-table__th_date"
              :data-testid="`${dataTestid}-LoadingHeadDate-${day}`"
            >
              <YSkeleton
                aria-hidden="true"
                class="workload-executer-table__skeleton"
              />
            </YTableTh>
          </template>

          <YTableTh
            v-for="(date, index) in datesArray"
            :key="date"
            class="workload-executer-table__th workload-executer-table__th_date"
            :class="{
              'workload-executer-table__th_weekend': isWorkloadWeekend(date)
            }"
            :data-testid="`${dataTestid}-HeadRow-ThDate`"
            :data-tour-id="`WorkloadExecuterTable-Th-Date-${index}`"
          >
            {{ getWorkloadWeekday(date) }}<br />
            {{ getLocalDate(date) }}

            <template v-if="getLocalDate(date) === today">
              <br />
              (сегодня)
            </template>
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #body>
        <!-- Форма общая для всех ресурсов и дат этой таблицы. -->
        <WorkloadWorkdayEditor
          ref="workdayEditor"
          @saved="emit('workday-updated')"
        />

        <template v-if="isInitialLoading">
          <YTableRow
            v-for="row in 5"
            :key="`loading-row-${row}`"
            class="workload-executer-table__row"
            :data-testid="`${dataTestid}-LoadingRow-${row}`"
          >
            <YTableTd
              v-for="column in 3 + WORKLOAD_PAGE_DAYS"
              :key="column"
              class="workload-executer-table__td"
            >
              <YSkeleton
                aria-hidden="true"
                class="workload-executer-table__skeleton"
              />
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow
          v-for="(executer, idx) in itemsPrepared"
          :key="executer.executer.id"
          class="workload-executer-table__row"
          :aria-current="executer.isSelected ? 'true' : undefined"
          :class="{
            'workload-executer-table__row_selected': executer.isSelected
          }"
          :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}`"
        >
          <!-- № -->
          <YTableTd
            class="workload-executer-table__td center"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Number`"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Исполнитель / Оборудование -->
          <YTableTd
            v-permission-disabled="executerPermission"
            class="workload-executer-table__td link"
            :class="{
              'workload-executer-table__td_executer':
                type === StockOrderType.ass
            }"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Executer`"
            @click="handleClickOnExecuter(executer.executer.id)"
          >
            {{ executer.executer.label }}

            <button
              v-if="type === StockOrderType.ass"
              v-permission-disabled="PROJECTS_PERMISSIONS.create"
              aria-label="Создать задачу для исполнителя"
              class="workload-executer-table__executer-plus"
              data-tour-id="WorkloadExecuterTable-CreateTask"
              title="Создать задачу для исполнителя"
              type="button"
              :data-testid="`${dataTestid}-ExecuterPlus-${executer.executer.id}`"
              @click.stop="openTaskModal(executer.executer)"
            >
              <YIcon
                aria-hidden="true"
                name="plus-cycle"
                :height="16"
                :width="16"
              />
            </button>
          </YTableTd>

          <!-- Задолжность -->
          <YTableTd
            class="workload-executer-table__td center"
            :class="{
              'workload-executer-table__td_green': !executer.isDebt,
              'workload-executer-table__td_red': executer.isDebt,
              color_red: executer.isDebt
            }"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Executer`"
          >
            <template v-if="executer.isDebt"> Есть </template>

            <template v-else> Нет </template>
          </YTableTd>

          <!-- Даты -->
          <YTableTd
            v-for="date in datesArray"
            :key="date"
            v-permission-disabled="executerPermission"
            class="workload-executer-table__td workload-executer-table__td_date center"
            :class="[
              {
                'workload-executer-table__td_weekend': isWorkloadWeekend(date),
                'workload-executer-table__td_green':
                  executer.daysMap[date]?.deltaTime >= 0 &&
                  executer.daysMap[date]?.normHours > 0,
                'workload-executer-table__td_red':
                  executer.daysMap[date]?.deltaTime < 0 ||
                  (new Date(date) < new Date() &&
                    !(getLocalDate(date) === today))
              }
            ]"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Date`"
          >
            <span class="workload-executer-table__day-values">
              <WorkloadDayChains
                v-if="executer.daysMap[date]?.chains?.length"
                :chains="executer.daysMap[date].chains"
              />
              <YTooltip
                v-if="
                  executer.daysMap[date]?.normHours ||
                  executer.daysMap[date]?.deltaTime
                "
                class="workload-executer-table__timing"
                position="top-center"
                title=""
                type="black"
                :hint="`Время / дельта, ч. Открыть задания на ${getLocalDate(date)}`"
                @click="handleClickOnExecuter(executer.executer.id, date)"
              >
                {{
                  executer.daysMap[date]?.normHours
                    ? getTimeHoursFromMinutes(executer.daysMap[date]?.normHours)
                    : 0
                }}
                /
                {{
                  executer.daysMap[date]?.deltaTime
                    ? getTimeHoursFromMinutes(executer.daysMap[date]?.deltaTime)
                    : 0
                }}
              </YTooltip>

              <span
                v-if="
                  showStartWorkload ||
                  executer.daysMap[date]?.normHours ||
                  executer.daysMap[date]?.deltaTime
                "
                class="workload-executer-table__day-details"
              >
                <WorkloadHoursBadge
                  v-if="showStartWorkload"
                  :has-readiness-delay="
                    executer.daysMap[date]?.hasReadinessDelay
                  "
                  :minutes="executer.daysMap[date]?.startWorkloadMinutes"
                  :workday-minutes="executer.daysMap[date]?.workdayMinutes"
                  @click="
                    handleClickOnExecuter(executer.executer.id, date, true)
                  "
                />
                <!-- Строка с бейджем или временем всегда содержит редактор. -->
                <WorkloadWorkdayButton
                  :active-trigger="workdayEditor?.activeTrigger"
                  :entity-type="type"
                  :resource-id="executer.executer.id"
                  :work-date="date"
                  :workday-minutes="executer.daysMap[date]?.workdayMinutes"
                  @open="workdayEditor?.open($event)"
                />
              </span>
            </span>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalTask
      v-if="hasOpenedTaskModal"
      draft-kind="task"
      :data-testid="`${dataTestid}-CreateTaskModal`"
      :initial-assignee-ids="initialAssigneeIds"
      :initial-location="initialTaskLocation"
      :is-saving="isTaskSaving"
      :open="isTaskModalOpen"
      :project-member-id="initialAssigneeIds[0] ?? null"
      :users="taskUsers"
      @unmount-close="closeTaskModal"
      @unmount-save="createTask"
    />
  </div>
</template>

<script setup lang="ts">
import WorkloadDayChains from './WorkloadDayChains.vue';
import {
  IWorkloadDay,
  IWorkloadExecuterTableEmit,
  IWorkloadExecuterTableProps
} from '@/components/ProductionTask/Workload/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { usePermissionsStore } from '@/stores/permissions';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed, defineAsyncComponent, ref } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';
import WorkloadHoursBadge from '@/components/ProductionTask/Workload/WorkloadHoursBadge.vue';
import { WORKLOAD_PAGE_DAYS } from './constants';
import WorkloadWorkdayEditor from './WorkloadWorkdayEditor.vue';
import WorkloadWorkdayButton from './WorkloadWorkdayButton.vue';
import type { IWorkloadWorkdayEditorExpose } from './interface';
import useWorkloadTaskCreation from './extension/use-workload-task-creation';
import {
  getWorkloadWeekday,
  isWorkloadWeekend
} from './extension/workload-date';

const ModalTask = defineAsyncComponent(
  () => import('@/views/TaskBoard/ModalTask.vue')
);

defineOptions({
  name: 'WorkloadExecuterTable'
});

const router = useRouter();
const emit = defineEmits<IWorkloadExecuterTableEmit>();
const workdayEditor = ref<IWorkloadWorkdayEditorExpose | null>(null);
const permissionsStore = usePermissionsStore();

const props = withDefaults(defineProps<IWorkloadExecuterTableProps>(), {
  dataTestid: 'WorkloadExecuterTable',
  isLoading: false
});

const {
  hasOpenedTaskModal,
  isTaskModalOpen,
  isTaskSaving,
  initialTaskLocation,
  initialAssigneeIds,
  taskUsers,
  openTaskModal,
  closeTaskModal,
  createTask
} = useWorkloadTaskCreation(
  /** Обновляет загрузку и список работ после подтверждённого создания задачи. */
  (): void => emit('task-created')
);

/** При повторном чтении сохраняем готовые строки вместо замены их скелетонами. */
const isInitialLoading = computed<boolean>(
  () => props.isLoading && props.executers.length === 0
);

const executerLabel = computed(() => {
  if (props.type === StockOrderType.ass) return 'Исполнитель';
  return 'Оборудование';
});

/** Право просмотра сотрудника применяется только к строкам исполнителей. */
const executerPermission = computed(() =>
  props.type === StockOrderType.ass ? EMPLOYEES_VIEW_PERMISSION : undefined
);

const datesArray = computed(() => {
  const dates = Array.from(
    new Set(props.executers.flatMap(i => i.days).map(d => d?.workDate))
  ).sort();

  return dates;
});

const itemsPrepared = computed(() => {
  return props.executers.map(executer => {
    const daysMap: Record<string, IWorkloadDay> = {};

    for (const day of executer.days) {
      daysMap[day.workDate] = day;
    }
    return {
      ...executer,
      daysMap,
      // Сопоставляем ID сотрудника, чтобы выделение сохранялось при обновлении строк.
      isSelected:
        props.type === StockOrderType.ass &&
        props.selectedExecuterId === executer.executer.id
    };
  });
});

const today = computed(() => getLocalDate(new Date()));

/**
 * Открывает задания выбранного сотрудника или оборудования с фильтром выбранного дня.
 * @param id Идентификатор исполнителя либо оборудования.
 * @param date Календарный день загрузки в формате YYYY-MM-DD.
 * @param isStartWorkload Применить фильтры разделов начала работ для бейджа.
 */
const handleClickOnExecuter = (
  id: number,
  date?: string,
  isStartWorkload = false
): void => {
  // Переход к сотруднику запрещён без права просмотра его данных.
  if (
    props.type === StockOrderType.ass &&
    !permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)
  )
    return;

  // Локальная полночь сохраняет выбранный день; API расширяет конец диапазона.
  const selectedDay = date ? `${date}T00:00:00` : undefined;

  // Бейдж фильтрует только начало работ, обычные часы — срок готовности.
  const query = date
    ? isStartWorkload
      ? {
          automaticStartDate: selectedDay,
          automaticEndDate: selectedDay,
          operationsStartDate: selectedDay,
          operationsEndDate: selectedDay,
          // Сборочные единицы и изделия доступны только для оборудования.
          ...(props.type === StockOrderType.metall
            ? {
                cbedStartDate: selectedDay,
                cbedEndDate: selectedDay
              }
            : {})
        }
      : { readyStartDate: selectedDay, readyEndDate: selectedDay }
    : undefined;

  let route: RouteLocationResolved;

  if (props.type === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: 'null',
        equipmentId: id
      },
      query
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: 'null',
        userId: id
      },
      query
    });
  }

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
/* Таблица занимает всю ширину блока; широкие дни прокручиваются внутри него. */
.workload-executer-table-scroll {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
}

table.workload-executer-table {
  --td-vertical-padding: 3px;
  --td-horizontal-padding: clamp(2px, 0.6vw, 5px);

  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

th.workload-executer-table__th {
  height: 50px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.workload-executer-table__th:first-child {
  border-top-left-radius: 14px;
}

.workload-executer-table__th:last-child {
  border-top-right-radius: 14px;
}

.workload-executer-table__row:last-child
  > .workload-executer-table__td:first-child {
  border-bottom-left-radius: 14px;
}

.workload-executer-table__row:last-child
  > .workload-executer-table__td:last-child {
  border-bottom-right-radius: 14px;
}

.workload-executer-table__th_number {
  width: 40px;
  min-width: 40px;
}

.workload-executer-table__th_executer {
  width: 160px;
  min-width: 160px;
  border-right: 0.5px solid var(--border-table);
}

.workload-executer-table__th_debt {
  width: 128px;
  min-width: 128px;
}

.workload-executer-table__th_date {
  width: 122px;
  min-width: 122px;
}

.workload-executer-table__th_past {
  background-color: var(--table-surface-ban);
}

.workload-executer-table__th_weekend {
  color: var(--text-link);
}

.workload-executer-table__td_weekend {
  background-color: var(--table-surface-accent);
}

.workload-executer-table__td {
  height: 30px;
  overflow-wrap: anywhere;
  transition: all 0.2s ease;
}

.workload-executer-table__td_date {
  cursor: pointer;
}

/* Плюс остаётся в ячейке имени и не перекрывает переход к заданиям. */
.workload-executer-table__td_executer {
  position: relative;
  padding-right: 30px;
}

.workload-executer-table__executer-plus {
  position: absolute;
  top: 2px;
  right: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 4px;
  border: 0;
  border-radius: 4px;
  color: var(--text-brand);
  background: transparent;
  cursor: pointer;
}

.workload-executer-table__executer-plus:hover:not(:disabled),
.workload-executer-table__executer-plus:focus-visible {
  background-color: var(--surface-overlay);
}

.workload-executer-table__executer-plus:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 1px;
}

.workload-executer-table__td_date:has(.workload-day-chain) {
  vertical-align: top;
}

.workload-executer-table__td:first-child {
  background-color: var(--surface-overlay);
}

.workload-executer-table__td:nth-child(2) {
  border-right: 0.5px solid var(--border-table);
  background-color: var(--surface-overlay);
}

.workload-executer-table__row:hover
  :is(
    .workload-executer-table__td:first-child,
    .workload-executer-table__td:nth-child(2)
  ) {
  background-color: var(--table-surface-hover);
}

.workload-executer-table__td_green {
  background-color: var(--table-surface-green);
}
.workload-executer-table__td_red {
  background-color: var(--table-surface-banActive);
}

.workload-executer-table__td_red.color_red {
  color: var(--status-errorDark);
}

/* Строка задаёт общий контур, не меняя размеры и заливки ячеек. */
.workload-executer-table__row_selected {
  --workload-row-outline: #000;
  outline: 2px solid var(--workload-row-outline);
  outline-offset: -2px;
}

/* Продолжаем контур на фоне позиционированной ячейки, не создавая табличных боксов. */
.workload-executer-table__row_selected
  > .workload-executer-table__td.workload-executer-table__td_executer {
  border-top-color: var(--workload-row-outline);
  border-bottom-color: var(--workload-row-outline);
  background-origin: border-box;
  background-image: linear-gradient(
    to bottom,
    var(--workload-row-outline) 2px,
    transparent 2px calc(100% - 2px),
    var(--workload-row-outline) calc(100% - 2px)
  );
}

:global([data-theme='dark'] .workload-executer-table__row_selected),
:global(.theme-dark .workload-executer-table__row_selected) {
  --workload-row-outline: #fff;
}

/* Обе строки центрируются в ячейке; бейдж и иконка остаются рядом. */
.workload-executer-table__day-values {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  max-width: 100%;
  text-align: center;
  white-space: nowrap;
}

.workload-executer-table__day-details {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  max-width: 100%;
  white-space: nowrap;
}

.workload-executer-table__timing {
  text-decoration: underline;
}

.workload-executer-table__skeleton {
  min-height: 1lh;
}
</style>
