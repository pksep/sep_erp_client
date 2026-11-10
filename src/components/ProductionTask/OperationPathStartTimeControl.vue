<template>
  <div class="operation-path-start-time" @click.stop @dblclick.stop>
    <div
      v-for="target in targets"
      :key="target.assignmentId ?? 'operation'"
      class="operation-path-start-time__target"
      :class="{
        'operation-path-start-time__target_assignment':
          target.assignmentId && target.label
      }"
    >
      <template v-if="target.label">
        <span class="operation-path-start-time__assignment">{{
          target.label
        }}</span>
        <span>{{ getLocalDateAndTime(target.startTime, true) }}</span>
      </template>

      <WorkStartCalcTypeIcon
        :is-manual-start-time="target.isManualStartTime"
        :work-start-calc-type="operation.workStartCalcType"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import WorkStartCalcTypeIcon from './WorkStartCalcTypeIcon.vue';
import type {
  IOperationPathStartTimeControlProps,
  IOperationPathStartTimeTarget
} from './interface/operation-path-start-time';

const props = defineProps<IOperationPathStartTimeControlProps>();

/** Показывает рассчитанные начала долей без ручного изменения расписания. */
const targets = computed((): IOperationPathStartTimeTarget[] => {
  // Завершённые доли остаются видимыми вместе с их датами и состоянием.
  if (props.operation.startTimeAssignments?.length) {
    const isSplit = props.operation.startTimeAssignments.length > 1;

    return props.operation.startTimeAssignments.map((assignment, index) => ({
      assignmentId: assignment.id,
      startTime: assignment.startTime,
      isManualStartTime: assignment.isManualStartTime,
      isRelevant: assignment.isRelevant,
      label: isSplit
        ? [
            `Доля ${index + 1}: ${assignment.quantity} шт.`,
            assignment.userLogin,
            assignment.equipmentName
          ]
            .filter(Boolean)
            .join(' · ')
        : ''
    }));
  }

  // Дату обычной операции выводит родительская ячейка; здесь остаётся её индикатор.
  return [
    {
      assignmentId: props.assignmentId ?? null,
      startTime: props.operation.startTime ?? null,
      isManualStartTime: Boolean(props.operation.isManualStartTime),
      isRelevant: Boolean(props.operation.isRelevance),
      label: ''
    }
  ];
});
</script>

<style scoped>
.operation-path-start-time__target {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
}

/* У долей собственная область индикатора, как у отдельной ячейки ПЗ. */
.operation-path-start-time__target_assignment {
  position: relative;
  min-height: 80px;
  padding: 24px 0 28px;
  box-sizing: border-box;
}

.operation-path-start-time__target + .operation-path-start-time__target {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--border-table);
}

.operation-path-start-time__assignment {
  flex-basis: 100%;
  font-size: 10px;
  color: var(--text-secondary);
}
</style>
