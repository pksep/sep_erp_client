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

      <div class="task-time-modal__field">
        <span>Сотрудник</span>
        <YBaseFilter
          v-model="state.userId"
          default-option="Выберите сотрудника"
          title=""
          is-search
          :data-testid="`${props.dataTestid}-Employee`"
          :disabled="props.isSaving"
          :options="employeeOptions"
        />
      </div>
      <p v-if="usersError" role="alert">{{ usersError }}</p>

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
          v-permission-disabled="savePermission"
          size="small"
          type="primary"
          :aria-busy="props.isSaving"
          :data-testid="`${props.dataTestid}-SaveBtn`"
          :disabled="props.isSaving || !durationMinutes || !selectedEmployee"
          @click="handleSave"
        >
          Добавить
        </YButton>
      </div>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  PROJECTS_PERMISSIONS,
  TIME_TRACKING_CREATE_PERMISSION
} from '@/utils/permissions/permission-policies';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import type {
  ICreateTaskTimeEntryPayload,
  IModalTaskTimeProps
} from '@/views/TaskBoard/interface/task-time';

defineOptions({ name: 'ModalTaskTime' });

const props = withDefaults(defineProps<IModalTaskTimeProps>(), {
  dataTestid: 'ModalTaskTime',
  isSaving: false,
  standalone: false
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-save', payload: ICreateTaskTimeEntryPayload): void;
}>();

const state = reactive({
  userId: '',
  comment: '',
  hours: 0,
  minutes: 0
});

const projects = useTaskBoardProjectsStore();
const usersError = ref('');
const employeeOptions = computed(() => {
  if (!props.users) return projects.usersOptions;

  const self = projects.usersOptions.find(
    user => user.key === projects.currentBoardUserId
  );
  const options = [...props.users];

  if (self && !options.some(user => user.key === self.key))
    options.unshift(self);

  return options;
});
const selectedEmployee = computed(() =>
  employeeOptions.value.find(user => user.key === state.userId)
);
const savePermission = computed(() =>
  props.standalone
    ? TIME_TRACKING_CREATE_PERMISSION
    : PROJECTS_PERMISSIONS.create
);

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
  if (!durationMinutes.value || props.isSaving || !selectedEmployee.value)
    return;
  const comment = state.comment.trim();

  emit('unmount-save', {
    userId: Number(selectedEmployee.value.key),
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
    state.userId = projects.currentBoardUserId ?? '';
    usersError.value = '';
  },
  { immediate: true }
);

watch(
  () => props.open,
  async open => {
    if (!open || projects.usersOptions.length) return;

    const result = await projects.loadUsers();

    if (props.open && !result.ok) usersError.value = result.message;
  },
  { immediate: true }
);

watch(
  () => projects.currentBoardUserId,
  self => {
    if (props.open && !state.userId && self) state.userId = self;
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
