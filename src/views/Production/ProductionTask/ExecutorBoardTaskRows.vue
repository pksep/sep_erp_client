<template>
  <tbody class="table-yui-kit__body" data-testid="TaskByUser-BoardTasks">
    <YTableRow
      v-for="(row, index) in rows"
      :key="row.id"
      class="executive-table__row executor-board-task"
      :data-testid="`TaskByUser-BoardTask-${row.id}`"
    >
      <!-- Внешняя задача не участвует в переносах и действиях над производственными позициями. -->
      <YTableTd class="executive-table__td" />
      <YTableTd class="executive-table__td" />
      <YTableTd
        v-for="column in columns"
        :key="column"
        class="executive-table__td"
        :class="{
          'selected-th': selectedColumns.has(column),
          center: centeredColumns.has(column) || !row.cells[column],
          'executive-table__td_name': column === tablesEnumConfig.name
        }"
        :data-excel-column="column"
      >
        <div
          v-if="column === tablesEnumConfig.description"
          class="executive-table__description"
          :title="row.cells[column]"
        >
          {{ row.cells[column] || '-' }}
        </div>
        <div
          v-else-if="column === tablesEnumConfig.entityType"
          class="executive-table__wrapper"
        >
          <Badges
            class="executive-table__badges"
            disabled
            :text="row.cells[column] || '-'"
            :type="BadgesTypeEnum.contrastBlue"
          />
        </div>
        <TableNameCell
          v-else-if="column === tablesEnumConfig.name"
          :is-link="Boolean(row.taskLocation)"
          :is-show-readness="false"
        >
          <RouterLink v-if="row.taskLocation" :to="row.taskLocation">
            {{ row.cells[column] }}
          </RouterLink>
          <template v-else>{{ row.cells[column] || '-' }}</template>
        </TableNameCell>
        <button
          v-else-if="
            column === tablesEnumConfig.responsibleUserName && executorName
          "
          v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
          class="executor-board-task__executor link"
          type="button"
          @click.stop="openExecutor"
        >
          {{ executorName }}
        </button>
        <template v-else>{{
          column === tablesEnumConfig.number
            ? offset + index + 1
            : row.cells[column] || '-'
        }}</template>
      </YTableTd>
    </YTableRow>
  </tbody>
  <Teleport to="body">
    <ModalUserInfo
      :id="executorId"
      :open="isExecutorOpen"
      @unmount-close="isExecutorOpen = false"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { tablesEnumConfig } from '@pksep/zod-shared';
import { Badges, BadgesTypeEnum } from '@pksep/yui';
import { ref } from 'vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import { usePermissionsStore } from '@/stores/permissions';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import type { IExecutorBoardTaskRowsProps } from './interface/executor-board-tasks';

const props = defineProps<IExecutorBoardTaskRowsProps>();
const permissionsStore = usePermissionsStore();
const isExecutorOpen = ref(false);

/** Открывает штатную карточку выбранного исполнителя с прежней проверкой прав ERP. */
const openExecutor = (): void => {
  // ID пользователя Board не используется как ID сотрудника ERP.
  if (
    !props.executorId ||
    !permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)
  )
    return;

  isExecutorOpen.value = true;
};

// Повторяем выравнивание числовых и календарных колонок производственных строк.
const centeredColumns = new Set<tablesEnumConfig>([
  tablesEnumConfig.number,
  tablesEnumConfig.productionTaskDueDate,
  tablesEnumConfig.deficitChildCreateTime,
  tablesEnumConfig.entityCalculatedCreateTimeColumn,
  tablesEnumConfig.startTime,
  tablesEnumConfig.calculatedCreateTime,
  tablesEnumConfig.calculateNeedsTime,
  tablesEnumConfig.workStartReadinessDelay,
  tablesEnumConfig.calculatedStartTimeDelay,
  tablesEnumConfig.productionDelay,
  tablesEnumConfig.deltaTime,
  tablesEnumConfig.orderedByProduction,
  tablesEnumConfig.remainingByProductionTask,
  tablesEnumConfig.timeToProduction,
  tablesEnumConfig.totalTimePerItem,
  tablesEnumConfig.totalTime,
  tablesEnumConfig.totalRemainingTime
]);
</script>

<style scoped>
.executor-board-task {
  /* В макете строка задачи имеет ту же высоту, что и производственные строки. */
  height: 136px;
}

tr.executor-board-task,
tr.executor-board-task:hover {
  /* У всех задач Board неавтоматическое начало: фон сохраняется и без наведения. */
  background-color: var(--table-surface-card-blue);
}

.executor-board-task__executor {
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
}

.executive-table__td_name :deep(a) {
  color: inherit;
}
</style>
