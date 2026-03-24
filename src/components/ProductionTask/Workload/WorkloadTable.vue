<template>
  <YTable class="workload-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="workload-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workload-table__th workload-table__th_operation"
          :data-testid="`${dataTestid}-HeadRow-ThOperation`"
        >
          {{ executerLabel }}
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_executer"
          :data-testid="`${dataTestid}-HeadRow-ThExecuter`"
        >
          Операция
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_debt workload-table__th_past"
          :data-testid="`${dataTestid}-HeadRow-ThDate`"
        >
          Задолжность
        </YTableTh>

        <YTableTh
          v-for="date in datesArray"
          :key="date"
          class="workload-table__th workload-table__th_date"
          :class="[
            {
              'workload-table__th_past':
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
      <template v-for="executer in itemsPrepared" :key="executer.executer.id">
        <YTableRow
          class="workload-table__row workload-table__row_operation"
          :data-testid="`${dataTestid}-TableRowOperation-${executer.executer.id}`"
        >
          <!-- Оборудование / Исполнитель -->
          <YTableTd
            class="workload-table__td link"
            :data-testid="`${dataTestid}-TableRowOperation-${executer.executer.id}-OperationName`"
            @click="handleClickOnExecuter(executer.executer.id)"
          >
            {{ executer.executer.label }}
          </YTableTd>

          <YTableTd
            class="workload-table__td workload-table__td_cells"
            colspan="3"
          >
            <div
              v-for="(operation, idx) in executer.operations"
              :key="operation.typeOperationId"
              class="workload-table__cells"
            >
              <div
                class="workload-table__cell workload-table__cell_number center"
              >
                {{ idx + 1 }}
              </div>

              <div
                class="workload-table__cell workload-table__cell_operation link"
                @click="handleClickOnOperation(operation.typeOperationId)"
              >
                {{ operation.operationName }}
              </div>

              <div
                class="workload-table__cell workload-table__cell_debt workload-table__td_red center"
                :class="{
                  color_red: operation.isDebt
                }"
              >
                <template v-if="operation.isDebt"> Есть </template>

                <template v-else> Нет </template>
              </div>
            </div>
          </YTableTd>

          <!-- Даты -->
          <YTableTd
            v-for="date in datesArray"
            :key="date"
            class="workload-table__td center"
            :class="[
              {
                'workload-table__td_green':
                  executer.daysMap[date]?.deltaTime > 0 ||
                  (executer.daysMap[date]?.normHours > 0 &&
                    executer.daysMap[date]?.deltaTime === 0),
                'workload-table__td_red':
                  executer.daysMap[date]?.deltaTime < 0 ||
                  (new Date(date) < new Date() &&
                    !(getLocalDate(date) === today))
              }
            ]"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Date-${executer.daysMap[date].workDate}`"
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
                  ? getTimeHoursFromMinutes(executer.daysMap[date]?.deltaTime)
                  : 0
              }}
            </template>

            <template v-else> - </template>
          </YTableTd>
        </YTableRow>

        <!-- <YTableRow
          v-for="(operation, idx) in executer.operations"
          :key="operation.typeOperationId"
          class="workload-table__row workload-table__row_executer"
          :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-${operation.typeOperationId}`"
        > -->
        <!-- № -->
        <!-- <YTableTd
            class="workload-table__td center"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-${operation.typeOperationId}-Number`"
          >
            {{ idx + 1 }}
          </YTableTd> -->

        <!-- Операция -->
        <!-- <YTableTd
            class="workload-table__td link"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-${operation.typeOperationId}-Executer`"
            @click="handleClickOnOperation(operation.typeOperationId)"
          >
            {{ operation.operationName }}
          </YTableTd> -->

        <!-- Задолжность -->
        <!-- <YTableTd
            class="workload-table__td center workload-table__td_red"
            :class="{
              color_red: operation.isDebt
            }"
            :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-${operation.typeOperationId}-Executer`"
          >
            <template v-if="operation.isDebt"> Есть </template>

            <template v-else> Нет </template>
          </YTableTd>
        </YTableRow> -->
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IWorkloadDay,
  IWorkloadTableProps
} from '@/components/ProductionTask/Workload/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';

defineOptions({
  name: 'WorkloadTable'
});

const router = useRouter();

const props = withDefaults(defineProps<IWorkloadTableProps>(), {
  dataTestid: 'WorkloadTable'
});

const executerLabel = computed(() => {
  if (props.type === StockOrderType.ass) return 'Исполнитель';
  return 'Оборудование';
});

const datesArray = computed(() => {
  const dates = Array.from(
    new Set(props.items.flatMap(i => i.days).map(d => d?.workDate))
  ).sort();

  return dates;
});

const today = computed(() => getLocalDate(new Date()));

const itemsPrepared = computed(() => {
  return props.items.map(executer => {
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

const handleClickOnOperation = (id: number): void => {
  let route: RouteLocationResolved;
  if (props.type === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-toperation-metalloworking',
      query: {
        tOperationId: id
      }
    });
  } else {
    route = router.resolve({
      name: 'production-task-by-toperation',
      query: {
        tOperationId: id
      }
    });
  }

  openInNewTab(route.fullPath);
};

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
.workload-table {
}
.workload-table__head-row {
}

th.workload-table__th {
  height: 66px;
  line-height: 100%;
}

.workload-table__cell_operation,
.workload-table__th_operation {
  position: sticky;
  left: 0;
  width: 300px;
}

.workload-table__cell_number,
.workload-table__th_number {
  position: sticky;
  left: 300px;
  width: 64px;
}

.workload-table__th_executer {
  position: sticky;
  left: 364px;
  width: 285px;
  border-right: 0.5px solid var(--border-color);
}

.workload-table__cell_debt,
.workload-table__th_debt,
.workload-table__th_date {
  width: 122px;
}

.workload-table__th_past {
  background-color: var(--ban-color);
}

.workload-table__row {
}

.workload-table__row_operation {
}

.workload-table__row_operation .workload-table__td:first-child {
  position: sticky;
  left: 0;
  background-color: var(--white);
}

.workload-table__row_executer .workload-table__td:first-child {
  position: sticky;
  left: 300px;
  background-color: var(--white);
}

.workload-table__row:hover
  :is(.workload-table__td:first-child, .workload-table__td:nth-child(2)) {
  background-color: var(--primary-hover-light-color);
}

.workload-table__td {
  transition: all 0.2s ease;
}

.workload-table__td_green {
  background-color: var(--positive-color);
}
.workload-table__td_red {
  background-color: var(--ban-active-color);
}

td.workload-table__td_cells {
  padding: 0;
  height: 40px;
  border: none;
}

.workload-table__cells {
  display: flex;
  height: 100%;
}

.workload-table__cell {
  /* min-height: 40px; */
  display: flex;
  align-items: center;
}
.workload-table__cell_number {
  justify-content: center;
}

.workload-table__cell_operation {
}

.workload-table__cell_debt {
  justify-content: center;
}
</style>
