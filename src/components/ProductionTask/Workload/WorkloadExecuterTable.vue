<template>
  <YTable class="workload-executer-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="workload-executer-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workload-executer-table__th workload-executer-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="workload-executer-table__th workload-executer-table__th_executer"
          :data-testid="`${dataTestid}-HeadRow-ThExecuter`"
        >
          {{ executerLabel }}
        </YTableTh>

        <YTableTh
          v-for="date in datesArray"
          :key="date"
          class="workload-executer-table__th workload-executer-table__th_date"
          :class="[
            {
              'workload-executer-table__th_past':
                new Date(date) < new Date() && !(getLocalDate(date) === today)
            }
          ]"
          :data-testid="`${dataTestid}-HeadRow-ThDate`"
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
          class="workload-executer-table__td link"
          :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Executer`"
          @click="handleClickOnExecuter(executer.executer.id)"
        >
          {{ executer.executer.label }}
        </YTableTd>

        <!-- Даты -->
        <YTableTd
          v-for="date in datesArray"
          :key="date"
          class="workload-executer-table__td center"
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
        >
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
                ? getTimeMinutes(executer.daysMap[date]?.deltaTime)
                : 0
            }}
          </template>

          <template v-else> - </template>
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
import {
  getTimeHoursFromMinutes,
  getTimeMinutes
} from '@/utils/date/default-date';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';

defineOptions({
  name: 'WorkloadExecuterTable'
});

const router = useRouter();

const props = withDefaults(defineProps<IWorkloadExecuterTableProps>(), {
  dataTestid: 'WorkloadExecuterTable'
});

const executerLabel = computed(() => {
  if (props.type === StockOrderType.ass) return 'Исполнитель';
  return 'Оборудование';
});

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

const handleClickOnExecuter = (id: number): void => {
  let route: RouteLocationResolved;

  if (props.type === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: 'null',
        equipmentId: id
      }
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: 'null',
        userId: id
      }
    });
  }

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
.workload-executer-table {
}
.workload-executer-table__head-row {
}

th.workload-executer-table__th {
  height: 66px;
  line-height: 100%;
}
.workload-executer-table__th_number {
  width: 50px;
}

.workload-executer-table__th_executer {
  width: 171px;
}

.workload-executer-table__th_date {
  width: 90px;
}

.workload-executer-table__th_past {
  background-color: var(--ban-color);
}

.workload-executer-table__row {
}

.workload-executer-table__td {
}

.workload-executer-table__td_green {
  background-color: var(--positive-color);
}
.workload-executer-table__td_red {
  background-color: var(--ban-active-color);
}
</style>
