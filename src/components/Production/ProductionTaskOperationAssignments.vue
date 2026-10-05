<template>
  <div
    class="production-task-operation-assignments"
    :class="{ 'production-task-operation-assignments--compact': compact }"
  >
    <div
      v-for="row in rows"
      :key="row.operation.id"
      class="production-task-operation-assignments__row"
    >
      <div>{{ row.label }} — {{ row.operation.operation?.full_name }}</div>
      <div v-if="row.operation.assignments?.length">
        <div
          v-for="assignment in row.operation.assignments"
          :key="assignment.id"
          class="production-task-operation-assignments__share"
        >
          {{ getUserName(assignment.user_id, row)
          }}<template v-if="assignment.equipment_id">
            / оборудование №{{ assignment.equipment_id }}</template
          >: {{ assignment.count_created }} / {{ assignment.quantity }} шт.
        </div>
      </div>
      <YButton
        v-if="selectedOperationId !== row.operation.id"
        type="outline"
        :disabled="disabled || !row.operation.is_relevance"
        @click="selectOperation(row.operation.id)"
      >
        Разделить операцию
      </YButton>
      <div v-else class="production-task-operation-assignments__form">
        <span
          v-if="!sourceResourceAssigned"
          class="production-task-operation-assignments__hint"
        >
          Перед разделением назначьте исходного сотрудника и оборудование для
          металлообработки.
        </span>
        <YBaseFilter
          v-if="row.operation.assignments?.length"
          default-option="Исходное назначение"
          :model-value="sourceAssignmentId || ''"
          :options="sourceOptions"
          @change="sourceAssignmentId = Number($event)"
        />
        <YInputNumber
          v-model="quantity"
          class="minor"
          size="small"
          is-integer
          :max="Math.max(1, maxTransferQuantity)"
          :min="1"
        />
        <YBaseFilter
          default-option="Новый сотрудник"
          is-search
          :model-value="userId || ''"
          :options="userOptions"
          @change="userId = Number($event)"
        />
        <span
          v-if="!userOptions.some(option => !option.disabled)"
          class="production-task-operation-assignments__hint"
        >
          Нет другого сотрудника, закреплённого за этим типом операции.
        </span>
        <YBaseFilter
          v-if="task.working_type === StockOrderType.metall"
          default-option="Новое оборудование"
          is-search
          :model-value="equipmentId || ''"
          :options="equipmentOptions"
          @change="equipmentId = Number($event)"
          @unmount-pagination="paginateEquipment(typeOperationId)"
        />
        <YButton :disabled="!canSubmit || saving" @click="submitSplit">
          Назначить {{ quantity }} шт.
        </YButton>
        <YButton type="outline" @click="selectedOperationId = null">
          Отмена
        </YButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import useProductionTask from '@/api/production-task';
import type { IOperationAssignmentRow } from '@/components/Production/interface/operation-assignment-split';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import { showMessage } from '@/utils';
import { PARALLEL_ASSIGNMENTS_ENABLED } from '@/utils/production-task-parallel-assignments';
import { isClientError } from '@pksep/reqi';
import {
  StockOrderType,
  type ProductionTaskWithSubtasksZodType
} from '@pksep/zod-shared';
import { computed, onMounted, ref, watch } from 'vue';

const props = defineProps<{
  task: ProductionTaskWithSubtasksZodType;
  disabled?: boolean;
  operationPositionId?: number | null;
  openOnMount?: boolean;
  compact?: boolean;
}>();
const emit = defineEmits<{ (e: 'updated'): void }>();
const { fetchSplitOperationPosition } = useProductionTask();
const {
  loadEquipmentForFilter,
  paginate: paginateEquipment,
  state: equipmentState
} = useEquipemntesFilter();

const selectedOperationId = ref<number | null>(null);
const sourceAssignmentId = ref<number | null>(null);
const quantity = ref(1);
const userId = ref<number | null>(null);
const equipmentId = ref<number | null>(null);
const saving = ref(false);

/** Возвращает только сохранённые операции открытого ПЗ. */
const rows = computed<IOperationAssignmentRow[]>(() =>
  props.task.production_operation_pos.flatMap(position => {
    const workingPosition = props.task.workingPosition.find(
      item => item.id === (position.ass_id || position.metall_id)
    );
    const entity =
      workingPosition?.product ||
      workingPosition?.cbed ||
      workingPosition?.detal;
    const label = entity?.name || `Позиция №${position.id}`;

    return (position.operation_positions || [])
      .filter(
        operation =>
          !props.operationPositionId ||
          operation.id === props.operationPositionId
      )
      .map(operation => ({
        operation,
        position,
        label
      }));
  })
);

/** Находит выбранную операцию в актуальных данных карточки. */
const selectedRow = computed<IOperationAssignmentRow | undefined>(() =>
  rows.value.find(row => row.operation.id === selectedOperationId.value)
);

/** Возвращает идентификатор типа операции для штатного фильтра станков. */
const typeOperationId = computed<number | undefined>(
  () => selectedRow.value?.operation.operation?.tOperationId
);

/** Показывает выбор исходной доли с её фактическим остатком. */
const sourceOptions = computed(() =>
  (selectedRow.value?.operation.assignments || []).map(assignment => ({
    key: String(assignment.id),
    value: `${getUserName(assignment.user_id, selectedRow.value)}: ${assignment.count_created} / ${assignment.quantity} шт.`,
    disabled: !assignment.is_relevance
  }))
);

