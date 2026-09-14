<template>
  <div
    class="task-board-view-switch"
    role="group"
    aria-label="Вид задач"
    data-testid="TaskBoardViewSwitch"
  >
    <button
      type="button"
      class="task-board-view-switch__button"
      aria-label="Вид карточками"
      :aria-pressed="model === 'cards'"
      data-testid="TaskBoardViewSwitch-Cards"
      @click="model = 'cards'"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        data-icon="menu-mobile"
      >
        <!-- Геометрия исходника menu mobile.svg; цвет следует состоянию кнопки. -->
        <rect
          x="1.46667"
          y="1.46667"
          width="5.4303"
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
        />
        <rect
          x="9.10299"
          y="1.46667"
          width="5.4303"
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
        />
        <rect
          x="1.46667"
          y="9.1029"
          width="5.4303"
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
        />
        <rect
          x="9.10302"
          y="9.10302"
          width="5.4303"
          height="5.4303"
          rx="0.806061"
          stroke="currentColor"
          stroke-width="0.933334"
        />
      </svg>
    </button>
    <button
      type="button"
      class="task-board-view-switch__button"
      aria-label="Вид списком"
      :aria-pressed="model === 'list'"
      data-testid="TaskBoardViewSwitch-List"
      @click="model = 'list'"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        data-icon="list"
      >
        <path
          d="M6 4H14M6 8H14M6 12H14"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <circle cx="2.5" cy="4" r="1" fill="currentColor" />
        <circle cx="2.5" cy="8" r="1" fill="currentColor" />
        <circle cx="2.5" cy="12" r="1" fill="currentColor" />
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
  flex: 0 0 90px;
  width: 90px;
  height: 50px;
  padding: 5px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--surface-overlay, #fff);
}

.task-board-view-switch__button {
  display: flex;
  flex: 0 0 40px;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: #fff;
  color: var(--text-secondary);
  cursor: pointer;
}

.task-board-view-switch__button[aria-pressed='true'] {
  background: var(--action-primary-bg, #77a6ff);
  color: #fff;
}

.task-board-view-switch__button:focus-visible {
  outline: 2px solid var(--border-hover, #77a6ff);
  outline-offset: -2px;
}
</style>
