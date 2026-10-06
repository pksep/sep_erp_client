<template>
  <div
    aria-label="Очередь производственных заданий"
    class="station-queue-preview"
    role="list"
    xmlns="http://www.w3.org/1999/xhtml"
    @click="hideHint"
    @wheel.capture="hideHint"
  >
    <div
      v-if="featured"
      class="station-queue-featured"
      role="listitem"
      tabindex="0"
      :aria-current="activity.status === 'busy' ? 'step' : undefined"
      :aria-label="positionHint(featured, activity.positionLabel)"
      :class="{ 'is-current': activity.status === 'busy' }"
      @blur="hideHint"
      @focus="showHint($event, positionHint(featured, activity.positionLabel))"
      @mouseenter="
        showHint($event, positionHint(featured, activity.positionLabel))
      "
      @mouseleave="hideHint"
    >
      <BaseImage
        :key="featured.image"
        class="station-queue-featured__image"
        :alt="featured.name"
        :src="featured.image"
      />
      <div class="station-queue-featured__text">
        <span class="station-queue-featured__designation">
          {{ featured.designation || 'Без обозначения' }}
        </span>
        <span>{{ featured.name }}</span>
      </div>
    </div>
    <div
      v-for="position in remainingQueue.slice(0, 2)"
      :key="position.key"
      class="station-queue-slot"
      role="listitem"
      tabindex="0"
      :aria-label="positionHint(position)"
      @blur="hideHint"
      @focus="showHint($event, positionHint(position))"
      @mouseenter="showHint($event, positionHint(position))"
      @mouseleave="hideHint"
    >
      <BaseImage
        :key="position.image"
        class="station-queue-slot__image"
        :alt="position.name"
        :src="position.image"
      />
    </div>
    <span
      v-if="remainingQueue.length > 2"
      class="station-queue-more"
      @mouseenter="
        showHint(
          $event,
          `Остальных позиций: ${remainingQueue.length - 2}. Нажмите на плашку, чтобы открыть полную очередь ПЗ.`
        )
      "
      @mouseleave="hideHint"
    >
      +{{ remainingQueue.length - 2 }}
    </span>
    <!-- HTML-якорь вне SVG позволяет штатному YTooltip корректно позиционироваться. -->
    <Teleport to="body">
      <YTooltip
        v-if="tooltip"
        position="bottom-center"
        size="small"
        type="black"
        is-show
        :hint="tooltip.hint"
        :style="{
          position: 'fixed',
          left: `${tooltip.left}px`,
          top: `${tooltip.top}px`,
          width: `${tooltip.width}px`,
          height: `${tooltip.height}px`,
          pointerEvents: 'none'
        }"
        ><span aria-hidden="true"
      /></YTooltip>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import BaseImage from '@/UI/Files/BaseImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import type {
  EquipmentQueuePosition,
  StationQueuePreviewProps,
  StationQueueTooltip
} from '../interface';

const props = defineProps<StationQueuePreviewProps>();
const tooltip = ref<StationQueueTooltip | null>(null);
// Готовый выбор текущей/первой позиции берётся из прежней логики статуса.
const featured = computed(
  () => props.activity.position ?? props.activity.queue[0] ?? null
);
const remainingQueue = computed(() =>
  props.activity.queue.filter(position => position.key !== featured.value?.key)
);

/** Передаёт штатному тултипу экранные координаты реальной ячейки, не масштабируя его шрифт. */
const showHint = (event: MouseEvent | FocusEvent, hint: string): void => {
  if (!(event.currentTarget instanceof HTMLElement)) return;

  const bounds = event.currentTarget.getBoundingClientRect();
  tooltip.value = {
    hint,
    left: bounds.left,
    top: bounds.top,
    width: bounds.width,
    height: bounds.height
  };
};

/** Скрывает подсказку при уходе с позиции, клике или изменении масштаба. */
const hideHint = (): void => {
  tooltip.value = null;
};

/** Штатные даты ПЗ без пересчёта; один формат для выделенной позиции и миниатюр. */
const positionHint = (
  position: EquipmentQueuePosition,
  caption = 'В очереди'
): string =>
  [
    caption,
    position.designation || 'Без обозначения',
    position.name,
    props.operationLabel,
    `Начало работ по операции: ${getLocalDateAndTime(position.startTime || undefined, true)}`,
    `Расчётная дата изготовления на операцию: ${getLocalDateAndTime(position.calculatedCreateTime || undefined, true)}`
  ]
    .filter(Boolean)
    .join('\n');
</script>

<style scoped>
.station-queue-preview {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 26px;
  font-family: inherit;
  font-size: 12px;
  color: var(--text-secondary);
}
.station-queue-featured {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  align-items: center;
  gap: 3px;
  flex: 1 1 106px;
  min-width: 0;
  height: 26px;
  padding: 0 2px;
  border: 1px solid var(--text-link);
  border-radius: 4px;
  background: var(--surface-brand);
  color: var(--text-primary);
}
.station-queue-featured.is-current {
  border-color: var(--status-success);
}
.station-queue-featured__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 2px 0;
  font-size: 10px;
  line-height: 10px;
}
.station-queue-featured__text span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.station-queue-featured__designation {
  font-weight: 600;
}
.station-queue-slot {
  box-sizing: border-box;
  flex: 0 0 24px;
  height: 24px;
  padding: 1px;
  border: 1px solid var(--border-table);
  border-radius: 4px;
  background: var(--surface-main);
}
.station-queue-featured:focus-visible,
.station-queue-slot:focus-visible {
  outline: 1px solid var(--text-link);
  outline-offset: 1px;
}
.station-queue-slot__image {
  display: block;
  --width: 100%;
  --height: 100%;
  object-fit: contain;
}
.station-queue-featured__image {
  display: block;
  --width: 22px;
  --height: 22px;
  object-fit: contain;
}
.station-queue-more {
  flex: 0 0 auto;
  white-space: nowrap;
}
</style>
