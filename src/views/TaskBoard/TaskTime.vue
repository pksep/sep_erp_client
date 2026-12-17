<template>
  <section
    class="task-time"
    :aria-busy="state.isLoading || state.isLoadingMore"
    :data-testid="props.dataTestid"
  >
    <div class="task-time__actions">
      <YButton
        v-if="!props.readOnly"
        v-permission-disabled="PROJECTS_PERMISSIONS.create"
        class="task-time__add-btn"
        data-tour-id="TaskTime-Add"
        size="small"
        type="primary"
        :data-testid="`${props.dataTestid}-AddBtn`"
        @click="state.isFormOpen = true"
      >
        <template v-slot:left-icon>
          <YIcon name="plus" :height="14" :width="14" />
        </template>
        Добавить время
      </YButton>
    </div>

    <div
      v-if="state.isLoading"
      class="task-time__state"
      :data-testid="`${props.dataTestid}-Loading`"
    >
      <MiniLoader />
    </div>

    <div
      v-else-if="state.error"
      class="task-time__state"
      :data-testid="`${props.dataTestid}-Error`"
    >
      <span>{{ state.error }}</span>
      <YButton type="outline" @click="loadTimeEntries(true)">
        Повторить
      </YButton>
    </div>

    <div
      v-else-if="!state.entries.length"
      class="task-time__state"
      :data-testid="`${props.dataTestid}-Empty`"
    >
      Время выполнения пока не добавлено
    </div>

    <template v-else>
      <ol class="task-time__list">
        <li
          v-for="entry in state.entries"
          :key="entry.id"
          class="task-time__item"
          :data-testid="`${props.dataTestid}-Item-${entry.id}`"
        >
          <div class="task-time__header">
            <BoardUserAvatar
              :image="entry.actor.image"
              :name="getActorName(entry)"
              :size="32"
            />

            <span class="task-time__author">{{ getActorName(entry) }}</span>

            <time
              class="task-time__date"
              :datetime="entry.createdAt"
              :title="formatFullDateTime(entry.createdAt)"
            >
              {{ formatDateTime(entry.createdAt) }}
            </time>
          </div>

          <div class="task-time__description">
            <p class="task-time__line">
              <span>Время выполнения</span>
              <span v-if="entry.comment" class="task-time__comment">
                «{{ entry.comment }}»
              </span>
              <YBadges
                class="task-time__badge"
                disabled
                :text="formatDuration(entry.durationMinutes)"
                :type="BadgesTypeEnum.green"
              />
            </p>
          </div>
        </li>
      </ol>

      <div v-if="state.nextCursor" class="task-time__pagination">
        <YButton
          type="outline"
          :aria-busy="state.isLoadingMore"
          :disabled="state.isLoadingMore"
          @click="loadTimeEntries(false)"
        >
          {{ state.isLoadingMore ? 'Загрузка…' : 'Показать ещё' }}
        </YButton>
      </div>
    </template>

    <ModalTaskTime
      :data-testid="`${props.dataTestid}-Modal`"
      :is-saving="state.isSaving"
      :open="state.isFormOpen"
      :users="props.users"
      @unmount-close="state.isFormOpen = false"
      @unmount-save="createTimeEntry"
    />
  </section>
</template>

<script setup lang="ts">
import { BadgesTypeEnum } from '@pksep/yui';
import { reactive, watch } from 'vue';
import useBoardApi, { extractBoardApiError } from '@/api/board';
import MiniLoader from '@/UI/MiniLoader.vue';
import BoardUserAvatar from '@/views/TaskBoard/BoardUserAvatar.vue';
import ModalTaskTime from '@/views/TaskBoard/ModalTaskTime.vue';
import type {
  ICreateTaskTimeEntryPayload,
  ITaskTimeEntry,
  ITaskTimeProps
} from '@/views/TaskBoard/interface/task-time';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';

defineOptions({ name: 'TaskTime' });

const props = withDefaults(defineProps<ITaskTimeProps>(), {
  dataTestid: 'TaskTime'
});

const totalMinutes = defineModel<number | null>('totalMinutes', {
  default: null
});

const boardApi = useBoardApi();
const { showError } = useBoardNotifications();
const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short'
});
const fullDateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long',
  timeStyle: 'medium'
});
const state = reactive({
  entries: [] as ITaskTimeEntry[],
  error: '',
  isFormOpen: false,
  isLoading: true,
  isLoadingMore: false,
  isSaving: false,
  nextCursor: null as number | null
});

let timeRequestId = 0;

/** Выбирает правильную форму единицы времени для русского числа. */
const pluralize = (value: number, forms: [string, string, string]): string => {
  const remainder100 = value % 100;
  const remainder10 = value % 10;

  if (remainder100 >= 11 && remainder100 <= 14) return forms[2];
  if (remainder10 === 1) return forms[0];
  if (remainder10 >= 2 && remainder10 <= 4) return forms[1];

  return forms[2];
};

