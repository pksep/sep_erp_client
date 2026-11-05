<template>
  <span ref="wrapper" class="task-duration-picker">
    <YPopover :is-show="isOpen" @close="close">
      <template #trigger>
        <YButton
          class="task-duration-picker__trigger"
          size="small"
          type="outline"
          :aria-expanded="isOpen"
          :aria-label="`Норма времени: ${props.modelValue ?? 0} мин. Изменить часы и минуты`"
          :data-testid="props.dataTestid"
          :disabled="props.disabled"
          @click.stop="open"
          >{{ props.modelValue ?? 0 }}</YButton
        >
      </template>

      <form
        ref="panel"
        aria-label="Норма времени"
        class="task-duration-picker__panel"
        role="dialog"
        :data-testid="`${props.dataTestid}-Panel`"
        @click.stop
        @keydown.esc.stop.prevent="closeAndFocus"
        @submit.prevent="save"
      >
        <div class="task-duration-picker__fields">
          <label class="task-duration-picker__field">
            <YInputNumber
              v-model="hours"
              class="minor task-duration-picker__number"
              input-message=""
              is-integer
              zero-pad
              :data-testid="`${props.dataTestid}-Hours`"
              :disabled="props.disabled"
              :max="Math.floor(MAX_TASK_DURATION_MINUTES / 60)"
              :min="0"
            />
            <span>Часы</span>
          </label>
          <span aria-hidden="true" class="task-duration-picker__separator"
            >:</span
          >
          <label class="task-duration-picker__field">
            <YInputNumber
              v-model="minutes"
              class="minor task-duration-picker__number"
              input-message=""
              is-integer
              zero-pad
              :data-testid="`${props.dataTestid}-Minutes`"
              :disabled="props.disabled"
              :max="59"
              :min="0"
            />
            <span>Минуты</span>
          </label>
        </div>
        <div class="task-duration-picker__actions">
          <YButton size="small" type="outline" @click.prevent="closeAndFocus"
            >Отменить</YButton
          >
          <YButton
            size="small"
            type="primary"
            :data-testid="`${props.dataTestid}-Apply`"
            :disabled="props.disabled || totalMinutes === null"
            @click.prevent="save"
            >Сохранить</YButton
          >
        </div>
      </form>
    </YPopover>
  </span>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { ITaskDurationPickerProps } from './interface/task-duration';
import {
  getTaskDurationMinutes,
  MAX_TASK_DURATION_MINUTES,
  splitTaskDuration
} from './utils/task-duration';
import { closeTaskFieldPopovers } from './utils/task-field-popovers';

const props = withDefaults(defineProps<ITaskDurationPickerProps>(), {
  disabled: false,
  dataTestid: 'TaskDurationPicker'
});

const emit = defineEmits<{
  (event: 'update:modelValue', value: number | null): void;
}>();
const isOpen = ref(false);
const hours = ref<number | string>(0);
const minutes = ref<number | string>(0);
const wrapper = ref<HTMLElement | null>(null);
const panel = ref<HTMLFormElement | null>(null);
const totalMinutes = computed<number | null>(() =>
  getTaskDurationMinutes(hours.value, minutes.value)
);

/** Открывает сохранённые минуты в виде длительности; соседние селекторы закрываются штатно. */
const open = async (): Promise<void> => {
  if (props.disabled) return;
  if (isOpen.value) {
    close();
    return;
  }

  closeTaskFieldPopovers();
  const duration = splitTaskDuration(props.modelValue);
  hours.value = duration.hours;
  minutes.value = duration.minutes;
  isOpen.value = true;
  await nextTick();
  const input = panel.value?.querySelector('input');
  input?.focus();
  input?.select();
};

/** Закрытие без подтверждения не меняет значение в форме задачи. */
const close = (): void => {
  isOpen.value = false;
};

/** Подтверждение и Escape возвращают фокус кнопке открытия. */
const closeAndFocus = (): void => {
  close();
  wrapper.value?.querySelector('button')?.focus();
};

/** Передаёт одно изменение существующей очереди сохранения; ноль очищает необязательную норму. */
const save = (): void => {
  if (props.disabled || totalMinutes.value === null) return;

  emit('update:modelValue', totalMinutes.value || null);
  closeAndFocus();
};

/** Учитывает панель, которую штатный popover переносит за пределы кнопки. */
const handleOutsideClick = (event: MouseEvent): void => {
  const path = event.composedPath();
  if (!path.includes(wrapper.value!) && !path.includes(panel.value!)) close();
};

watch(
  isOpen,
  (opened): void => {
    if (opened) document.addEventListener('click', handleOutsideClick, true);
    else document.removeEventListener('click', handleOutsideClick, true);
  },
  { flush: 'sync' }
);

watch(
  () => [props.disabled, props.modelValue],
  (): void => {
    // Отзыв прав, закрытие задачи и удалённое обновление отменяют незаписанный выбор.
    close();
  }
);

onBeforeUnmount((): void => {
  document.removeEventListener('click', handleOutsideClick, true);
});
</script>

<style scoped>
.task-duration-picker .task-duration-picker__trigger {
  box-sizing: border-box;
  width: auto;
  min-width: 0;
  height: 34px;
  min-height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-overlay, #fff);
}

.task-duration-picker .task-duration-picker__trigger:not(:disabled):hover,
.task-duration-picker .task-duration-picker__trigger[aria-expanded='true'] {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}

:global(.popover-yui-kit__content:has(> .task-duration-picker__panel)) {
  border-radius: 10px;
  /* Штатное поле даты в задаче находится на слое 100. */
  z-index: 101;
}

.task-duration-picker__panel {
  box-sizing: border-box;
  width: min(304px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow: auto;
  padding: 16px;
  color: var(--text-primary);
  background: var(--surface-overlay);
}

.task-duration-picker__fields {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.task-duration-picker__field {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.task-duration-picker__panel .task-duration-picker__number {
  width: 100%;
  height: 64px;
  margin: 0;
  padding: 0;
  background: var(--surface-input-secondary);
}

.task-duration-picker__number :deep(input) {
  box-sizing: border-box;
  min-width: 0;
  height: 64px;
  padding: 0 6px;
  font-size: 32px;
  font-weight: 400;
  text-align: center;
}

.task-duration-picker__panel
  .task-duration-picker__number
  :deep(.input-yui-kit__buttons) {
  display: none;
}

.task-duration-picker__separator {
  line-height: 64px;
  font-size: 32px;
}

.task-duration-picker__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}
</style>
