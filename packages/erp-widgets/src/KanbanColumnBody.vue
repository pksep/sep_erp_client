<template>
  <div ref="element" class="board-column__body"><slot /></div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
const element = ref<HTMLElement | null>(null);
defineExpose({ element });
</script>
<style scoped>
.board-column__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  flex: 1;
  min-height: 0;
  padding-bottom: 2px;
  border-radius: 5px;
  border: 2px dashed transparent;
  overflow-y: auto;
  overscroll-behavior: contain;
  transition:
    background 0.15s,
    border-color 0.15s;
}

/* Карточка сохраняет высоту своих полей при вертикальной прокрутке колонки. */
.board-column__body :deep(.task-card-wrapper) {
  position: relative;
  flex-shrink: 0;
}

.board-column__body::-webkit-scrollbar {
  width: 3px;
}

.board-column__body::-webkit-scrollbar-button,
.board-column__body::-webkit-scrollbar-button:single-button,
.board-column__body::-webkit-scrollbar-button:vertical:decrement,
.board-column__body::-webkit-scrollbar-button:vertical:increment {
  display: none !important;
  width: 0;
  height: 0;
  border: 0;
  background: transparent;
  -webkit-appearance: none;
}

.board-column__body::-webkit-scrollbar-track {
  background: transparent;
}

.board-column__body::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(117, 125, 138, 0.2);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 28%,
    transparent
  );
}

.board-column__body::-webkit-scrollbar-thumb:hover {
  background: rgba(117, 125, 138, 0.25);
  background: color-mix(
    in srgb,
    var(--text-light-color, #b8b8b8) 35%,
    transparent
  );
}

@supports not selector(::-webkit-scrollbar) {
  .board-column__body {
    scrollbar-width: thin;
    scrollbar-color: rgba(117, 125, 138, 0.25) transparent;
  }
}

.board-column__body:empty {
  min-height: 102px;
}

.board-column__body--drag-over {
  background: rgba(156, 190, 255, 0.12);
  border-color: var(--border-hover);
}
</style>
