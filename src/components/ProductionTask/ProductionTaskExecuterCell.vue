<template>
  <TableTd class="production-task-executer-cell">
    <Tooltip
      class="production-task-executer-cell__split no-print"
      position="top-center"
      :aria-label="props.splitDisabledReason || props.splitLabel"
      :class="{
        'production-task-executer-cell__split_disabled':
          props.splitDisabledReason
      }"
      :hint="props.splitDisabledReason || props.splitLabel"
      :is-show="isHintFocused"
      :tabindex="props.splitDisabledReason ? 0 : undefined"
      @blur="isHintFocused = false"
      @click.stop
      @focus="isHintFocused = true"
      @mousedown.stop
    >
      <button
        class="production-task-executer-cell__button"
        data-tour-id="ProductionTaskExecuterCell-Split"
        type="button"
        :aria-label="
          props.splitDisabledReason
            ? `${props.splitLabel}. ${props.splitDisabledReason}`
            : props.splitLabel
        "
        :disabled="Boolean(props.splitDisabledReason)"
        @click.stop="handleSplit"
        @mousedown.stop
      >
        <Icon
          aria-hidden="true"
          :height="16"
          :name="IconNameEnum.plus"
          :width="16"
        />
      </button>
    </Tooltip>
    <slot />
  </TableTd>
</template>

<script setup lang="ts">
import { Icon, IconNameEnum, TableTd, Tooltip } from '@pksep/yui';
import { ref } from 'vue';
import type {
  IProductionTaskExecuterCellEmit,
  IProductionTaskExecuterCellProps
} from './interface/executer-cell';

const props = withDefaults(defineProps<IProductionTaskExecuterCellProps>(), {
  splitLabel: 'Разделить ПЗ'
});
const emit = defineEmits<IProductionTaskExecuterCellEmit>();
const isHintFocused = ref(false);

/** Открывает штатное разделение, сохраняя ограничения исходного меню. */
const handleSplit = (): void => {
  // Не запускаем недоступное действие даже при программном вызове.
  if (props.splitDisabledReason) return;

  // Родитель использует тот же сценарий разделения выбранной позиции.
  emit('split');
};
</script>

<style scoped>
.production-task-executer-cell {
  position: relative;
}

.production-task-executer-cell .production-task-executer-cell__split {
  position: absolute;
  top: 2px;
  right: 2px;
}

.production-task-executer-cell__button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 2px;
  border: 0;
  border-radius: 4px;
  color: var(--text-brand);
  background: transparent;
  cursor: pointer;
}

.production-task-executer-cell__button:hover:not(:disabled),
.production-task-executer-cell__button:focus-visible {
  background: var(--surface-overlay);
}

.production-task-executer-cell__button:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 1px;
}

.production-task-executer-cell__button:disabled {
  opacity: 0.4;
  /* Наведение принимает Tooltip: disabled-кнопка не перехватывает мышь. */
  pointer-events: none;
}

.production-task-executer-cell__split_disabled {
  cursor: not-allowed;
}

.production-task-executer-cell__split_disabled:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 1px;
  border-radius: 4px;
}

@media print {
  .production-task-executer-cell__split {
    display: none;
  }
}
</style>
