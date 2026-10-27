<template>
  <YModal
    class="task-time-modal"
    position="center"
    width="min(460px, calc(100vw - 32px))"
    :data-testid="props.dataTestid"
    :open="props.open"
    @close="handleClose"
  >
    <div class="task-time-modal__content">
      <h3 class="task-time-modal__title">Добавить время</h3>

      <div class="task-time-modal__duration">
        <label class="task-time-modal__field">
          <span>Часы</span>
          <YInputNumber
            v-model="state.hours"
            class="minor task-time-modal__number"
            :data-testid="`${props.dataTestid}-HoursInput`"
            :max="8759"
            :min="0"
          />
        </label>

        <label class="task-time-modal__field">
          <span>Минуты</span>
          <YInputNumber
            v-model="state.minutes"
            class="minor task-time-modal__number"
            :data-testid="`${props.dataTestid}-MinutesInput`"
            :max="59"
            :min="0"
          />
        </label>
      </div>

      <label class="task-time-modal__field">
        <span>Комментарий</span>
        <YTextarea
          v-model="state.comment"
          class="task-time-modal__comment"
          maxlength="2000"
          placeholder="Добавьте комментарий"
          type="minor"
          :data-testid="`${props.dataTestid}-CommentInput`"
        />
      </label>

      <div class="task-time-modal__buttons">
        <YButton size="small" type="outline" @click="handleClose">
          Отменить
        </YButton>
        <YButton
          v-permission-disabled="PROJECTS_PERMISSIONS.create"
          size="small"
          type="primary"
          :aria-busy="props.isSaving"
          :data-testid="`${props.dataTestid}-SaveBtn`"
          :disabled="props.isSaving || !durationMinutes"
          @click="handleSave"
        >
          Добавить
        </YButton>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { ICreateTaskTimeEntryPayload } from '@/views/TaskBoard/interface/task-time';

defineOptions({ name: 'ModalTaskTime' });

interface IModalTaskTimeProps {
  dataTestid?: string;
  isSaving?: boolean;
  open: boolean;
}

const props = withDefaults(defineProps<IModalTaskTimeProps>(), {
  dataTestid: 'ModalTaskTime',
  isSaving: false
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-save', payload: ICreateTaskTimeEntryPayload): void;
}>();

const state = reactive({
  comment: '',
  hours: 0,
  minutes: 0
});

const durationMinutes = computed((): number => {
  const hours = Math.max(0, Number(state.hours) || 0);
  const minutes = Math.min(59, Math.max(0, Number(state.minutes) || 0));

  return hours * 60 + minutes;
});

/** Закрывает форму без сохранения. */
const handleClose = (): void => {
  if (!props.isSaving) emit('unmount-close');
};

/** Передаёт нормализованную длительность родительскому компоненту. */
const handleSave = (): void => {
  if (!durationMinutes.value || props.isSaving) return;
  const comment = state.comment.trim();

  emit('unmount-save', {
    durationMinutes: durationMinutes.value,
    ...(comment ? { comment } : {})
  });
};

watch(
  () => props.open,
  open => {
    if (!open) return;

    state.comment = '';
    state.hours = 0;
    state.minutes = 0;
  }
);
</script>

<style scoped>
.task-time-modal__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.task-time-modal__title {
  margin: 0;
  color: var(--text-primary);
  font-size: 20px;
}

.task-time-modal__duration {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.task-time-modal__field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
  color: var(--text-primary);
  font-size: 14px;
}

/* Все поля добавления времени оформлены как поля редактирования проекта. */
.task-time-modal__number.input-yui-kit,
.task-time-modal__comment.input-yui-kit {
  background-color: var(--table-surface-header);
}

.task-time-modal__number {
  width: 100%;
}

.task-time-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 480px) {
  .task-time-modal__duration {
    grid-template-columns: 1fr;
  }
}
</style>
