<template>
  <div class="task-modal__header">
    <YTooltip hint="Свернуть/развернуть" position="bottom-center" size="small">
      <YButton
        aria-label="Свернуть/развернуть"
        class="task-modal__expand-btn"
        data-tour-id="TaskDetailHeader-Expand"
        type="secondary"
        :data-testid="`${dataTestid}-ExpandBtn`"
        @click="emit('toggle-expanded')"
      >
        <YIcon
          color="var(--text-disabled)"
          name="sidebar"
          :height="24"
          :width="24"
        />
      </YButton>
    </YTooltip>
    <slot name="number"
      ><span class="task-modal__number-text">{{ number }}</span></slot
    >
    <div class="task-modal__header-actions">
      <slot name="before-share" />
      <YTooltip
        v-if="canShare"
        position="bottom-center"
        size="small"
        :hint="shareHint"
      >
        <YButton
          class="task-modal__header-action"
          type="secondary"
          :aria-label="shareHint"
          :data-testid="`${dataTestid}-LinkBtn`"
          :data-tour-id="disabled ? undefined : 'TaskDetailHeader-Share'"
          :disabled="disabled"
          @click.stop="emit('share')"
        >
          <YIcon
            color="var(--text-disabled)"
            name="link"
            :height="24"
            :width="24"
          />
        </YButton>
      </YTooltip>
      <YTooltip
        v-if="canDuplicate"
        position="bottom-center"
        size="small"
        :hint="duplicateHint"
      >
        <YButton
          class="task-modal__header-action"
          type="secondary"
          :aria-label="duplicateHint"
          :data-testid="`${dataTestid}-DuplicateBtn`"
          :disabled="disabled"
          @click.stop="emit('duplicate')"
        >
          <YIcon
            color="var(--text-disabled)"
            name="copy"
            :height="24"
            :width="24"
          />
        </YButton>
      </YTooltip>
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ITaskDetailHeaderProps } from './interface/task-detail-layout';

withDefaults(defineProps<ITaskDetailHeaderProps>(), {
  canShare: false,
  canDuplicate: false,
  disabled: false,
  shareHint: 'Поделиться задачей',
  duplicateHint: 'Копировать сделку',
  dataTestid: 'ModalTask'
});

const emit = defineEmits<{
  'toggle-expanded': [];
  share: [];
  duplicate: [];
}>();
</script>

<style scoped>
.task-modal__header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
}

.task-modal__header :deep(.task-modal__number-text) {
  font-size: 14px;
  color: var(--text-secondary);
}

.task-modal__header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}

.task-modal__header :deep(.task-modal__header-action),
.task-modal__expand-btn {
  width: 42px;
  min-height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
</style>
