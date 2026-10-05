<template>
  <ModalRight
    class="modal-split-operation-dialog"
    data-testid="ModalSplitProductionTaskOperation"
    width="min(905px, 100vw)"
    display-close-btn
    open
    @unmount-close="closeModal"
  >
    <template #title>Разделить операцию</template>

    <div class="modal-split-operation">
      <h3 class="modal-split-operation__entity">{{ entity?.name }}</h3>
      <p class="modal-split-operation__context">
        {{ entity?.designation }} · Количество в ПЗ:
        {{ position?.quantity }} шт.
      </p>

      <label class="modal-split-operation__field">
        <span>Операция</span>
        <YBaseFilter
          default-option="Выберите операцию"
          is-search
          :disabled="saving || disabled"
          :model-value="selectedOperationId ? String(selectedOperationId) : ''"
          :options="operationOptions"
          @change="selectOperation"
        />
      </label>

      <ProductionTaskOperationAssignments
        v-if="selectedOperationId"
        :key="selectedOperationId"
        modal-form
        open-on-mount
        :disabled="disabled"
        :operation-position-id="selectedOperationId"
        :task="task"
        @cancel="closeModal"
        @saving-change="saving = $event"
        @updated="emit('updated')"
      />
      <p v-else class="modal-split-operation__context">
        Выберите одну операцию этой сущности для распределения количества.
      </p>
    </div>
  </ModalRight>
</template>

<script setup lang="ts">
import ProductionTaskOperationAssignments from '@/components/Production/ProductionTaskOperationAssignments.vue';
import type {
  IModalSplitOperationEmit,
  IModalSplitOperationProps
} from '@/components/Production/interface/operation-assignment-split';
import ModalRight from '@/UI/ModalRight.vue';
import { computed, ref } from 'vue';

const props = defineProps<IModalSplitOperationProps>();
const emit = defineEmits<IModalSplitOperationEmit>();
const saving = ref(false);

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

/** Сохраняет порядок операций позиции и запрещает выбирать закрытые и архивные. */
const operationOptions = computed(() =>
  (position.value?.operation_positions || []).map((operation, index) => ({
    key: String(operation.id),
    value: `${index + 1}. ${operation.operation?.full_name || 'Операция'}`,
    disabled: !operation.is_relevance || operation.ban
  }))
);

// Единственную доступную операцию открываем сразу; при нескольких пользователь выбирает сам.
const availableOperations = operationOptions.value.filter(
  option => !option.disabled
);
const selectedOperationId = ref<number | null>(
  availableOperations.length === 1 ? Number(availableOperations[0].key) : null
);

/** Переключает форму только на разрешённую операцию текущей сущности. */
function selectOperation(value: string | number): void {
  if (saving.value || props.disabled) return;

  // Проверка защищает контекст формы также при очистке фильтра.
  selectedOperationId.value = operationOptions.value.some(
    option => option.key === String(value) && !option.disabled
  )
    ? Number(value)
    : null;
}

/** Сохраняет открытый контекст до окончания запроса разделения. */
function closeModal(): void {
  if (saving.value) return;

  emit('unmount-close');
}
</script>

<style scoped>
dialog.modal-split-operation-dialog {
  width: min(905px, 100vw);
  max-width: 100vw;
  overflow-x: hidden;
}

.modal-split-operation-dialog :deep(.modal-yui-kit__modal-content) {
  max-width: 100%;
}

.modal-split-operation {
  display: grid;
  gap: 20px;
}

.modal-split-operation__entity,
.modal-split-operation__context {
  margin: 0;
}

.modal-split-operation__context {
  color: var(--text-secondary);
}

.modal-split-operation__field {
  display: grid;
  gap: 8px;
}
</style>
