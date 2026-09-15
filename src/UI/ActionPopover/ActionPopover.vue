<template>
  <YPopover
    :data-testid="props.dataTestid"
    :is-show="props.isShow"
    :options="availableOptions"
    :tooltip="props.tooltip"
    @close="emit('close')"
  >
    <div
      v-if="props.options.length"
      class="action-popover__options"
      role="menu"
      :data-testid="`${props.dataTestid}-Options`"
    >
      <YTooltip
        v-for="(option, index) in availableOptions"
        :key="`${option.value}-${index}`"
        class="action-popover__option-wrapper"
        position="left-center"
        :data-testid="`${props.dataTestid}-Item${index}-Tooltip`"
        :hint="option.disabledReason || ''"
        :is-can-show="Boolean(option.disabled && option.disabledReason)"
      >
        <button
          class="action-popover__option"
          role="menuitem"
          type="button"
          :aria-label="getOptionAriaLabel(option)"
          :data-testid="`${props.dataTestid}-Item${index}`"
          :disabled="option.disabled"
          :style="option.style"
          @click.stop="handleOptionClick(option)"
        >
          {{ option.value }}
        </button>
      </YTooltip>
    </div>
  </YPopover>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { PERMISSION_DENIED_ACTION_REASON } from '@/utils/permissions/permission-messages';
import type { ITableItemPopoverOption } from '@/UI/interfaces/interfaces';
import type {
  IActionPopoverEmit,
  IActionPopoverProps
} from '@/UI/ActionPopover/interface';

defineOptions({ name: 'ActionPopover' });

const props = withDefaults(defineProps<IActionPopoverProps>(), {
  dataTestid: 'ActionPopover',
  isShow: false,
  tooltip: ''
});
const emit = defineEmits<IActionPopoverEmit>();
const permissionsStore = usePermissionsStore();

/** Применяет права к пунктам, сохраняя прежние бизнес-причины блокировки. */
const availableOptions = computed<ITableItemPopoverOption[]>(() =>
  props.options.map(option => {
    // Политика пересчитывается при обновлении прав без перезагрузки страницы.
    const forbidden = !permissionsStore.canRequirement(option.permission);
    return {
      ...option,
      disabled: option.disabled || forbidden,
      disabledReason: forbidden
        ? option.permission?.reason || PERMISSION_DENIED_ACTION_REASON
        : option.disabledReason
    };
  })
);

/**
 * Возвращает доступное скринридеру описание действия и причины блокировки.
 * @param option - Пункт меню действий.
 * @returns Подпись пункта с причиной недоступности при её наличии.
 */
const getOptionAriaLabel = (option: ITableItemPopoverOption): string => {
  // Для активного действия достаточно его штатного названия.
  if (!option.disabled || !option.disabledReason) return option.value;

  // Причина блокировки остаётся доступной без визуального изменения текста.
  return `${option.value}. ${option.disabledReason}`;
};

/**
 * Выполняет доступное действие и закрывает управляемое родителем меню.
 * @param option - Выбранный пункт меню.
 */
const handleOptionClick = (option: ITableItemPopoverOption): void => {
  // Дополнительная защита исключает запуск disabled-действия из кода.
  if (option.disabled || !permissionsStore.canRequirement(option.permission))
    return;

  // Сохраняем штатный обработчик конкретного пункта.
  option.function();

  // Синхронизируем состояние внешнего usePopover после выбора.
  emit('close');
};
</script>

<style scoped>
.action-popover__options {
  display: grid;
  gap: 5px;
  padding: 5px;
  font-size: 14px;
  box-shadow: 0 0 22px rgb(0 0 0 / 7%);
}

.action-popover__option-wrapper {
  width: 100%;
}

.action-popover__option {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 5px;
  border: 0;
  border-radius: 5px;
  color: inherit;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.action-popover__option:hover:not(:disabled) {
  background-color: var(--action-secondary-hover-bg);
}

.action-popover__option:active:not(:disabled) {
  background-color: var(--action-secondary-pressed-bg);
}

.action-popover__option:disabled {
  color: var(--text-disabled);
  cursor: not-allowed;
}
</style>
