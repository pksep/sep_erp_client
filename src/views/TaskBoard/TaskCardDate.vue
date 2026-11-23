<template>
  <YTooltip
    position="bottom-center"
    size="small"
    type="black"
    :data-testid="dataTestid"
    :hint="label"
  >
    <time
      v-if="displayDate"
      class="task-card-date__label"
      :datetime="displayDate.toISOString()"
    >
      <YIcon name="calendar" :height="16" :width="16" />
      {{ dateFormatter.format(displayDate) }}
    </time>
    <span v-else class="task-card-date__label">Нет даты</span>
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ITaskCardDateProps } from './interface/task-card';

const props = defineProps<ITaskCardDateProps>();

const dateFormatter = new Intl.DateTimeFormat('ru-RU');

/** Показывает пустую дату для старой карточки с некорректным значением. */
const displayDate = computed((): Date | null =>
  props.date && Number.isFinite(props.date.getTime()) ? props.date : null
);
</script>

<style scoped>
.task-card-date__label {
  display: inline-flex;
  box-sizing: border-box;
  height: 20px;
  align-items: center;
  gap: 4px;
  padding: 0 6px;
  border: 0.5px solid var(--border-table);
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary);
  font-size: 11px;
  white-space: nowrap;
}
</style>
