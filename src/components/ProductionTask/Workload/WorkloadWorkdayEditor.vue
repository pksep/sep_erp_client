<template>
  <Teleport v-if="isOpen && canEdit && selection" :to="teleportTarget">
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
        От 0 до 16 часов. Начало в 08:00 МСК, обед 13:00-13:30. Изменение только
        на этот день.<br />0 часов – выходной.
      </span>
      <span v-if="error" class="workload-workday-editor__error" role="alert">{{
        error
      }}</span>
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
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import { createPopper } from '@popperjs/core';
import { getWorkDayIntervals, ResourceWorkdaySchema } from '@pksep/zod-shared';
import useProductionTask from '@/api/production-task';
import { usePermissionsStore } from '@/stores/permissions';
import type {
  IWorkloadWorkdayEditorEmit,
  IWorkloadWorkdaySelection
} from './interface';

defineOptions({ name: 'WorkloadWorkdayEditor' });

const emit = defineEmits<IWorkloadWorkdayEditorEmit>();
const { fetchSetResourceWorkday } = useProductionTask();
const permissions = usePermissionsStore();
const isOpen = ref(false);
const isSaving = ref(false);
const hours = ref<number | string>(8);
const minutes = ref<number | string>(0);
const durationFields = ref<HTMLDivElement | null>(null);
const formElement = ref<HTMLFormElement | null>(null);
// DOM-кнопка и данные выбранного дня не должны становиться глубоким reactive-объектом.
const selection = shallowRef<IWorkloadWorkdaySelection | null>(null);
const error = ref('');
// Дата нормы — календарный ключ МСК; не преобразуем её в часовой пояс браузера.
const dateLabel = computed<string>(
  () => selection.value?.workDate.split('-').reverse().join('.') ?? ''
);

const canEdit = computed<boolean>(() =>
  permissions.canRequirement({ resource: 'production.tasks', action: 'update' })
);
const activeTrigger = computed<HTMLButtonElement | null>(() =>
  isOpen.value && canEdit.value ? selection.value?.trigger ?? null : null
);
const teleportTarget = computed<Element | string>(
  () => selection.value?.trigger.closest('dialog') ?? 'body'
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
const open = async (selected: IWorkloadWorkdaySelection): Promise<void> => {
  // API возвращает фактическую норму; для прежнего ответа используем общий календарь.
  if (!canEdit.value || isSaving.value || !selected.trigger.isConnected) return;

  const workdayMinutes =
    selected.workdayMinutes ??
    getWorkDayIntervals(new Date(`${selected.workDate}T08:00:00+03:00`)).reduce(
      (sum, [start, end]) => sum + (end.getTime() - start.getTime()) / 60000,
      0
    );
  // Разделяем сохранённые минуты без дробных часов и повторного округления.
  selection.value = selected;
  hours.value = Math.floor(workdayMinutes / 60);
  minutes.value = workdayMinutes % 60;
  error.value = '';
  isOpen.value = true;
  await nextTick();

  // Быстрый переход к другой кнопке не должен фокусировать уже закрытую форму.
  if (!isOpen.value || selection.value !== selected) return;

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
      target => target === activeTrigger.value || target === formElement.value
    )
  )
    return;

  // Закрытие не отменяет запущенное сохранение и последующее обновление таблицы.
  isOpen.value = false;
};

// Позиционирование и подписки создаются только для одной открытой формы таблицы.
watch(
  [activeTrigger, formElement],
  ([trigger, form], _previous, onCleanup): void => {
    if (!trigger || !form) return;

    // Popper уже используется в проекте: учитывает прокрутку и края окна.
    const positioner = createPopper(trigger, form, {
      strategy: 'fixed',
      placement: 'bottom-start',
      modifiers: [
        { name: 'offset', options: { offset: [0, 10] } },
        { name: 'flip', options: { fallbackPlacements: ['top-start'] } },
        { name: 'preventOverflow', options: { padding: 8 } }
      ]
    });
    const visibilityObserver = new IntersectionObserver((entries): void => {
      // Закрываем форму при удалении или уходе её кнопки за границы таблицы.
      if (entries.some(entry => !entry.isIntersecting)) isOpen.value = false;
    });
    const sizeObserver = new ResizeObserver((): void => {
      // Ошибка сохранения может изменить высоту уже открытой формы.
      void positioner.update();
    });

    visibilityObserver.observe(trigger);
    sizeObserver.observe(form);
    document.addEventListener('click', handleOutsideClick, true);

    onCleanup((): void => {
      // Смена кнопки, закрытие и размонтирование освобождают все подписки.
      positioner.destroy();
      visibilityObserver.disconnect();
      sizeObserver.disconnect();
      document.removeEventListener('click', handleOutsideClick, true);
    });
  },
  { flush: 'post' }
);

/** Сохраняет минуты выбранного ресурса и сообщает таблице о завершённом пересчёте. */
const save = async (): Promise<void> => {
  // Проверяем те же границы и контракт, которые использует сервер.
  const selected = selection.value;

  if (!canEdit.value || isSaving.value || !isValidDuration.value || !selected)
    return;

  const result = ResourceWorkdaySchema.safeParse({
    entityType: selected.entityType,
    resourceId: selected.resourceId,
    workDate: selected.workDate,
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

defineExpose({ open, activeTrigger });
</script>

<style scoped>
.workload-workday-editor__form {
  position: fixed;
  z-index: 20;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: min(460px, calc(100vw - 32px));
  padding: 25px;
  max-height: calc(100dvh - 16px);
  overflow-x: hidden;
  overflow-y: auto;
  border: 0;
  border-radius: 10px;
  box-shadow: 0 4px 9.8px #0000000d;
  color: var(--text-primary);
  background: var(--surface-main-modal);
  font-size: 14px;
  line-height: 19px;
  text-align: left;
  white-space: normal;
}
/* Форма не остаётся поверх таблицы, если её кнопка уже скрыта прокруткой. */
.workload-workday-editor__form[data-popper-reference-hidden] {
  visibility: hidden;
  pointer-events: none;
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
</style>
