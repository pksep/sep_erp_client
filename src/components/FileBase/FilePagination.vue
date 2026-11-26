<template>
  <nav
    class="file-pagination"
    :aria-label="props.ariaLabel"
    :data-testid="props.dataTestid"
  >
    <span
      class="file-pagination__count"
      :data-testid="`${props.dataTestid}-Count`"
    >
      {{ props.page + 1 }} из {{ props.pageCount }}
    </span>
    <button
      aria-label="Предыдущая страница файлов"
      class="file-pagination__button"
      type="button"
      :data-testid="`${props.dataTestid}-Previous`"
      :disabled="props.disabled || props.page <= 0"
      @click="emit('change', props.page - 1)"
    >
      <svg
        aria-hidden="true"
        class="file-pagination__arrow file-pagination__arrow_previous"
        fill="none"
        height="16"
        viewBox="0 0 16 16"
        width="16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3.33366 8L12.667 8"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
        <path
          d="M8.00033 3.33342L12.667 8.00008L8.00033 12.6667"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
      </svg>
    </button>
    <button
      aria-label="Следующая страница файлов"
      class="file-pagination__button"
      type="button"
      :data-testid="`${props.dataTestid}-Next`"
      :disabled="props.disabled || props.page >= props.pageCount - 1"
      @click="emit('change', props.page + 1)"
    >
      <svg
        aria-hidden="true"
        class="file-pagination__arrow"
        fill="none"
        height="16"
        viewBox="0 0 16 16"
        width="16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M3.33366 8L12.667 8"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
        <path
          d="M8.00033 3.33342L12.667 8.00008L8.00033 12.6667"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.8"
        />
      </svg>
    </button>
  </nav>
</template>

<script setup lang="ts">
import type {
  IFilePaginationEmit,
  IFilePaginationProps
} from './interfaces/file-pagination';

const props = withDefaults(defineProps<IFilePaginationProps>(), {
  dataTestid: 'FilePagination',
  disabled: false,
  ariaLabel: 'Страницы файлов'
});
const emit = defineEmits<IFilePaginationEmit>();
</script>

<style scoped>
.file-pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  flex-shrink: 0;
  color: var(--text-primary);
  font-size: 14px;
  white-space: nowrap;
}

.file-pagination__count {
  margin-right: 5px;
  font-variant-numeric: tabular-nums;
}

.file-pagination__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: #77a6ff;
  cursor: pointer;
}

.file-pagination__button:hover:not(:disabled) {
  background: var(--surface-input-secondary);
}

.file-pagination__button:focus-visible {
  outline: 2px solid #77a6ff;
  outline-offset: 2px;
}

.file-pagination__button:disabled {
  background: var(--surface-input-secondary);
  color: var(--text-disabled);
  cursor: default;
}

.file-pagination__arrow_previous {
  transform: rotate(180deg);
}
</style>
