<template>
  <YTable class="operation-by-pt-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="operation-by-pt-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_ number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № ПЗ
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
          Сделано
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
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-Row-${pt.id}-Number`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.number }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          class="operation-by-pt-table__row"
          :data-testid="`${dataTestid}-RowOperation-${pt.id}`"
        >
          <!-- Наименование операции -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Name`"
          >
            1
          </YTableTd>

          <!-- Время выполнения 1 шт ч/мин -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-TimePerItem`"
          >
            1
          </YTableTd>

          <!-- Сделано -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
          >
            1
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-StartTime`"
          >
            1
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-RequiredTime`"
          >
            1
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-PlanTime`"
          >
            1
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { IOperationByPtTableProps } from '@/components/ProductionTask/interface';

defineProps<IOperationByPtTableProps>();
</script>

<style scoped></style>
