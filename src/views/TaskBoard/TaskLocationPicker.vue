<template>
  <div
    aria-label="Расположение задачи: проект, доска и колонка"
    class="task-location-picker"
    role="group"
    :data-testid="props.dataTestid"
  >
    <YBaseFilter
      v-model="projectId"
      class="task-location-picker__segment"
      data-tour-id="TaskLocationPicker-Filter-Filtr1-1"
      default-option="Проект"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Project`"
      :disabled="
        props.disabled || props.projectDisabled || props.isProjectsLoading
      "
      :options="props.projectOptions"
      @change="emit('select-project', $event)"
    />

    <YIcon
      aria-hidden="true"
      class="task-location-picker__separator"
      name="chevron-right"
      :height="16"
      :width="16"
    />

    <YBaseFilter
      v-model="boardId"
      class="task-location-picker__segment"
      data-tour-id="TaskLocationPicker-Filter-Filtr2-2"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Board`"
      :default-option="boardPlaceholder"
      :disabled="
        props.disabled ||
        props.boardDisabled ||
        !projectId ||
        props.isBoardsLoading
      "
      :options="props.boardOptions"
      @change="emit('select-board', $event)"
    />

    <YIcon
      aria-hidden="true"
      class="task-location-picker__separator"
      name="chevron-right"
      :height="16"
      :width="16"
    />

    <YBaseFilter
      v-model="columnId"
      class="task-location-picker__segment"
      data-tour-id="TaskLocationPicker-Filter-Filtr3-3"
      default-option="Колонка"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Column`"
      :disabled="
        props.disabled ||
        props.columnDisabled ||
        !boardId ||
        props.isColumnsLoading
      "
      :options="props.columnOptions"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ITaskLocationPickerProps } from '@/views/TaskBoard/interface/task-location';

defineOptions({ name: 'TaskLocationPicker' });

const props = withDefaults(defineProps<ITaskLocationPickerProps>(), {
  disabled: false,
  projectDisabled: false,
  boardDisabled: false,
  columnDisabled: false,
  isProjectsLoading: false,
  isBoardsLoading: false,
  isColumnsLoading: false,
  dataTestid: 'TaskLocationPicker'
});

const projectId = defineModel<string>('projectId', { required: true });
const boardId = defineModel<string>('boardId', { required: true });
const columnId = defineModel<string>('columnId', { required: true });

// Подсказка нужна только без выбора, даже если сама доска называется «Доска».
const boardPlaceholder = computed((): string =>
  props.boardOptions.some(board => board.key === boardId.value) ? '' : 'Доска'
);

const emit = defineEmits<{
  (e: 'select-project', value: string | string[]): void;
  (e: 'select-board', value: string | string[]): void;
}>();
</script>

<style scoped>
.task-location-picker {
  display: flex;
  align-items: stretch;
  flex: 0 1 auto;
  min-width: 0;
  width: fit-content;
  max-width: 100%;
  height: 34px;
  margin-left: 0;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-overlay, #fff);
}

.task-location-picker__segment {
  --width: max-content;
  flex: 0 1 auto;
  min-width: 0;
  width: max-content;
  max-width: 100%;
  background: transparent;
}

.task-location-picker__segment
  :deep(.select-list-yui-kit__current.filter__header) {
  width: max-content;
  max-width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 0;
  border-radius: 9px;
  overflow: hidden;
  /* Общий фон рисует родитель, включая открытый и активный сегменты. */
  background: transparent;
}

.task-location-picker__segment
  :deep(.select-list-yui-kit__current.filter__header:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}

.task-location-picker__segment
  :deep(.select-list-yui-kit__current.disabled-yui-kit) {
  background-color: transparent;
  color: var(--text-secondary);
}

.task-location-picker__segment :deep(.filter__header-title:empty) {
  display: none;
}

.task-location-picker__segment :deep(.filter__header-tooltip) {
  min-width: 0;
  overflow: hidden;
}

.task-location-picker__segment :deep(.filter__options-badge) {
  max-width: 100%;
}

.task-location-picker__segment :deep(.filter__options) {
  width: min(280px, calc(100vw - 32px));
}

.task-location-picker__separator {
  align-self: center;
  flex: 0 0 auto;
  color: var(--text-secondary);
  user-select: none;
}

.task-location-picker:focus-within {
  border-color: var(--text-brand, #407bff);
}
</style>
