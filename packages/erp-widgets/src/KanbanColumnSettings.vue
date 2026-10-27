<template>
  <div class="column-popover" @click.stop>
    <div class="column-popover__section-title">Цвет колонки</div>
    <div class="column-popover__colors">
      <button
        v-for="(item, index) in colors"
        :key="item"
        type="button"
        class="column-popover__color"
        :aria-label="labels[index]"
        :aria-pressed="color === item"
        :disabled="disabled"
        :data-tour-id="colorTourId"
        :class="{ 'column-popover__color--active': color === item }"
        :style="{ background: item }"
        @click="emit('color', item)"
      >
        <YIcon
          v-if="color === item"
          color="#fff"
          :name="IconNameEnum.delivered"
          :height="16"
          :width="16"
        />
      </button>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { Icon as YIcon, IconNameEnum } from '@pksep/yui';
import type { KanbanColumnSettingsProps } from './interface/kanban-column-settings';

withDefaults(defineProps<KanbanColumnSettingsProps>(), {
  color: '',
  disabled: false
});

const emit = defineEmits<{ color: [value: string] }>();

// Исходная палитра колонки Проектов; повторный выбор сбрасывает цвет в потребителе.
const colors = [
  'var(--neutral-text, var(--text-secondary))',
  'var(--tag-pink, #FE3A8B)',
  'var(--tag-purple, #793AFF)',
  'var(--text-brand, #548CF6)',
  'var(--tag-blue, #3AD8FF)',
  'var(--semantic-success, #0FBE3F)',
  'var(--tag-orange, #FFCC00)',
  'var(--semantic-error, #FF6868)',
  'var(--neutral-textLight, var(--text-disabled))',
  'var(--tag-pinkLight, #FEDAE9)',
  'var(--tag-purpleLight, #D8C8FF)',
  'var(--surface-overlay, #D6E4FF)',
  'var(--tag-blueLight, #C8F8FF)',
  'var(--table-green, #D8F2DA)',
  'var(--table-avaActive, #FFEBC1)',
  'var(--table-banActive, #FFD3CA)'
];

const labels = [
  'Серый',
  'Розовый',
  'Фиолетовый',
  'Синий',
  'Голубой',
  'Зелёный',
  'Жёлтый',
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