/** Определяет доступное для переноса количество без выполненных изделий. */
const maxTransferQuantity = computed<number>(() => {
  const row = selectedRow.value;
  if (!row) return 0;

  const assignment = row.operation.assignments?.find(
    item => item.id === sourceAssignmentId.value
  );
  const sourceQuantity = assignment?.quantity ?? row.position.quantity;
  const completed = assignment?.count_created ?? row.operation.count_created;

  return Math.max(0, sourceQuantity - Math.max(1, completed));
});

/** Не допускает создание доли без ответственного у исходного назначения. */
const sourceResourceAssigned = computed<boolean>(() => {
  const row = selectedRow.value;
  const source =
    row?.operation.assignments?.find(
      assignment => assignment.id === sourceAssignmentId.value
    ) ?? row?.operation;

  return Boolean(
    source?.user_id &&
      (props.task.working_type !== StockOrderType.metall || source.equipment_id)
  );
});

/** Показывает разрешённых для типа операции сотрудников без повтора в одной операции. */
const userOptions = computed(() => {
  const row = selectedRow.value;
  const qualifiedUsers = row?.operation.operation?.typeOperation?.users || [];
  const assignedIds = new Set(
    props.task.working_type === StockOrderType.ass
      ? row?.operation.assignments?.length
        ? row.operation.assignments.map(assignment => assignment.user_id)
        : [row?.operation.user_id]
      : []
  );

  return qualifiedUsers.map(user => ({
    key: String(user.id),
    value: user.login,
    disabled: assignedIds.has(user.id)
  }));
});

/** Блокирует оборудование, уже занятое этой позицией ПЗ. */
const equipmentOptions = computed(() => {
  const position = selectedRow.value?.position;
  const usedIds = new Set(
    (position?.operation_positions || [])
      .filter(operation => !operation.ban)
      .flatMap(operation => {
        return operation.assignments?.length
          ? operation.assignments
              .filter(assignment => !assignment.ban)
              .map(assignment => assignment.equipment_id)
          : [operation.equipment_id];
      })
  );

  return (
    equipmentState.optionsByTypeOperationId[typeOperationId.value || 0] || []
  ).map(option => ({
    ...option,
    disabled: option.disabled || usedIds.has(Number(option.key))
  }));
});

/** Проверяет форму перед отправкой того же контракта, что проверяет сервер. */
const canSubmit = computed<boolean>(() =>
  Boolean(
    PARALLEL_ASSIGNMENTS_ENABLED &&
      !props.disabled &&
      sourceResourceAssigned.value &&
      selectedRow.value?.operation.is_relevance &&
      (!selectedRow.value?.operation.assignments?.length ||
        selectedRow.value.operation.assignments.some(
          assignment =>
            assignment.id === sourceAssignmentId.value &&
            assignment.is_relevance
        )) &&
      userId.value &&
      userOptions.value.some(
        option => Number(option.key) === userId.value && !option.disabled
      ) &&
      (props.task.working_type !== StockOrderType.metall ||
        equipmentOptions.value.some(
          option => Number(option.key) === equipmentId.value && !option.disabled
        )) &&
      Number.isInteger(quantity.value) &&
      quantity.value >= 1 &&
      quantity.value <= maxTransferQuantity.value
  )
);

/** Возвращает имя назначенного сотрудника из связи типа операции. */
function getUserName(id: number, row?: IOperationAssignmentRow): string {
  return (
    row?.operation.operation?.typeOperation?.users?.find(user => user.id === id)
      ?.login || `Сотрудник №${id}`
  );
}

/** Открывает форму и загружает штатный список оборудования. */
async function selectOperation(operationPositionId: number): Promise<void> {
  selectedOperationId.value = operationPositionId;
  sourceAssignmentId.value =
    selectedRow.value?.operation.assignments?.find(item => item.is_relevance)
      ?.id || null;
  quantity.value = 1;
  userId.value = null;
  equipmentId.value = null;

  if (
    props.task.working_type === StockOrderType.metall &&
    typeOperationId.value
  ) {
    await loadEquipmentForFilter(typeOperationId.value);
  }
}

/** Сохраняет долю и сообщает карточке о необходимости перечитать ПЗ. */
async function submitSplit(): Promise<void> {
  if (!canSubmit.value || !selectedOperationId.value || !userId.value) return;

  saving.value = true;

  try {
    await fetchSplitOperationPosition(selectedOperationId.value, {
      ...(sourceAssignmentId.value
        ? { sourceAssignmentId: sourceAssignmentId.value }
        : {}),
      userId: userId.value,
      equipmentId: equipmentId.value,
      quantity: quantity.value
    });
    selectedOperationId.value = null;
    emit('updated');
    showMessage('', 'Операция разделена', 's');
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    saving.value = false;
  }
}

watch(
  () => props.task,
  () => {
    selectedOperationId.value = null;
  }
);

onMounted(() => {
  // Производственный путь открывает форму сразу для выбранной операции.
  if (props.openOnMount && props.operationPositionId) {
    void selectOperation(props.operationPositionId);
  }
});
</script>

<style scoped>
.production-task-operation-assignments__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
}

.production-task-operation-assignments__share {
  font-size: 12px;
}

.production-task-operation-assignments__hint {
  width: 100%;
  font-size: 12px;
  color: var(--text-secondary);
}

.production-task-operation-assignments__form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.production-task-operation-assignments--compact
  .production-task-operation-assignments__row {
  flex-direction: column;
  align-items: flex-start;
}

.production-task-operation-assignments--compact
  .production-task-operation-assignments__form {
  width: min(100%, 620px);
}
</style>
