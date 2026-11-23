<template>
  <ModalRight
    class="modal-split-operation-dialog"
    data-testid="ModalSplitProductionTaskOperation"
    width="min(650px, 100vw)"
    display-close-btn
    :open="isOpen"
    @unmount-close="closeModal"
  >
    <template #title
      ><span class="modal-split-operation__title"
        >Разделить операцию<YTooltip
          hint="Укажите исполнителя и количество. Передача всего количества меняет исполнителя без разделения; меньшего — создаёт часть. Изменения применяются кнопкой «Сохранить»."
          position="bottom-right"
          ><YIcon name="support" :height="18" :width="18" /></YTooltip></span
    ></template>

    <div class="modal-split-operation">
      <div class="modal-split-operation__details">
        <div>
          <span class="modal-split-operation__label">Наименование:</span
          ><span>{{ entity?.name }}</span
          ><YCopyIcon :content="entity?.name || ''" />
        </div>
        <div>
          <span class="modal-split-operation__label">Обозначение:</span
          ><span>{{ entity?.designation }}</span
          ><YCopyIcon :content="entity?.designation || ''" />
        </div>
        <div>
          <span class="modal-split-operation__label">Заказанное кол-во:</span
          ><span>{{ position?.quantity }} шт</span>
        </div>
      </div>

      <div class="modal-split-operation__field">
        <span>Операция</span>
        <YBaseFilter
          class="modal-split-operation__filter"
          default-option="Не выбрана"
          title="Операция:"
          is-search
          :class="{ 'modal-split-operation__filter--locked': hasDrafts }"
          :disabled="saving || disabled || hasDrafts"
          :model-value="selectedOperationId ? String(selectedOperationId) : ''"
          :options="operationOptions"
          @change="selectOperation"
        />
      </div>

      <ProductionTaskOperationAssignments
        v-if="selectedOperationId !== null"
        :key="selectedOperationId"
        ref="assignmentsForm"
        modal-form
        open-on-mount
        :disabled="disabled"
        :operation-position-id="selectedOperationId"
        :production-operation-pos-id="productionOperationPosId"
        :task="task"
        @cancel="closeModal"
        @draft-change="hasDrafts = $event"
        @saving-change="saving = $event"
        @submit-ready="submitReady = $event"
        @updated="handleSplitCompleted"
      />
    </div>
    <template #bottom>
      <div class="modal-split-operation__actions">
        <YButton
          v-if="allowTaskSplit"
          type="outline"
          :disabled="saving || disabled || hasDrafts"
          @click="emit('unmount-split-task')"
          >Разделить ПЗ</YButton
        >
        <YButton type="outline" :disabled="saving" @click="closeModal"
          >Отменить</YButton
        >
        <YButton
          data-testid="OperationSplit-Save"
          :disabled="!submitReady || saving"
          @click="saveSplit"
          >Сохранить</YButton
        >
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import ProductionTaskOperationAssignments from '@/components/Production/ProductionTaskOperationAssignments.vue';
import type {
  IModalSplitOperationEmit,
  IOperationAssignmentsFormHandle,
  IOperationAssignmentRow,
  IModalSplitOperationProps
} from '@/components/Production/interface/operation-assignment-split';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, ref } from 'vue';

const props = defineProps<IModalSplitOperationProps>();
const emit = defineEmits<IModalSplitOperationEmit>();
const saving = ref(false);
const isOpen = ref(true);
const assignmentsForm = ref<IOperationAssignmentsFormHandle | null>(null);
const submitReady = ref(false);
const hasDrafts = ref(false);

/** Ограничивает форму позицией, из меню которой её открыли. */
const position = computed(() =>
  props.task.production_operation_pos.find(
    item => item.id === props.productionOperationPosId
  )
);

/** Показывает название и обозначение той же сущности, что в карточке ПЗ. */
const entity = computed(() => {
  const workingPosition = props.task.workingPosition.find(
    item => item.id === (position.value?.ass_id || position.value?.metall_id)
  );

  return (
    workingPosition?.product || workingPosition?.cbed || workingPosition?.detal
  );
});

