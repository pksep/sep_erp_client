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

      <div class="operation-path-start-time__actions">
        <WorkStartCalcTypeIcon
          :calculated-start-time="target.calculatedStartTime"
          :is-manual-start-time="target.isManualStartTime"
          :start-time="target.startTime"
          :work-start-calc-type="target.workStartCalcType"
        />
        <YTooltip
          v-if="canEditTarget(target)"
          class="operation-path-start-time__calendar-tooltip"
          position="top-center"
          :hint="
            canUpdate
              ? 'Изменить или сбросить начало работ'
              : PRODUCTION_TASK_START_TIME_UPDATE_POLICY.reason
          "
        >
          <YButton
            class="operation-path-start-time__calendar"
            data-testid="OperationPathStartTime-Edit"
            data-tour-id="OperationPathStartTimeControl-Edit"
            :aria-label="`Изменить или сбросить начало работ${target.label ? `: ${target.label}` : ''}`"
            :disabled="!canUpdate || submitting"
            :size="SizesEnum.little"
            :type="ButtonTypeEnum.ghost"
            @click="openEditor(target)"
          >
            <ManualStartTimeCalendarIcon />
          </YButton>
        </YTooltip>
      </div>
    </div>

    <Teleport to="body">
      <ManualStartTimeModal
        use-work-calendar
        :initial-additional-hours="initialAdditionalHours"
        :is-manual-start-time="selectedTarget?.isManualStartTime ?? false"
        :open="Boolean(selectedTarget)"
        :start-time="selectedTarget?.startTime ?? null"
        :submitting="submitting"
        @unmount-close="closeEditor"
        @unmount-submit="submitStartTime"
      />
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  Button as YButton,
  ButtonTypeEnum,
  SizesEnum,
  Tooltip as YTooltip
} from '@pksep/yui';
import { isClientError } from '@pksep/reqi';
import useProductionTask from '@/api/production-task';
import { usePermissionsStore } from '@/stores/permissions';
import { PRODUCTION_TASK_START_TIME_UPDATE_POLICY } from '@/utils/permissions/permission-policies';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { showMessage } from '@/utils';
import ManualStartTimeModal from './ManualStartTimeModal.vue';
import { getManualStartTimeAdditionalHours } from '@/utils/date/get-manual-start-time-editor-value';
import ManualStartTimeCalendarIcon from './ManualStartTimeCalendarIcon.vue';
import WorkStartCalcTypeIcon from './WorkStartCalcTypeIcon.vue';
import type {
  IOperationPathStartTimeControlEmit,
  IOperationPathStartTimeControlProps,
  IOperationPathStartTimeTarget
} from './interface/operation-path-start-time';

const props = defineProps<IOperationPathStartTimeControlProps>();
const emit = defineEmits<IOperationPathStartTimeControlEmit>();
const permissionsStore = usePermissionsStore();
const { fetchSetOperationPositionStartTime } = useProductionTask();
const selectedTarget = ref<IOperationPathStartTimeTarget | null>(null);
const submitting = ref(false);

/** Предлагает компенсировать только отрицательную просрочку выбранной операции или доли. */
const initialAdditionalHours = computed((): number | undefined => {
  // Для операции и выбранной доли используем те же сотые часа, что на страницах ПЗ.
  return getManualStartTimeAdditionalHours(
    selectedTarget.value?.workStartReadinessDelay
  );
});

/** Применяет ту же политику доступа, что и страницы ПЗ по пользователю и оборудованию. */
const canUpdate = computed((): boolean =>
  permissionsStore.canRequirement(PRODUCTION_TASK_START_TIME_UPDATE_POLICY)
);

