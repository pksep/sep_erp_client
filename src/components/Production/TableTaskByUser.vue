<template>
  <YTable class="table-task-by-user">
    <template #head>
      <YHeadTableRow class="table-task-by-user__head-row">
        <YTableTh class="table-task-by-user__th table-task-by-user__th_number">
          №
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_number-pt"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_date-create"
        >
          Дата создания
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_pt-to-assembly-metal"
        >
          ПЗ на сборку/МО
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_execution-time"
        >
          Время выполнения ч/мин
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_total-percent"
        >
          Общий % выполнения
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_date-execution"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          class="table-task-by-user__th table-task-by-user__th_description"
        >
          Описание
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(item, idx) in items"
        :key="item.id"
        class="table-task-by-user__row"
      >
        <!-- № -->
        <YTableTd class="table-task-by-user__td center">
          {{ idx + 1 }}
        </YTableTd>

        <!-- Номер ПЗ -->
        <YTableTd class="table-task-by-user__td center">
          {{ item.id }}
        </YTableTd>

        <!-- Дата создания -->
        <YTableTd class="table-task-by-user__td">
          {{ item.dateCreate }}
        </YTableTd>

        <!-- ПЗ на сборку/МО -->
        <YTableTd class="table-task-by-user__td">
          <div class="table-task-by-user__wrapper">
            <YBadges
              class="table-task-by-user__badges"
              :text="item.type"
              type="contrast-blue"
              disabled
            />
          </div>
        </YTableTd>

        <!-- Время выполнения ч/мин -->
        <YTableTd class="table-task-by-user__td center">
          {{ item.timeExecution }}
        </YTableTd>

        <!-- Общий % выполнения -->
        <YTableTd class="table-task-by-user__td">
          <div class="table-task-by-user__wrapper">
            <div class="table-task-by-user__percent-wrapper">
              <YCircularProgress
                class="table-task-by-user__progress"
                :percent="item.totalPercent"
              />

              <div class="table-task-by-user__percent">
                {{ item.totalPercent }} %
              </div>
            </div>
          </div>
        </YTableTd>

        <!-- Дата выполнения -->
        <YTableTd class="table-task-by-user__td center">
          {{ item.dateExecution }}
        </YTableTd>

        <!-- Описание -->
        <YTableTd class="table-task-by-user__td">
          {{ item.description }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableTaskByUserProps } from '@/components/Production/interface';

defineOptions({
  name: 'TableTaskByUser'
});

defineProps<ITableTaskByUserProps>();
</script>

<style scoped>
.table-task-by-user {
  color: var(--black3);
}
.table-task-by-user__head-row {
}

th.table-task-by-user__th {
  --th-horizontal-padding: 4px;
  line-height: 100%;
  height: 80px;
}
.table-task-by-user__th_number {
  width: 70px;
}

.table-task-by-user__th_number-pt,
.table-task-by-user__th_date-create,
.table-task-by-user__th_pt-to-assembly-metal {
  width: 80px;
}

.table-task-by-user__th_execution-time,
.table-task-by-user__th_total-percent,
.table-task-by-user__th_date-execution {
  width: 100px;
}

.table-task-by-user__th_description {
  width: 326px;
}

.table-task-by-user__row {
}

.table-task-by-user__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-task-by-user__wrapper {
  display: flex;
  justify-content: center;
}

.table-task-by-user__badges {
}

.table-task-by-user__percent-wrapper {
  display: flex;
  justify-content: space-between;
  width: 7.5ch;
}

.table-task-by-user__progress {
}

.table-task-by-user__percent {
}
</style>
