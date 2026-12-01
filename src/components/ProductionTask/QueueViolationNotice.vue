<template>
  <button
    v-if="violation"
    class="queue-violation-notice no-print"
    type="button"
    :aria-busy="busy"
    :data-testid="dataTestid"
    :disabled="disabled || busy"
    @click.stop="navigate"
  >
    <YIcon
      color="var(--status-error)"
      :height="16"
      :name="IconNameEnum.alertTriangle"
      :width="16"
    />
    Порядок ёлочки нарушен
  </button>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { Icon as YIcon, IconNameEnum } from '@pksep/yui';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import { isSameResourceQueueRef } from './utils/resource-queue-order';
import type {
  IQueueViolationNoticeProps,
  IQueueViolationNoticeEmit
} from './interface/queue-violation-notice';

const props = withDefaults(defineProps<IQueueViolationNoticeProps>(), {
  dataTestid: 'QueueViolationNotice'
});
const emit = defineEmits<IQueueViolationNoticeEmit>();
const busy = ref(false);
let navigationId = 0;
let highlightedRow: HTMLElement | null = null;
let highlightTimer: ReturnType<typeof setTimeout> | undefined;

/** Снимает только нашу подсветку, сохраняя выделение и оформление самой таблицы. */
const clearHighlight = (): void => {
  // Таймер прежнего перехода не должен снимать подсветку повторного клика.
  clearTimeout(highlightTimer);
  highlightTimer = undefined;
  highlightedRow?.classList.remove('queue-violation-target');
  highlightedRow = null;
};

/** Временно отмечает найденную строку после перехода к операции, доле или задаче. */
const highlightRow = (row: HTMLElement): void => {
  // В одной таблице выделяем только последнюю цель плашки.
  clearHighlight();
  highlightedRow = row;
  row.classList.add('queue-violation-target');
  highlightTimer = setTimeout(clearHighlight, 3000);
};

/** Отменяет прежний переход при смене ресурса, фильтров или найденного нарушения. */
const cancel = (): void => {
  navigationId++;
  clearHighlight();
  busy.value = false;
  emit('busy-change', false);
};

watch(
  () => props.violation,
  (current, previous) => {
    if (!current || !previous || !isSameResourceQueueRef(current, previous))
      cancel();
  }
);
onBeforeUnmount(cancel);

/** Раскрывает таблицу, ожидает последовательную загрузку и прокручивает к точной доле. */
const navigate = async (): Promise<void> => {
  if (busy.value || props.disabled || !props.violation) return;

  // Старую цель снимаем и в случае, когда новая загрузка завершится ошибкой.
  clearHighlight();
  const currentNavigation = ++navigationId;
  busy.value = true;
  emit('busy-change', true);
  props.openTable?.();
  try {
    const target = await props.loadTarget();
    if (currentNavigation !== navigationId) return;
    if (!target) {
      if (props.violation)
        showMessage(
          '',
          'Работа с нарушением больше недоступна. Обновите таблицу.',
          'w'
        );
      return;
    }

    await nextTick();
    if (
      currentNavigation !== navigationId ||
      !props.violation ||
      !isSameResourceQueueRef(target, props.violation)
    )
      return;

    // Задачи и операции с одинаковым ID остаются разными строками общей очереди.
    const assignment = target.assignmentId ?? 'primary';
    const selector =
      target.taskId !== undefined
        ? `[data-row-key="additional:${target.taskId}"]`
        : `[data-row-key="production:${target.operationPositionId}:${assignment}"], [data-operation-position-id="${target.operationPositionId}"][data-assignment-id="${assignment}"]`;
    const row = props.container?.querySelector<HTMLElement>(selector);
    if (!row) {
      showMessage(
        '',
        'Не удалось найти строку с нарушением. Обновите таблицу.',
        'w'
      );
      return;
    }

    row.scrollIntoView({
      behavior: 'instant',
      block: 'center',
      inline: 'nearest'
    });
    highlightRow(row);
    // События программной прокрутки не должны подгружать страницу после целевой.
    await new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
  } catch (error) {
    if (currentNavigation === navigationId)
      showMessage(
        '',
        isClientError(error)
          ? error.message
          : 'Не удалось перейти к нарушению ёлочки',
        'e'
      );
  } finally {
    if (currentNavigation === navigationId) {
      busy.value = false;
      emit('busy-change', false);
    }
  }
};
</script>

<style scoped>
/* Целевая строка находится вне плашки: рамка не меняет размеры и стили её ячеек. */
:global(.queue-violation-target) {
  outline: 2px solid var(--status-errorDark, var(--status-error));
  outline-offset: -2px;
}

.queue-violation-notice {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  height: 25px;
  gap: 10px;
  padding: 0 10px;
  border: 1px solid var(--status-error);
  border-radius: 6px;
  background: color-mix(
    in srgb,
    var(--status-error) 8%,
    var(--surface-overlay)
  );
  color: var(--text-primary);
  font: inherit;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

.queue-violation-notice :deep(svg) {
  flex-shrink: 0;
}

.queue-violation-notice:focus-visible {
  outline: 2px solid var(--status-error);
  outline-offset: 3px;
}

.queue-violation-notice:disabled {
  cursor: progress;
  opacity: 0.7;
}
</style>
