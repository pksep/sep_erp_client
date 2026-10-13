<template>
  <div class="board-column__header">
    <slot>
      <div class="board-column__header-info">
        <slot name="leading" />
        <div class="board-column__title-wrap">
          <slot v-if="editing" name="editor" />
          <slot v-else name="title">
            <YTooltip
              class="board-column__title-tooltip"
              position="bottom-center"
              type="white"
              :hint="title"
            >
              <p class="board-column__title" @click="emit('title-click')">
                {{ title }}
              </p>
            </YTooltip>
          </slot>
          <span v-if="!editing" class="board-column__tasks-count">{{
            count
          }}</span>
        </div>
      </div>
      <slot name="actions" />
    </slot>
  </div>
</template>

<script setup lang="ts">
import { Tooltip as YTooltip } from '@pksep/yui';
import type { KanbanColumnHeaderProps } from './interface/kanban-column-header';

withDefaults(defineProps<KanbanColumnHeaderProps>(), { title: '' });

const emit = defineEmits<{ 'title-click': [] }>();
</script>
<style scoped>
.board-column__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
  height: 50px;
  background: var(--surface-overlay);
  border-radius: 5px;
  padding: 0 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

/* Содержание заголовка общее для проектов и фиксированных стадий CRM. */
.board-column__header :deep(.board-column__header-info) {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 8px;
}

.board-column__header :deep(.board-column__title-wrap) {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  gap: 5px;
}

.board-column__header :deep(.board-column__title-tooltip) {
  display: block;
  flex: 1;
  min-width: 0;
}

.board-column__header :deep(.board-column__title) {
  flex: 1;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: text;
  padding: 8px 4px;
  margin: -8px 0;
  border-radius: 4px;
}

.board-column__header :deep(.board-column__tasks-count) {
  color: var(--text-disabled);
  flex-shrink: 0;
}

/* Штатные действия заголовка Проектов доступны потребителям его слота. */
.board-column__header :deep(.board-column__actions) {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.board-column__header :deep(.board-column__action-btn) {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: var(--text-disabled);
  transition:
    background 0.15s,
    color 0.15s;
}

.board-column__header :deep(.board-column__action-btn:hover) {
  background: var(--surface-input-secondary);
  color: var(--text-brand);
}
</style>
