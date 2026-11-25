<template>
  <div
    aria-label="Вид задач"
    class="task-board-view-switch"
    data-testid="TaskBoardViewSwitch"
    role="group"
  >
    <button
      aria-label="Вид карточками"
      class="task-board-view-switch__button"
      data-testid="TaskBoardViewSwitch-Cards"
      type="button"
      :aria-pressed="model === 'cards'"
      @click="model = 'cards'"
    >
      <svg
        aria-hidden="true"
        data-icon="menu-mobile"
        fill="none"
        height="16"
        viewBox="0 0 16 16"
        width="16"
      >
        <!-- Геометрия исходника menu mobile.svg; цвет следует состоянию кнопки. -->
        <rect
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
          width="5.4303"
          x="1.46667"
          y="1.46667"
        />
        <rect
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
          width="5.4303"
          x="9.10299"
          y="1.46667"
        />
        <rect
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
          width="5.4303"
          x="1.46667"
          y="9.1029"
        />
        <rect
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
          width="5.4303"
          x="9.10302"
          y="9.10302"
        />
      </svg>
    </button>
    <button
      aria-label="Вид списком"
      class="task-board-view-switch__button"
      data-testid="TaskBoardViewSwitch-List"
      type="button"
      :aria-pressed="model === 'list'"
      @click="model = 'list'"
    >
      <svg
        aria-hidden="true"
        data-icon="list"
        fill="none"
        height="16"
        viewBox="0 0 16 16"
        width="16"
      >
        <path
          d="M6 4H14M6 8H14M6 12H14"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="1.5"
        />
        <circle cx="2.5" cy="4" fill="currentColor" r="1" />
        <circle cx="2.5" cy="8" fill="currentColor" r="1" />
        <circle cx="2.5" cy="12" fill="currentColor" r="1" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { TTaskBoardView } from './interface/task-board-view';

const model = defineModel<TTaskBoardView>({ required: true });
</script>

<style scoped>
.task-board-view-switch {
  display: flex;
  flex: 0 0 94px;
  width: 94px;
  height: 50px;
  padding: 3px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--surface-overlay, #fff);
}

.task-board-view-switch__button {
  display: flex;
  flex: 0 0 44px;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: var(--surface-overlay, #fff);
  color: var(--text-secondary);
  cursor: pointer;
}

.task-board-view-switch__button[aria-pressed='true'] {
  background: var(--action-primary-bg, #77a6ff);
  color: var(--text-on-brand);
}

.task-board-view-switch__button:focus-visible {
  outline: 2px solid var(--border-hover, #77a6ff);
  outline-offset: -2px;
}
</style>