/** Сохраняет порядок техпроцесса независимо от выполнения и очереди ресурсов. */
const operationOptions = computed(() => {
  const operations: IOperationAssignmentRow['operation'][] =
    position.value?.operation_positions || [];
  const technicalOrder = new Map(
    (entity.value?.techProcesses?.operations || []).map(operation => [
      operation.id,
      operation.idx
    ])
  );

  // idx позиции — место в очереди ресурса; исходный порядок задаёт операция техпроцесса.
  return operations
    .slice()
    .sort((left, right) => {
      const leftIndex =
        (left.operation_id == null
          ? undefined
          : technicalOrder.get(left.operation_id)) ??
        left.operation?.idx ??
        Number.MAX_SAFE_INTEGER;
      const rightIndex =
        (right.operation_id == null
          ? undefined
          : technicalOrder.get(right.operation_id)) ??
        right.operation?.idx ??
        Number.MAX_SAFE_INTEGER;

      return leftIndex - rightIndex;
    })
    .map((operation, index) => ({
      key: String(operation.id),
      value: `${index + 1}. ${operation.operation?.full_name || 'Операция'}`,
      // Закрытые разделённые операции доступны для удаления дополнительных долей.
      disabled:
        operation.ban ||
        (!operation.is_relevance &&
          (operation.assignments?.filter(assignment => !assignment.ban)
            .length || 0) < 2)
    }));
});

// Из очереди ПЗ выбираем текущую операцию; в карточке сущности сохраняем ручной выбор.
const selectedOperationId = ref<number | null>(
  operationOptions.value.some(
    option =>
      option.key === String(props.initialOperationPositionId) &&
      !option.disabled
  )
    ? props.initialOperationPositionId
    : null
);

/** Переключает форму только на разрешённую операцию текущей сущности. */
function selectOperation(value: string | number): void {
  if (saving.value || props.disabled || hasDrafts.value) return;

  // Проверка защищает контекст формы также при очистке фильтра.
  const nextOperationId = operationOptions.value.some(
    option => option.key === String(value) && !option.disabled
  )
    ? Number(value)
    : null;

  if (nextOperationId === selectedOperationId.value) return;

  // Новая форма сама сообщит о готовности; прежняя не разрешает сохранить пустой выбор.
  submitReady.value = false;
  selectedOperationId.value = nextOperationId;
}

/** Сохраняет выбранный способ передачи через общую форму назначений. */
async function saveSplit(): Promise<void> {
  if (saving.value || !submitReady.value) return;

  await assignmentsForm.value?.save();
}

/** Сохраняет открытый контекст до окончания запроса разделения. */
function closeModal(): void {
  if (saving.value) return;

  isOpen.value = false;
  emit('unmount-close');
}

/** Закрывает сохранённую форму и запускает обновление карточки отдельным событием. */
function handleSplitCompleted(): void {
  // Успех POST завершает сценарий независимо от времени загрузки родительской карточки.
  saving.value = false;
  isOpen.value = false;
  emit('unmount-close');
  emit('unmount-split-completed');
}
</script>

<style scoped>
dialog.modal-split-operation-dialog {
  width: min(650px, 100vw);
  max-width: 100vw;
  grid-template-rows: minmax(0, 1fr);
  overflow-x: hidden;
}
.modal-split-operation-dialog :deep(.modal-yui-kit__modal-content) {
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  min-width: 0;
  min-height: 0;
}
.modal-split-operation-dialog :deep(.modal-right__title) {
  --base-title-font-size: 20px;
}
.modal-split-operation-dialog :deep(.base-title__title) {
  font-weight: 700;
}
.modal-split-operation-dialog :deep(.modal-right__main) {
  gap: 15px;
  padding-bottom: 0;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}
.modal-split-operation-dialog :deep(.modal-right__bottom) {
  flex-shrink: 0;
}
.modal-split-operation-dialog :deep(.modal-right__button) {
  width: 30px;
  min-height: 30px;
  height: 30px;
  padding: 0;
}
.modal-split-operation__title {
  display: flex;
  align-items: center;
  gap: 5px;
}
.modal-split-operation__title :deep(svg) {
  color: var(--text-brand);
}
.modal-split-operation {
  display: flex;
  flex-direction: column;
  gap: 15px;
  font-size: 18px;
}
.modal-split-operation__details {
  display: flex;
  flex-direction: column;
  gap: 15px;
  line-height: 24px;
}
.modal-split-operation__details > div {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.modal-split-operation__label {
  color: var(--text-brand);
  flex-shrink: 0;
}
.modal-split-operation__field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
}
.modal-split-operation__filter {
  max-width: 100%;
  --filter-padding: 11px 10px;
}
.modal-split-operation__filter--locked :deep(.filter__header) {
  background-color: var(--surface-overlay);
  color: var(--text-secondary);
}
.modal-split-operation__filter--locked :deep(.badges-text) {
  color: var(--tag-blue-text);
  background-color: var(--tag-blue-bg);
}
.modal-split-operation__actions {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
}
@media (max-width: 480px) {
  .modal-split-operation-dialog {
    --modal-right-horizontal-padding: 20px;
  }
}
</style>
