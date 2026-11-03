<template>
  <span v-if="canEdit" class="workload-workday-editor">
    <YPopover :is-show="isOpen" @close="close">
      <template #trigger>
        <YTooltip
          class="workload-workday-editor__tooltip"
          hint="Установка рабочих часов"
          position="top-center"
          title=""
          :is-can-show="!isOpen"
        >
          <button
            ref="triggerElement"
            class="workload-workday-editor__trigger"
            type="button"
            :aria-expanded="isOpen"
            :aria-label="`Продолжительность рабочего дня на ${dateLabel}`"
            @click.stop="open"
          >
            <svg
              aria-hidden="true"
              fill="none"
              focusable="false"
              height="20"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.75"
              viewBox="0 0 24 24"
              width="20"
            >
              <path d="M18.94 11.5A8.5 8.5 0 1 0 11.5 18.94" />
              <path d="M10.5 5.5V10.5L14 12.25" />
              <path
                class="workload-workday-editor__plus"
                d="M17.5 13.5V21.5M13.5 17.5H21.5"
              />
            </svg>
          </button>
        </YTooltip>
      </template>

      <form
        ref="formElement"
        class="workload-workday-editor__form"
        :aria-busy="isSaving"
        @click.stop
        @keydown.esc.stop.prevent="close"
        @submit.prevent="save"
      >
        <h3 class="workload-workday-editor__title">
          Установка рабочих часов<br />{{ dateLabel }}
        </h3>
        <div ref="durationFields" class="workload-workday-editor__duration">
          <label class="workload-workday-editor__field">
            Часы
            <YInputNumber
              class="workload-workday-editor__number"
              data-testid="Workday-Hours"
              input-message=""
              required
              :disabled="isSaving"
              :max="16"
              :min="0"
              :model-value="hours === '' ? undefined : Number(hours)"
              @click.prevent
              @update:model-value="hours = $event"
            />
          </label>
          <label class="workload-workday-editor__field">
            Минуты
            <YInputNumber
              class="workload-workday-editor__number"
              data-testid="Workday-Minutes"
              input-message=""
              required
              :disabled="isSaving"
              :max="Number(hours) >= 16 ? 0 : 59"
              :min="0"
              :model-value="minutes === '' ? undefined : Number(minutes)"
              @click.prevent
              @update:model-value="minutes = $event"
            />
          </label>
        </div>
        <span class="workload-workday-editor__hint">
          От 0 до 16 часов. Начало в 08:00 МСК, обед 13:00-13:30. Изменение
          только на этот день.<br />0 часов – выходной.
        </span>
        <span
          v-if="error"
          class="workload-workday-editor__error"
          role="alert"
          >{{ error }}</span
        >
        <div class="workload-workday-editor__actions">
          <YButton
            size="small"
            type="outline"
            :disabled="isSaving"
            @click.prevent="close"
            >Отменить</YButton
          >
          <YButton
            size="small"
            :disabled="isSaving || !isValidDuration"
            @click.prevent="save"
          >
            {{ isSaving ? 'Сохранение…' : 'Добавить' }}
          </YButton>
        </div>
      </form>
    </YPopover>
  </span>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { getWorkDayIntervals, ResourceWorkdaySchema } from '@pksep/zod-shared';
import useProductionTask from '@/api/production-task';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  IWorkloadWorkdayEditorEmit,
  IWorkloadWorkdayEditorProps
} from './interface';

defineOptions({ name: 'WorkloadWorkdayEditor' });

const props = defineProps<IWorkloadWorkdayEditorProps>();
const emit = defineEmits<IWorkloadWorkdayEditorEmit>();
const { fetchSetResourceWorkday } = useProductionTask();
const permissions = usePermissionsStore();
const isOpen = ref(false);
const isSaving = ref(false);
const hours = ref<number | string>(8);
const minutes = ref<number | string>(0);
const durationFields = ref<HTMLDivElement | null>(null);
const triggerElement = ref<HTMLButtonElement | null>(null);
const formElement = ref<HTMLFormElement | null>(null);
const error = ref('');
// Дата нормы — календарный ключ МСК; не преобразуем её в часовой пояс браузера.
const dateLabel = computed<string>(() =>
  props.workDate.split('-').reverse().join('.')
);

const canEdit = computed<boolean>(() =>
  permissions.canRequirement({ resource: 'production.tasks', action: 'update' })
);
const durationMinutes = computed<number>(
  () => Number(hours.value) * 60 + Number(minutes.value)
);

watch(
  [hours, minutes],
  (): void => {
    // Ограничиваем всю смену до 16:00 до валидации и отправки формы.
    if (Number(hours.value) >= 16 && Number(minutes.value) > 0) {
      minutes.value = 0;
    }
  },
  { flush: 'sync' }
);

const isValidDuration = computed<boolean>(
  () =>
    hours.value !== '' &&
    minutes.value !== '' &&
    Number.isInteger(Number(hours.value)) &&
    Number.isInteger(Number(minutes.value)) &&
    Number(hours.value) >= 0 &&
    Number(minutes.value) >= 0 &&
    Number(minutes.value) <= 59 &&
    durationMinutes.value <= 16 * 60
);

