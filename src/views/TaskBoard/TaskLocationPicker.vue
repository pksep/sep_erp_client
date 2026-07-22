<template>
  <div
    aria-label="Расположение задачи: проект, доска и колонка"
    class="task-location-picker"
    role="group"
    :data-testid="props.dataTestid"
  >
    <YBaseFilter
      v-model="projectId"
      class="task-location-picker__segment task-location-picker__segment--project"
      default-option="Проект"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Project`"
      :disabled="props.disabled || props.isProjectsLoading"
      :options="props.projectOptions"
      @change="emit('select-project', $event)"
    />

    <span aria-hidden="true" class="task-location-picker__separator">›</span>

    <YBaseFilter
      v-model="boardId"
      class="task-location-picker__segment"
      default-option="Доска"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Board`"
      :disabled="props.disabled || !projectId || props.isBoardsLoading"
      :options="props.boardOptions"
      @change="emit('select-board', $event)"
    />

    <span aria-hidden="true" class="task-location-picker__separator">›</span>

    <YBaseFilter
      v-model="columnId"
      class="task-location-picker__segment"
      default-option="Колонка"
      title=""
      is-search
      :data-testid="`${props.dataTestid}-Column`"
      :disabled="props.disabled || !boardId || props.isColumnsLoading"
      :options="props.columnOptions"
    />
  </div>
</template>

<script setup lang="ts">
import type { ITaskLocationPickerProps } from '@/views/TaskBoard/interface/task-location';

defineOptions({ name: 'TaskLocationPicker' });

const props = withDefaults(defineProps<ITaskLocationPickerProps>(), {
  disabled: false,
  isProjectsLoading: false,
  isBoardsLoading: false,
  isColumnsLoading: false,
  dataTestid: 'TaskLocationPicker'
});

const projectId = defineModel<string>('projectId', { required: true });
const boardId = defineModel<string>('boardId', { required: true });
const columnId = defineModel<string>('columnId', { required: true });

const emit = defineEmits<{
  (e: 'select-project', value: string | string[]): void;
  (e: 'select-board', value: string | string[]): void;
}>();
</script>

<style scoped>
.task-location-picker {
  display: flex;
  align-items: center;
  flex: 1 1 0;
  min-width: 0;
  width: auto;
  height: 34px;
  margin-left: auto;
  border: 1px solid #e7e7e7;
  border-radius: 10px;
  background: var(--white, #fff);
}

.task-location-picker__segment {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 35%;
}

.task-location-picker__segment--project {
  flex: 1 1 0;
  max-width: none;
}

.task-location-picker__segment :deep(.filter__header) {
  width: max-content;
  max-width: 100%;
  max-width: none;
  height: 32px;
  box-sizing: border-box;
  padding: 6px 8px;
  border: 0;
  border-radius: 9px;
  overflow: hidden;
}

.task-location-picker__segment--project :deep(.filter__header) {
  width: 100%;
}

.task-location-picker__segment :deep(.filter__header:hover) {
  background: var(--primary-hoverLight, #f2f7ff);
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
  right: 0;
  left: auto;
  width: min(280px, calc(100vw - 32px));
}

.task-location-picker__separator {
  flex: 0 0 auto;
  color: #b8b8b8;
  font-size: 16px;
  line-height: 1;
  user-select: none;
}

.task-location-picker:focus-within {
  border-color: var(--primary-color, #407bff);
}
</style>