/** Адресует начало назначению даже после отмены разделения, скрывая оформление единственной доли. */
const targets = computed((): IOperationPathStartTimeTarget[] => {
  // Сохраняем все доли: завершённые остаются видимыми, но недоступными для записи.
  if (props.operation.startTimeAssignments?.length) {
    const isSplit = props.operation.startTimeAssignments.length > 1;

    return props.operation.startTimeAssignments.map((assignment, index) => ({
      assignmentId: assignment.id,
      workStartCalcType:
        assignment.workStartCalcType ?? props.operation.workStartCalcType,
      startTime: assignment.startTime,
      calculatedStartTime: assignment.calculatedStartTime,
      workStartReadinessDelay: assignment.workStartReadinessDelay,
      isManualStartTime: assignment.isManualStartTime,
      isRelevant: assignment.isRelevant,
      label: isSplit
        ? [
            `Часть ${index + 1}: ${assignment.quantity} шт.`,
            assignment.userLogin,
            assignment.equipmentName
          ]
            .filter(Boolean)
            .join(' · ')
        : ''
    }));
  }

  // Без позиции показываем только индикатор типа расчёта, без календаря.
  return [
    {
      assignmentId: props.assignmentId ?? null,
      workStartCalcType: props.operation.workStartCalcType,
      startTime: props.operation.startTime ?? null,
      calculatedStartTime: props.operation.calculatedStartTime,
      workStartReadinessDelay: props.operation.workStartReadinessDelay,
      isManualStartTime: Boolean(props.operation.isManualStartTime),
      isRelevant: Boolean(props.operation.isRelevance),
      label: ''
    }
  ];
});

/** Ручное начало доступно существующей актуальной позиции или её доле любого типа. */
const canEditTarget = (target: IOperationPathStartTimeTarget): boolean => {
  // Тип расчёта не меняем при закреплении ручной даты.
  return (
    Boolean(props.operation.operationPositionId) &&
    Boolean(props.operation.isRelevance) &&
    target.isRelevant
  );
};

/** Открывает существующий календарь для точного адресата строки. */
const openEditor = (target: IOperationPathStartTimeTarget): void => {
  // Проверка в обработчике защищает и программный вызов, и изменение прав.
  if (!canUpdate.value || !canEditTarget(target) || submitting.value) return;

  selectedTarget.value = { ...target };
};

/** Закрывает календарь без изменения даты. */
const closeEditor = (): void => {
  // Во время записи сохраняем адресата до завершения единственного запроса.
  if (submitting.value) return;

  selectedTarget.value = null;
};

/** Сохраняет или сбрасывает дату через канонический endpoint с пересчётом очереди. */
const submitStartTime = async (
  time: Date | null,
  additionalMinutes?: number
): Promise<void> => {
  const target = selectedTarget.value;
  const operationPositionId = props.operation.operationPositionId;

  // Не отправляем повторный запрос и не записываем дату после смены контекста.
  if (
    !target ||
    !operationPositionId ||
    submitting.value ||
    !canUpdate.value ||
    !canEditTarget(target)
  )
    return;

  submitting.value = true;

  try {
    await fetchSetOperationPositionStartTime({
      operationPositionId,
      ...(target.assignmentId ? { assignmentId: target.assignmentId } : {}),
      time,
      ...(additionalMinutes ? { additionalMinutes } : {})
    });

    // Родитель перечитает обогащённый путь и открытую таблицу остальных операций.
    selectedTarget.value = null;
    emit('unmount-refresh');
  } catch (error) {
    // Ошибка не закрывает календарь: выбранную дату можно исправить или повторить.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    submitting.value = false;
  }
};

watch(
  () => props.operation,
  (): void => {
    // При переключении ПЗ календарь предыдущей позиции больше не должен оставаться открытым.
    selectedTarget.value = null;
  }
);
</script>

<style scoped>
.operation-path-start-time__target,
.operation-path-start-time__actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.operation-path-start-time__target {
  flex-wrap: wrap;
}

/* У долей собственные углы для индикатора и календаря, как у отдельной ячейки ПЗ. */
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

/* Обычная операция использует углы родительской ячейки, а доля — своего блока. */
.operation-path-start-time__calendar-tooltip {
  position: absolute;
  right: 4px;
  bottom: 4px;
  display: flex;
}

button.operation-path-start-time__calendar {
  min-width: 24px;
  min-height: 24px;
  padding: 3px;
  color: var(--text-brand);
}
</style>