/** Открывает норму выбранного дня, сохраняя нулевую смену без подмены на 8 часов. */
const open = async (): Promise<void> => {
  // API возвращает фактическую норму; для прежнего ответа используем общий календарь.
  if (!canEdit.value || isSaving.value) return;

  const workdayMinutes =
    props.workdayMinutes ??
    getWorkDayIntervals(new Date(`${props.workDate}T08:00:00+03:00`)).reduce(
      (sum, [start, end]) => sum + (end.getTime() - start.getTime()) / 60000,
      0
    );
  // Разделяем сохранённые минуты без дробных часов и повторного округления.
  hours.value = Math.floor(workdayMinutes / 60);
  minutes.value = workdayMinutes % 60;
  error.value = '';
  isOpen.value = true;
  await nextTick();
  const hoursInput = durationFields.value?.querySelector('input');
  hoursInput?.focus();
  hoursInput?.select();
};

/** Закрывает форму, если сервер ещё не начал сохранять норму. */
const close = (): void => {
  // Во время запроса сохраняем форму, чтобы не потерять результат операции.
  if (!isSaving.value) isOpen.value = false;
};

/** Закрывает редактор снаружи, даже если таблица останавливает всплытие клика. */
const handleOutsideClick = (event: MouseEvent): void => {
  const path = event.composedPath();
  // Форма портируется в body, поэтому проверяем её отдельно от кнопки открытия.
  if (
    path.some(
      target => target === triggerElement.value || target === formElement.value
    )
  )
    return;

  // Закрытие не отменяет запущенное сохранение и последующее обновление таблицы.
  isOpen.value = false;
};

watch(isOpen, (isShown): void => {
  // Слушатель нужен только открытому редактору, а не каждой ячейке таблицы.
  if (isShown) document.addEventListener('click', handleOutsideClick, true);
  else document.removeEventListener('click', handleOutsideClick, true);
});

onBeforeUnmount((): void => {
  // Удаляем обработчик и при уходе со страницы с открытой формой.
  document.removeEventListener('click', handleOutsideClick, true);
});

/** Сохраняет минуты выбранного ресурса и сообщает таблице о завершённом пересчёте. */
const save = async (): Promise<void> => {
  // Проверяем те же границы и контракт, которые использует сервер.
  if (!canEdit.value || isSaving.value || !isValidDuration.value) return;

  const result = ResourceWorkdaySchema.safeParse({
    entityType: props.entityType,
    resourceId: props.resourceId,
    workDate: props.workDate,
    minutes: durationMinutes.value
  });

  if (!result.success) {
    error.value = 'Проверьте дату и продолжительность рабочего дня';
    return;
  }

  isSaving.value = true;
  error.value = '';

  try {
    // Штатный endpoint сохраняет норму и пересчитывает очередь ресурса.
    await fetchSetResourceWorkday(result.data);
    isOpen.value = false;
    emit('saved');
  } catch {
    // При ошибке не закрываем форму и не выдаём несохранённое значение за новое.
    error.value = 'Не удалось сохранить рабочий день. Повторите попытку.';
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
.workload-workday-editor {
  display: inline-flex;
}
.workload-workday-editor__tooltip {
  display: inline-flex;
}
.workload-workday-editor__trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 2px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  opacity: 0;
}
/* В :global помещаем весь селектор, иначе Vue удаляет селектор кнопки. */
:global(td:hover .workload-workday-editor__trigger),
.workload-workday-editor:focus-within .workload-workday-editor__trigger,
.workload-workday-editor__trigger[aria-expanded='true'] {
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
/* Попап портируется в body; правило затрагивает только этот редактор. */
:global(.popover-yui-kit__content:has(> .workload-workday-editor__form)) {
  border: 0;
  border-radius: 10px;
}
.workload-workday-editor__form {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: min(460px, calc(100vw - 32px));
  padding: 25px;
  color: var(--text-primary);
  background: var(--surface-main-modal);
  font-size: 14px;
  line-height: 19px;
  text-align: left;
  white-space: normal;
}
.workload-workday-editor__title {
  margin: 0;
  font-size: 18px;
  font-weight: 400;
  line-height: 22px;
}
.workload-workday-editor__duration {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.workload-workday-editor__field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 10px;
}
.workload-workday-editor__number {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0;
  background: var(--table-surface-header);
}
.workload-workday-editor__number :deep(input) {
  width: 100%;
  min-width: 0;
  padding: 10px 6px;
}
.workload-workday-editor__hint {
  font-size: 12px;
  line-height: 14px;
  color: var(--text-disabled);
}
.workload-workday-editor__error {
  color: var(--status-errorDark);
}
.workload-workday-editor__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.workload-workday-editor__actions :deep(button) {
  height: 30px;
  min-height: 30px;
  padding: 5px 7px;
  line-height: 18px;
}
@media (hover: none) {
  .workload-workday-editor__trigger {
    opacity: 1;
  }
}
</style>
