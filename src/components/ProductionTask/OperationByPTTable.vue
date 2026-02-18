<template>
  <YTable class="operation-by-pt-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="operation-by-pt-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_ordered-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThOrderedByPT`"
        >
          Заказано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_time-per-item"
          :data-testid="`${dataTestid}-HeadRow-ThTimePerItem`"
        >
          Время выполнения 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_complited"
          :data-testid="`${dataTestid}-HeadRow-ThComplited`"
        >
          Сделано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_start-time"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_required-time"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredTime`"
        >
          Дата требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_plan-time"
          :data-testid="`${dataTestid}-HeadRow-ThPlanTime`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="pt in items" :key="pt.id">
        <YTableRow
          class="operation-by-pt-table__row"
          :data-testid="`${dataTestid}-Row-${pt.id}`"
        >
          <!-- № ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-Row-${pt.id}-Number`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.number }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="operation in pt.operations"
          :key="operation.id"
          class="operation-by-pt-table__row operation-by-pt-table__row_operation"
          :class="{
            'operation-by-pt-table__row_active': operation.id === fromId
          }"
          :data-testid="`${dataTestid}-RowOperation-${pt.id}`"
        >
          <!-- Заказано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
          >
            {{ operation.ordered }}
          </YTableTd>

          <!-- Наименование операции -->
          <YTableTd
            class="operation-by-pt-table__td link"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Name`"
            @click="handleClickOnName(operation, pt.id)"
          >
            {{ operation.name }}
          </YTableTd>

          <!-- Время выполнения 1 шт ч/мин -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-TimePerItem`"
          >
            {{ getTimeFromMinute(operation.timeToPrepare) }}
          </YTableTd>

          <!-- Сделано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
          >
            {{ operation.complited }}
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-StartTime`"
          >
            {{
              operation.startTime
                ? getLocalDateAndTime(operation.startTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-RequiredTime`"
          >
            {{
              operation.requiredTime
                ? getLocalDateAndTime(operation.requiredTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-PlanTime`"
          >
            {{
              operation.plannedTime
                ? getLocalDateAndTime(operation.plannedTime, true)
                : '-'
            }}
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IOperationByPtTableProps,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { RouteLocationResolved, useRouter } from 'vue-router';

const router = useRouter();

withDefaults(defineProps<IOperationByPtTableProps>(), {
  dataTestid: 'OperationByPTTable'
});

const handleClickOnName = (
  item: IOperationTableByPtOperation,
  taskId?: number | null
): void => {
  let route: RouteLocationResolved;
  if (item.type === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId,
        equipmentId: item.equipmentId
      }
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId,
        userId: item.userId
      }
    });
  }

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
.operation-by-pt-table {
}
.operation-by-pt-table__head-row {
}

th.operation-by-pt-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 5px;
}

.operation-by-pt-table__th_number {
  width: 110px;
}

.operation-by-pt-table__th_name {
  width: 220px;
}

.operation-by-pt-table__th_time-per-item,
.operation-by-pt-table__th_ordered-by-pt,
.operation-by-pt-table__th_complited,
.operation-by-pt-table__th_start-time {
  width: 105px;
}

.operation-by-pt-table__th_required-time {
  width: 135px;
}

.operation-by-pt-table__th_plan-time {
  width: 150px;
}

.operation-by-pt-table__row {
}

.operation-by-pt-table__row_active {
  background-color: var(--background-primary-color);
}

.operation-by-pt-table__row:first-child
  + .operation-by-pt-table__row_operation
  .operation-by-pt-table__td {
  border-top: 0.5px solid transparent;
}

.operation-by-pt-table__row_operation .operation-by-pt-table__td {
  border-left: 0.5px solid var(--border-color);
}

.operation-by-pt-table__td {
}
</style>
