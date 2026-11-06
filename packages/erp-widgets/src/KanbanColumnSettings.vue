<template>
  <div class="column-popover" @click.stop>
    <div class="column-popover__section-title">Цвет колонки</div>
    <div class="column-popover__colors">
      <button
        v-for="(item, index) in colors"
        :key="item"
        class="column-popover__color"
        type="button"
        :aria-label="labels[index]"
        :aria-pressed="selectedColor === item"
        :class="{ 'column-popover__color--active': selectedColor === item }"
        :data-tour-id="colorTourId"
        :disabled="disabled"
        :style="{ background: item }"
        @click="emit('color', selectedColor === item ? color : item)"
      >
        <YIcon
          v-if="selectedColor === item"
          color="#fff"
          :height="16"
          :name="IconNameEnum.delivered"
          :width="16"
        />
      </button>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon as YIcon, IconNameEnum } from '@pksep/yui';
import type { KanbanColumnSettingsProps } from './interface/kanban-column-settings';
import {
  KANBAN_COLUMN_COLORS,
  getKanbanColumnColor
} from './kanban-column-colors';

const props = withDefaults(defineProps<KanbanColumnSettingsProps>(), {
  color: '',
  disabled: false
});

const emit = defineEmits<{ color: [value: string] }>();

const colors = KANBAN_COLUMN_COLORS;

/** Отмечает прежний цвет в новой палитре, сохраняя исходное значение для сброса. */
const selectedColor = computed((): string => getKanbanColumnColor(props.color));

const labels = [
  'Серый',
  'Розовый',
  'Фиолетовый',
  'Синий',
  'Голубой',
  'Зелёный',
  'Оранжевый',
  'Красный',
  'Светло-серый',
  'Светло-розовый',
  'Светло-фиолетовый',
  'Светло-синий',
  'Светло-голубой',
  'Светло-зелёный',
  'Светло-жёлтый',
  'Светло-красный'
];
</script>

<style scoped>
.column-popover {
  position: relative;
  z-index: 100;
  background: var(--surface-overlay);
  border: none;
  border-radius: 8px;
  padding: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  min-width: 220px;
}

.column-popover :deep(.column-popover__section-title) {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: 10px;
}

.column-popover__colors {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 6px;
  margin-bottom: 12px;
}

.column-popover__color {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.1s,
    box-shadow 0.1s;

  &:hover {
    transform: scale(1.15);
  }

  &.column-popover__color--active {
    outline: none;
  }
}
</style>
