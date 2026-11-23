<template>
  <span v-if="canEdit" class="workload-workday-editor">
    <button
      ref="triggerElement"
      class="workload-workday-editor__trigger"
      type="button"
      :aria-expanded="isOpen"
      :aria-label="`Продолжительность рабочего дня на ${dateLabel}`"
      :title="isOpen ? '' : 'Установка рабочих часов'"
      @click.stop="open"
    >
      <svg
        aria-hidden="true"
        fill="none"
        focusable="false"
        height="18"
        stroke="currentColor"
        stroke-linecap="round"
        stroke-linejoin="round"
        stroke-width="1.75"
        viewBox="0 0 24 24"
        width="18"
      >
        <path d="M18.94 11.5A8.5 8.5 0 1 0 11.5 18.94" />
        <path d="M10.5 5.5V10.5L14 12.25" />
        <path
          class="workload-workday-editor__plus"
          d="M17.5 13.5V21.5M13.5 17.5H21.5"
        />
      </svg>
    </button>
  </span>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  IWorkloadWorkdayButtonEmit,
  IWorkloadWorkdayButtonProps
} from './interface';

defineOptions({ name: 'WorkloadWorkdayButton' });

const props = defineProps<IWorkloadWorkdayButtonProps>();
const emit = defineEmits<IWorkloadWorkdayButtonEmit>();
const permissions = usePermissionsStore();
const triggerElement = ref<HTMLButtonElement | null>(null);
const canEdit = computed<boolean>(() =>
  permissions.canRequirement({ resource: 'production.tasks', action: 'update' })
);
const isOpen = computed<boolean>(
  () => !!triggerElement.value && props.activeTrigger === triggerElement.value
);
const dateLabel = computed<string>(() =>
  props.workDate.split('-').reverse().join('.')
);

/** Передаёт выбранный день и кнопку единственной форме своей таблицы. */
const open = (event: MouseEvent): void => {
  // Кнопка не создаёт форму, API-адаптер или обработчики документа в каждой ячейке.
  const trigger = event.currentTarget;

  if (!canEdit.value || !(trigger instanceof HTMLButtonElement)) return;

  emit('open', {
    trigger,
    entityType: props.entityType,
    resourceId: props.resourceId,
    workDate: props.workDate,
    workdayMinutes: props.workdayMinutes
  });
};
</script>

<style scoped>
.workload-workday-editor {
  display: inline-flex;
}
.workload-workday-editor__trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  /* Редактор доступен сразу, без наведения на ячейку. */
  opacity: 1;
}
.workload-workday-editor__trigger:hover {
  background: var(--action-secondary-hover-bg);
}
.workload-workday-editor__trigger:focus-visible {
  outline: 2px solid var(--border-table);
  outline-offset: 2px;
}
.workload-workday-editor__plus {
  stroke: var(--text-link);
}
</style>
