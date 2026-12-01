<template>
  <Teleport v-if="host" :to="host">
    <div
      v-show="geometry"
      class="queue-start-boundary"
      :class="{ 'queue-start-boundary_held': held }"
      :style="geometry"
    >
      <!-- У YTooltip сторона обозначает положение стрелки на самой подсказке. -->
      <YTooltip
        class="queue-start-boundary__tooltip"
        hint-class="queue-start-boundary__hint"
        position="left-center"
        :hint="handleLabel"
        :is-can-show="!held && !disabled"
      >
        <button
          ref="handle"
          class="queue-start-boundary__handle"
          type="button"
          :aria-label="handleLabel"
          :disabled="disabled"
          @blur="cancel"
          @keydown.down.prevent="step(1)"
          @keydown.enter.prevent="commit"
          @keydown.esc.prevent="cancel"
          @keydown.space.prevent="commit"
          @keydown.up.prevent="step(-1)"
          @lostpointercapture="cancel"
          @pointercancel="cancel"
          @pointerdown.stop="begin"
          @pointermove="move"
          @pointerup="finish"
        >
          <svg aria-hidden="true" height="28" viewBox="0 0 28 28" width="28">
            <path
              d="M14 14H28"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            />
            <circle class="queue-start-boundary__ring" cx="14" cy="14" r="10" />
            <circle cx="14" cy="14" fill="currentColor" r="5" />
          </svg>
        </button>
      </YTooltip>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import type { CSSProperties } from 'vue';
import { Tooltip as YTooltip } from '@pksep/yui';
import type { IQueueStartBoundaryProps } from './interface/production-queue-drag';

const props = defineProps<IQueueStartBoundaryProps>();
const emit = defineEmits<{ change: [start: Date] }>();
const handle = useTemplateRef<HTMLButtonElement>('handle');
const handleLabel = 'Перенести начало работ списка';
const host = computed(() =>
  props.viewport?.closest<HTMLElement>('.scroll-wrapper')
);
const geometry = ref<CSSProperties>();
const held = ref(false);
let body: HTMLTableSectionElement | null = null;
let target: HTMLTableRowElement | null = null;
let pointer: number | null = null;
let originY = 0;
let x = 0;
let y = 0;
let moved = false;
let frame = 0;

/** Читает дату именно той строки, над которой будет стоять линия. */
const startOf = (row: HTMLTableRowElement | null): Date | null => {
  const value =
    row && row.parentElement === body && props.starts[row.sectionRowIndex];
  if (!value) return null;

  const start = new Date(value);
  return Number.isFinite(start.getTime()) ? start : null;
};

/** Объединяет изменения разметки и прокрутки в один кадр. */
const schedule = (): void => {
  if (!frame) frame = requestAnimationFrame(() => paint());
};

/** Привязывает линию к строке, сохраняя захват у края видимой части таблицы. */
const paint = (autoScroll = true): void => {
  frame = 0;
  const viewport = props.viewport;
  if (!body || !viewport || !host.value) {
    geometry.value = undefined;
    return;
  }

  const rect = viewport.getBoundingClientRect();
  const table = body.closest('table');
  const top = Math.max(
    0,
    rect.top,
    table?.tHead?.getBoundingClientRect().bottom ?? 0
  );
  const total = table?.querySelector('.executive-table__row_result');
  const bottom = Math.min(
    window.innerHeight,
    rect.top + viewport.clientHeight,
    total?.getBoundingClientRect().top ?? Infinity
  );

  const dragging = pointer !== null && moved;
  if (dragging) {
    target = null;
    if (x >= rect.left - 28 && x < rect.right && top < bottom) {
      if (autoScroll) {
        const previous = viewport.scrollTop;
        if (y < top + 20) viewport.scrollTop -= 8;
        else if (y > bottom - 20) viewport.scrollTop += 8;
        if (viewport.scrollTop !== previous) schedule();
      }

      // Ищем строку после прокрутки, в том числе когда мышь остаётся в левом поле.
      if (y >= top && y < bottom) {
        const row = document
          .elementFromPoint(Math.max(rect.left + 16, x), y)
          ?.closest('tr');
        if (row && startOf(row)) target = row;
      }
    }
  }

  const row =
    dragging || target
      ? target
      : body.querySelector<HTMLTableRowElement>(
          ':scope > [data-queue-start-edge]'
        );
  const bounds = row?.getBoundingClientRect();
  const side =
    !target && row?.dataset.queueStartEdge === 'after' ? 'bottom' : 'top';
  const edge = dragging
    ? Math.min(bottom, Math.max(top, bounds?.top ?? y))
    : bounds?.[side];
  if (
    top >= bottom ||
    edge === undefined ||
    edge < top - 1 ||
    edge > bottom + 1
  ) {
    geometry.value = undefined;
    return;
  }

  const container = host.value.getBoundingClientRect();
  geometry.value = {
    '--queue-start-offset': `${edge - container.top}px`,
    // В покое браузер прокручивает разделитель вместе с его строкой.
    '--queue-start-top':
      !held.value && !target ? `anchor(--queue-start-row ${side})` : undefined,
    left: `${rect.left - container.left}px`,
    width: `${viewport.clientWidth}px`
  };
};

/** Завершает предварительный выбор без записи в календарь. */
const cancel = (): void => {
  const captured = pointer;
  pointer = null;
  held.value = false;
  moved = false;
  target = null;
  document.removeEventListener('wheel', scrollFromHandle, true);
  if (captured !== null && handle.value?.hasPointerCapture(captured)) {
    handle.value.releasePointerCapture(captured);
  }
  schedule();
};

/** Передаёт выбранное начало штатному обработчику календаря. */
const commit = (): void => {
  const start = startOf(target);
  cancel();
  if (start && !props.disabled) emit('change', start);
};

