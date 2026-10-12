<template>
  <YTable
    class="workload-executer-table"
    :class="{
      'workload-executer-table_start-workload': showStartWorkload
    }"
    :data-testid
  >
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

        <YTableTh
          v-for="(date, index) in datesArray"
          :key="date"
          class="workload-executer-table__th workload-executer-table__th_date"
          :data-testid="`${dataTestid}-HeadRow-ThDate`"
          :data-tour-id="`WorkloadExecuterTable-Th-Date-${index}`"
        >
          {{ getLocalDate(date) }}

          <template v-if="getLocalDate(date) === today">
            <br />
            (сегодня)
          </template>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(executer, idx) in itemsPrepared"
        :key="executer.executer.id"
        class="workload-executer-table__row"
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
          :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Executer`"
          @click="handleClickOnExecuter(executer.executer.id)"
        >
          {{ executer.executer.label }}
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
              'workload-executer-table__td_green':
                executer.daysMap[date]?.deltaTime >= 0 &&
                executer.daysMap[date]?.normHours > 0,
              'workload-executer-table__td_red':
                executer.daysMap[date]?.deltaTime < 0 ||
                (new Date(date) < new Date() && !(getLocalDate(date) === today))
            }
          ]"
          :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Date`"
          :title="`Открыть задания на ${getLocalDate(date)}`"
          @click="handleClickOnExecuter(executer.executer.id, date)"
        >
          <span
            :class="{
              'workload-executer-table__day-values': showStartWorkload
            }"
          >
            <span class="workload-executer-table__timing">
              <template
                v-if="
                  executer.daysMap[date]?.deltaTime !== 0 ||
                  executer.daysMap[date]?.normHours !== 0
                "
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
              </template>

              <template v-else> - </template>
            </span>

            <WorkloadHoursBadge
              v-if="showStartWorkload"
              :minutes="executer.daysMap[date]?.startWorkloadMinutes"
            />
          </span>
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IWorkloadDay,
  IWorkloadExecuterTableProps
} from '@/components/ProductionTask/Workload/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { usePermissionsStore } from '@/stores/permissions';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';
import WorkloadHoursBadge from '@/components/ProductionTask/Workload/WorkloadHoursBadge.vue';

defineOptions({
  name: 'WorkloadExecuterTable'
});

const router = useRouter();
const permissionsStore = usePermissionsStore();

const props = withDefaults(defineProps<IWorkloadExecuterTableProps>(), {
  dataTestid: 'WorkloadExecuterTable'
});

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
      daysMap
    };
  });
});

const today = computed(() => getLocalDate(new Date()));

/**
 * Открывает задания выбранного сотрудника или оборудования, при необходимости за день.
 * @param id Идентификатор исполнителя либо оборудования.
 * @param date Календарный день загрузки в формате YYYY-MM-DD.
 */
const handleClickOnExecuter = (id: number, date?: string): void => {
  // Переход к сотруднику запрещён без права просмотра его данных.
  if (
    props.type === StockOrderType.ass &&
    !permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)
  )
    return;

  // Локальная полночь сохраняет выбранный день независимо от часового пояса.
  // Существующий API расширяет диапазон до конца дня, как при выборе в календаре.
  const query = date
    ? { startDate: `${date}T00:00:00`, endDate: `${date}T00:00:00` }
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
.workload-executer-table {
  --td-vertical-padding: 5.5px;
}

th.workload-executer-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.workload-executer-table__th_number {
  position: sticky;
  left: 0;
  width: 50px;
}

.workload-executer-table__th_executer {
  position: sticky;
  left: 50px;
  width: 160px;
  border-right: 0.5px solid var(--border-table);
}

.workload-executer-table__th_debt {
  width: 100px;
}

.workload-executer-table__th_date {
  width: 130px;
}

.workload-executer-table_start-workload .workload-executer-table__th_date {
  width: 170px;
  min-width: 170px;
}

.workload-executer-table__th_past {
  background-color: var(--table-surface-ban);
}

.workload-executer-table__td {
  height: 40px;
  transition: all 0.2s ease;
}

.workload-executer-table__td_date {
  cursor: pointer;
}

.workload-executer-table__td:first-child {
  position: sticky;
  left: 0;
  background-color: var(--surface-overlay);
}

.workload-executer-table__td:nth-child(2) {
  position: sticky;
  left: 50px;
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

.workload-executer-table__day-values {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}
</style>