/** Форматирует минуты как «20 минут» или «1 час 20 минут». */
const formatDuration = (durationMinutes: number): string => {
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  const parts: string[] = [];

  if (hours) {
    parts.push(`${hours} ${pluralize(hours, ['час', 'часа', 'часов'])}`);
  }
  if (minutes || !hours) {
    parts.push(
      `${minutes} ${pluralize(minutes, ['минута', 'минуты', 'минут'])}`
    );
  }

  return parts.join(' ');
};

/** Возвращает отображаемое имя автора записи. */
const getActorName = (entry: ITaskTimeEntry): string =>
  entry.actor.login || entry.actor.initial || 'Система';

/** Форматирует компактные дату и время записи. */
const formatDateTime = (value: string): string => {
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? value : dateTimeFormatter.format(date);
};

/** Форматирует точную дату для подсказки. */
const formatFullDateTime = (value: string): string => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : fullDateTimeFormatter.format(date);
};

/** Загружает первую или следующую страницу записей времени. */
const loadTimeEntries = async (reset: boolean): Promise<void> => {
  const requestId = reset ? ++timeRequestId : timeRequestId;
  state.error = '';
  state.isLoading = reset;
  state.isLoadingMore = !reset;

  if (reset) {
    state.entries = [];
    state.nextCursor = null;
    totalMinutes.value = null;
  }

  const result = await boardApi.fetchTaskTimeEntries(
    props.taskId,
    reset ? null : state.nextCursor
  );

  if (requestId !== timeRequestId) return;

  if (!result.ok || !result.data || !Array.isArray(result.data.items)) {
    state.error = 'Не удалось загрузить время выполнения';
    state.isLoading = false;
    state.isLoadingMore = false;
    return;
  }

  state.entries = reset
    ? result.data.items
    : [...state.entries, ...result.data.items];
  state.nextCursor = result.data.nextCursor;

  if (reset && result.data.totalMinutes !== undefined) {
    // Полный итог не зависит от количества показанных страниц.
    totalMinutes.value = result.data.totalMinutes;
  } else if (totalMinutes.value === null && state.nextCursor === null) {
    // На прежней версии сервера сумму можно показать после всей истории.
    totalMinutes.value = state.entries.reduce(
      (sum, entry) => sum + entry.durationMinutes,
      0
    );
  }

  state.isLoading = false;
  state.isLoadingMore = false;
};

/** Сохраняет новую запись и сразу добавляет её в начало списка. */
const createTimeEntry = async (
  payload: ICreateTaskTimeEntryPayload
): Promise<void> => {
  if (state.isSaving) return;
  state.isSaving = true;

  const taskId = props.taskId;
  const result = await boardApi.createTaskTimeEntry(taskId, payload);

  if (taskId !== props.taskId) return;

  state.isSaving = false;

  if (!result.ok || !result.data) {
    showError(
      extractBoardApiError(result.data, 'Не удалось добавить время выполнения')
    );
    return;
  }

  state.isFormOpen = false;

  if (state.isLoading || state.error) {
    // Снимок после сохранения заменяет прерванную или устаревшую загрузку.
    await loadTimeEntries(true);
    return;
  }

  const entry = result.data;
  if (state.entries.some(item => item.id === entry.id)) return;

  state.entries = [entry, ...state.entries];

  if (totalMinutes.value !== null) {
    totalMinutes.value += entry.durationMinutes;
  }
};

watch(
  () => props.taskId,
  () => {
    state.isFormOpen = false;
    state.isSaving = false;
    void loadTimeEntries(true);
  },
  { immediate: true }
);
</script>

<style scoped>
.task-time {
  width: 100%;
  min-width: 0;
  color: var(--text-primary);
}

.task-time__actions {
  display: flex;
  justify-content: flex-end;
  padding-bottom: 12px;
}

.task-time__add-btn {
  transform: scale(0.75);
  transform-origin: right center;
}

.task-time__state {
  display: flex;
  min-height: 160px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px dashed var(--border-color, #e8e8e8);
  border-radius: 8px;
  background: var(--surface-input-secondary);
  color: var(--text-secondary);
  font-size: 14px;
  text-align: center;
}

.task-time__list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.task-time__item {
  box-sizing: border-box;
  min-height: 67px;
  padding: 16px;
  border-bottom: 1px solid var(--border-color, #e7e7e7);
}

.task-time__item:first-child {
  border-top: 1px solid var(--border-color, #e7e7e7);
}

.task-time__header {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.task-time__author {
  min-width: 0;
  overflow: hidden;
  color: var(--text-primary);
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-time__date {
  flex: 0 0 auto;
  margin-left: 4px;
  color: var(--text-secondary);
  font-size: 12px;
  white-space: nowrap;
}

.task-time__description {
  padding-left: 38px;
  margin-top: 6px;
}

.task-time__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  margin: 0;
  color: var(--text-primary);
  font-size: 13px;
  line-height: 18px;
}

.task-time__comment {
  color: var(--text-primary);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.task-time__badge {
  flex: 0 0 auto;
}

.task-time__pagination {
  display: flex;
  justify-content: center;
  padding: 16px;
}

@media (max-width: 560px) {
  .task-time__header {
    flex-wrap: wrap;
  }

  .task-time__date {
    width: calc(100% - 38px);
    margin-left: 38px;
  }

  .task-time__description {
    padding-left: 0;
  }
}
</style>