/** Захватывает указатель только за внешнюю ручку. */
const begin = (event: PointerEvent): void => {
  if (event.button !== 0 || !event.isPrimary || props.disabled) return;
  pointer = event.pointerId;
  held.value = true;
  x = event.clientX;
  y = event.clientY;
  originY = y;
  moved = false;
  target = null;
  handle.value?.setPointerCapture(event.pointerId);
  document.addEventListener('wheel', scrollFromHandle, {
    capture: true,
    passive: false
  });
};

/** Колесо над внешней ручкой прокручивает ту же очередь, пока кнопка мыши зажата. */
const scrollFromHandle = (event: WheelEvent): void => {
  const viewport = props.viewport;
  if (pointer === null || !viewport || event.ctrlKey) return;
  event.preventDefault();
  const unit =
    event.deltaMode === 1
      ? 20
      : event.deltaMode === 2
        ? viewport.clientHeight
        : 1;
  const previous = viewport.scrollTop;
  viewport.scrollTop += event.deltaY * unit;
  viewport.scrollLeft += event.deltaX * unit;
  moved ||= viewport.scrollTop !== previous;
  schedule();
};

/** Двигает только предварительную отметку до отпускания указателя. */
const move = (event: PointerEvent): void => {
  if (pointer !== event.pointerId) return;
  x = event.clientX;
  y = event.clientY;
  moved ||= Math.abs(y - originY) >= 3;
  schedule();
};

/** Проверяет место отпускания, даже если последнее движение ещё не отрисовалось. */
const finish = (event: PointerEvent): void => {
  if (pointer !== event.pointerId) return;
  move(event);
  cancelAnimationFrame(frame);
  paint(false);
  commit();
};

/** Стрелки выбирают соседнюю датированную строку, Enter подтверждает выбор. */
const step = (direction: number): void => {
  if (!body || pointer !== null || props.disabled) return;
  const edge = body.querySelector<HTMLTableRowElement>(
    ':scope > [data-queue-start-edge]'
  );
  if (!edge) return;
  const index =
    target?.sectionRowIndex ??
    edge.sectionRowIndex + Number(edge.dataset.queueStartEdge === 'after');
  for (
    let i = index + direction;
    i >= 0 && i < body.rows.length;
    i += direction
  ) {
    const row = body.rows[i];
    if (startOf(row)) {
      target = row;
      row.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      schedule();
      return;
    }
  }
};

watch(
  () => props.viewport,
  (viewport, _, cleanup): void => {
    if (!viewport) return;
    body = viewport.querySelector('.executive-table__body');
    if (!body) return;
    const table = body.closest('table');
    const resize = new ResizeObserver(schedule);
    resize.observe(viewport);
    if (table) resize.observe(table);
    const mutations = new MutationObserver(schedule);
    mutations.observe(body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-queue-start-edge']
    });
    /** Учитывает прокрутку таблицы и её внешних контейнеров. */
    const onScroll = (event: Event): void => {
      if (event.target instanceof Node && event.target.contains(viewport))
        schedule();
    };

    window.addEventListener('scroll', onScroll, {
      capture: true,
      passive: true
    });
    window.addEventListener('resize', schedule);
    window.addEventListener('blur', cancel);
    schedule();
    cleanup((): void => {
      mutations.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('blur', cancel);
      body = null;
      cancel();
    });
  },
  { immediate: true, flush: 'post' }
);

watch(() => props.starts, schedule);
watch(
  () => props.disabled,
  disabled => {
    if (disabled) cancel();
  }
);
onBeforeUnmount((): void => cancelAnimationFrame(frame));
</script>

<style scoped>
:global(.scroll-wrapper:has(> .queue-start-boundary)) {
  position: relative;
  anchor-scope: --queue-start-row;
}

:global(.executive-table__body > tr[data-queue-start-edge]) {
  anchor-name: --queue-start-row;
}

.queue-start-boundary {
  position: absolute;
  top: var(--queue-start-offset);
  z-index: 3;
  height: 2px;
  transform: translateY(-50%);
  background: var(--status-error, #ff6868);
  pointer-events: none;
}

@supports (anchor-scope: --queue-start-row) and
  (top: anchor(--queue-start-row top)) {
  .queue-start-boundary {
    position-anchor: --queue-start-row;
    top: var(--queue-start-top, var(--queue-start-offset));
  }
}

/* При переносе самой строки поверх её копии уже рисуется тот же разделитель. */
:global(
    .scroll-wrapper:has(.production-queue-drag-active) > .queue-start-boundary
  ) {
  background: transparent;
}

.queue-start-boundary > .queue-start-boundary__tooltip {
  position: absolute;
  left: -20px;
  top: -13px;
  pointer-events: auto;
}

/* Текст занимает доступное место справа от кнопки и переносится у края окна. */
:global(.tooltip-yui-kit__hint.queue-start-boundary__hint) {
  right: 8px;
  width: fit-content;
  overflow-wrap: anywhere;
  pointer-events: none;
}

.queue-start-boundary__handle {
  display: block;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--status-error, #ff6868);
  touch-action: none;
  cursor: grab;
}

.queue-start-boundary__handle svg {
  display: block;
  pointer-events: none;
}

.queue-start-boundary__ring {
  fill: var(--surface-overlay);
  stroke: currentColor;
  stroke-width: 2px;
  visibility: hidden;
}

.queue-start-boundary_held .queue-start-boundary__ring {
  visibility: visible;
}

.queue-start-boundary_held .queue-start-boundary__handle {
  cursor: grabbing;
}
.queue-start-boundary__handle:disabled {
  cursor: default;
}

@media print {
  .queue-start-boundary {
    display: none;
  }
}
</style>
