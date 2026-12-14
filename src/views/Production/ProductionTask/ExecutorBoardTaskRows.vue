<template>
  <template v-for="(row, index) in rows" :key="row.id">
    <!-- Перенос включает задачу в персональную очередь выбранного исполнителя. -->
    <YTableTd
      class="executive-table__td drag-handle"
      :aria-disabled="props.queueBusy || undefined"
      :class="{
        'drag-handle_active':
          !props.queueBusy &&
          row.canEditStartDate &&
          row.canReadTask !== false &&
          permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update),
        'drag-handle_disabled': props.queueBusy
      }"
      :title="props.queueBusy ? 'Сохраняется порядок позиций' : undefined"
    >
      <div class="center_block">
        <YIcon color="var(--text-light-color)" :name="IconNameEnum.move" />
      </div>
    </YTableTd>
    <YTableTd class="executive-table__td" />
    <YTableTd
      v-for="column in columns"
      :key="column"
      class="executive-table__td"
      :class="[
        {
          'selected-th': selectedColumns.has(column),
          center: centeredColumns.has(column) || !row.cells[column],
          'executor-board-task__start-time-cell':
            column === tablesEnumConfig.startTime,
          'operation-path-work-start': column === tablesEnumConfig.startTime,
          'executor-board-task__finish-time-cell':
            column === tablesEnumConfig.calculateNeedsTime,
          'executive-table__td_name': column === tablesEnumConfig.name
        },
        column === tablesEnumConfig.startTime && row.isManualStartTime
          ? getOperationPathWorkStartBorderClass(
              WorkStartCalcType.automatic,
              true
            )
          : undefined
      ]"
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
        :is-link="Boolean(row.projectId)"
        :is-show-readness="false"
      >
        <button
          v-if="row.projectId"
          class="executor-board-task__executor link"
          type="button"
          @click.stop="emit('openTask', row)"
        >
          {{ row.cells[column] }}
        </button>
        <template v-else>{{ row.cells[column] || '-' }}</template>
      </TableNameCell>
      <TableImage
        v-else-if="column === tablesEnumConfig.image"
        :ava-alt="row.cells[tablesEnumConfig.designation]"
        :ava-path="row.image"
      />
      <div
        v-else-if="column === tablesEnumConfig.startTime"
        class="executor-board-task__start-time"
        @click.stop
        @dblclick.stop
      >
        <span :class="row.startTimeAlert?.className">{{
          row.cells[column] || '-'
        }}</span>
        <WorkStartCalcTypeIcon
          v-if="row.isAutomaticStartTime"
          :is-manual-start-time="row.isManualStartTime"
          :work-start-calc-type="WorkStartCalcType.automatic"
        />
        <TableTimeAttentionIcon
          v-if="row.startTimeAlert?.tooltip"
          class="executor-board-task__time-alert"
          :tooltip="row.startTimeAlert.tooltip"
        />
        <YTooltip
          class="executor-board-task__start-time-tooltip"
          position="top-center"
          size="small"
          :hint="
            row.canReadTask === false
              ? 'Для изменения начала работ нужен доступ к проекту задачи'
              : 'Изменить дату начала работ задачи'
          "
        >
          <YButton
            v-permission-disabled="PROJECTS_PERMISSIONS.update"
            aria-label="Изменить дату начала работ задачи"
            class="executor-board-task__start-time-button"
            data-tour-id="ExecutorBoardTaskRows-StartTime"
            :data-testid="`ExecutorBoardTaskRows-Task${row.id}-EditStartTime`"
            :disabled="row.canReadTask === false"
            :size="SizesEnum.little"
            :type="ButtonTypeEnum.ghost"
            @click.stop="emit('editStartTime', row)"
          >
            <ManualStartTimeCalendarIcon />
          </YButton>
        </YTooltip>
      </div>
      <div
        v-else-if="column === tablesEnumConfig.calculateNeedsTime"
        :class="row.calculatedTimeAlert?.className"
      >
        {{ row.cells[column] || '-' }}
        <TableTimeAttentionIcon
          v-if="row.calculatedTimeAlert?.tooltip"
          class="executor-board-task__time-alert"
          :tooltip="row.calculatedTimeAlert.tooltip"
        />
      </div>
      <span
        v-else-if="delayColumns.has(column)"
        v-number-colored.isPositive="row.cells[column]"
      >
        {{ row.cells[column] || '-' }}
      </span>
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
  </template>
</template>

<script setup lang="ts">
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';
import '@/components/ProductionTask/operation-path-work-start.css';
import { tablesEnumConfig, WorkStartCalcType } from '@pksep/zod-shared';
import WorkStartCalcTypeIcon from '@/components/ProductionTask/WorkStartCalcTypeIcon.vue';
import {
  Badges,
  Icon as YIcon,
  IconNameEnum,
  BadgesTypeEnum,
  Button as YButton,
  ButtonTypeEnum,
  SizesEnum,
  Tooltip as YTooltip
} from '@pksep/yui';
import ManualStartTimeCalendarIcon from '@/components/ProductionTask/ManualStartTimeCalendarIcon.vue';
import { useRouter } from 'vue-router';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { usePermissionsStore } from '@/stores/permissions';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import type {
  IExecutorBoardTaskRowsEmit,
  IExecutorBoardTaskRowsProps
} from './interface/executor-board-tasks';

const props = defineProps<IExecutorBoardTaskRowsProps>();
const emit = defineEmits<IExecutorBoardTaskRowsEmit>();
const permissionsStore = usePermissionsStore();
const router = useRouter();

// Просрочки задач имеют те же знак, единицы и цвет, что и операции ПЗ.
const delayColumns = new Set<tablesEnumConfig>([
  tablesEnumConfig.workStartReadinessDelay,
  tablesEnumConfig.calculatedStartTimeDelay,
  tablesEnumConfig.productionDelay
]);

/** Открывает задания выбранного исполнителя с прежней проверкой прав ERP. */
const openExecutor = (): void => {
  // ID пользователя Board не используется как ID сотрудника ERP.
  if (
    !props.executorId ||
    !permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)
  )
    return;

  void router.push({
    name: 'task-by-user',
    params: { taskId: 'null', userId: props.executorId }
  });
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
.executor-board-task__start-time-cell,
.executor-board-task__finish-time-cell {
  /* Иконки привязаны к своей ячейке независимо от scoped-стилей таблицы ПЗ. */
  position: relative;
}

.executor-board-task__time-alert {
  position: absolute;
  left: 8px;
  bottom: 8px;
}

.executor-board-task__start-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  white-space: pre-line;
}

.executor-board-task__start-time-tooltip {
  position: absolute;
  right: 4px;
  bottom: 4px;
  display: flex;
}

button.executor-board-task__start-time-button {
  min-width: 24px;
  min-height: 24px;
  padding: 3px;
  color: var(--text-brand);
}

.executor-board-task {
  /* В макете строка задачи имеет ту же высоту, что и производственные строки. */
  height: 136px;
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
