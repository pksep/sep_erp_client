<template>
  <YModal
    aria-labelledby="manual-start-time-modal-title"
    class="manual-start-time-modal"
    position="center"
    width="min(586px, calc(100vw - 32px))"
    :open="props.open"
    @close="closeModal"
  >
    <section class="manual-start-time-modal__content">
      <h3
        id="manual-start-time-modal-title"
        class="manual-start-time-modal__title"
      >
        {{ props.title }}
      </h3>

      <label v-if="props.queueEnabled" class="manual-start-time-modal__mode">
        Тип расчёта
        <select v-model="queueMode" :disabled="props.submitting">
          <option value="automatic">Автоматический</option>
          <option value="manual">Остальные</option>
        </select>
      </label>

      <div v-if="props.queueEnabled && queueMode === 'automatic'" class="manual-start-time-modal__editors">
        <div class="manual-start-time-modal__queue" role="radiogroup" aria-label="Точка вставки в очередь">
          <p v-if="!props.queueSnapshot">Загрузка доступных дат…</p>
          <template v-else>
            <label>
              <input v-model="selectedQueueKey" type="radio" value="start" :disabled="props.submitting" />
              В начало — {{ formatQueueTime(props.queueSnapshot.queueStart) }}
            </label>
            <label v-for="item in props.queueSnapshot.items" :key="queueKey(item)">
              <input v-model="selectedQueueKey" type="radio" :value="queueKey(item)" :disabled="props.submitting" />
              {{ formatQueueTime(item.availableStart) }} · после {{ item.label }}
            </label>
          </template>
        </div>
        <div aria-live="polite">
          <p>Работа начнётся</p>
          <output>{{ formatQueueTime(selectedQueueTime) }}</output>
        </div>
      </div>

      <div v-else class="manual-start-time-modal__editors">
        <div aria-labelledby="manual-start-time-date-label" role="group">
          <div
            id="manual-start-time-date-label"
            class="manual-start-time-modal__label"
          >
            Установка даты
          </div>

          <!-- Тот же inline-календарь, который использует YCalendar внутри попапа. -->
          <component
            :is="'col-cal'"
            data-testid="ManualStartTimeModal-Calendar"
            locale="ru-RU"
            :date.prop="state.selectedDate"
            @change-date="handleCalendarChange"
          >
            <YIcon
              v-for="icon in calendarIcons"
              :key="icon.slot"
              v-bind="icon"
              :height="16"
              :width="16"
            />
          </component>
        </div>

        <div aria-labelledby="manual-start-time-time-label" role="group">
          <div
            id="manual-start-time-time-label"
            class="manual-start-time-modal__label"
          >
            Установка времени
          </div>

          <div
            ref="timeEditor"
            class="manual-start-time-modal__time-editor"
            @keydown.enter="handleTimeEnter"
          >
            <YTimePicker
              ref="timePicker"
              class="manual-start-time-modal__time-picker"
              inline
              :disabled="props.submitting"
              :model-value="state.selectedDate"
              @update:model-value="handleTimeChange"
            />

            <div class="manual-start-time-modal__additions">
              <div v-for="field in additionalTimeFields" :key="field.unit">
                <div
                  class="manual-start-time-modal__addition-label"
                  @click="openAdditionalTime(field.unit)"
                >
                  <span>{{ field.label }}</span>
                  <YButton
                    class="manual-start-time-modal__add"
                    :aria-controls="`${editorId}-${field.unit}`"
                    :aria-expanded="state.additions[field.unit].isOpen"
                    :aria-label="field.inputLabel"
                    :data-testid="`ManualStartTimeModal-Add-${field.unit}`"
                    :disabled="props.submitting"
                    :size="SizesEnum.little"
                    :type="ButtonTypeEnum.ghost"
                  >
                    <YIcon
                      aria-hidden="true"
                      :height="20"
                      :name="IconNameEnum.plus"
                      :width="20"
                    />
                  </YButton>
                </div>

                <YInputNumber
                  v-if="state.additions[field.unit].isOpen"
                  :id="`${editorId}-${field.unit}`"
                  class="manual-start-time-modal__addition-input"
                  is-integer
                  :data-testid="`ManualStartTimeModal-Additional-${field.unit}`"
                  :disabled="props.submitting"
                  :input-message="field.inputLabel"
                  :max="field.max"
                  :min="0"
                  :model-value="state.additions[field.unit].value"
                  @update:model-value="
                    value => updateAdditionalTime(field.unit, value)
                  "
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="manual-start-time-modal__actions">
        <YButton
          v-if="!props.queueEnabled || queueMode === 'manual'"
          aria-label="Переключить ввод времени"
          class="manual-start-time-modal__clock"
          :aria-pressed="timePicker?.isClockOpen ?? false"
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.ghost"
          @click="toggleClock"
        >
          <YIcon
            :name="
              timePicker?.isClockOpen
                ? IconNameEnum.keyboard
                : IconNameEnum.time
            "
          />
        </YButton>

        <YButton
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.ghost"
          @click="closeModal"
        >
          Отменить
        </YButton>

        <YButton
          v-if="props.showReset && !props.queueEnabled"
          class="manual-start-time-modal__reset"
          :disabled="!props.isManualStartTime || props.submitting"
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.secondary"
          @click="resetStartTime"
        >
          Сбросить
        </YButton>

        <YButton
          :disabled="props.submitting || (props.queueEnabled && queueMode === 'automatic' ? !props.queueSnapshot || props.queueSnapshot.pending : !state.selectedDate)"
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.primary"
          @click="saveStartTime"
        >
          Сохранить
        </YButton>
      </div>
    </section>
  </YModal>
</template>

<script setup lang="ts">
import type {
  IManualStartTimeCalendarChange,
  IManualStartTimeDraft,
  IManualStartTimeField,
  IManualStartTimeModalEmit,
  IManualStartTimeModalProps,
  ManualStartTimeUnit
} from '@/components/ProductionTask/interface/manual-start-time-modal';
import {
  Button as YButton,
  ButtonTypeEnum,
  Icon as YIcon,
  IconNameEnum,
  InputNumber as YInputNumber,
  Modal as YModal,
  SizesEnum,
  TimePicker as YTimePicker
} from '@pksep/yui';
import { computed, nextTick, reactive, ref, useId, useTemplateRef, watch } from 'vue';
import type { ResourceQueueRef } from '@pksep/zod-shared';

defineOptions({ name: 'ManualStartTimeModal' });

const props = withDefaults(defineProps<IManualStartTimeModalProps>(), {
  isManualStartTime: false,
  title: 'Начало работ по операции',
  showReset: true,
  submitting: false,
  useWorkCalendar: false,
  open: false,
  startTime: null
});
const emit = defineEmits<IManualStartTimeModalEmit>();
const editorId = useId();
const queueMode = ref<'automatic' | 'manual'>('automatic');
const selectedQueueKey = ref('start');

/** Различает назначения даже при одинаковой дате окончания. */
const queueKey = (item: ResourceQueueRef): string => `${item.operationPositionId}:${item.assignmentId ?? 0}`;
const selectedQueueItem = computed(() => props.queueSnapshot?.items.find(item => queueKey(item) === selectedQueueKey.value));
const selectedQueueTime = computed(() => selectedQueueKey.value === 'start' ? props.queueSnapshot?.queueStart : selectedQueueItem.value?.availableStart);

/** Показывает дату вместе со временем при переходах на другой рабочий день. */
const formatQueueTime = (value: Date | string | null | undefined): string => value
  ? new Date(value).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

watch(() => props.queueSnapshot, (snapshot): void => {
  // При открытии оставляем выбранную операцию после её текущего предшественника.
  selectedQueueKey.value = snapshot?.sourceAfter ? queueKey(snapshot.sourceAfter) : 'start';
});
const timePicker =
  useTemplateRef<InstanceType<typeof YTimePicker>>('timePicker');
const timeEditor = useTemplateRef<HTMLDivElement>('timeEditor');
const state = reactive<IManualStartTimeDraft>({
  selectedDate: null,
  additions: {
    hours: { isOpen: false, value: 0 },
    minutes: { isOpen: false, value: 0 }
  }
});
const additionalTimeFields: IManualStartTimeField[] = [
  { unit: 'hours', label: 'Часы', inputLabel: 'Добавить часы', max: 8760 },
  { unit: 'minutes', label: 'Минуты', inputLabel: 'Добавить минуты', max: 59 }
];
const calendarIcons = [
  { slot: 'months-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'years-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'icon-left-button', name: IconNameEnum.chevronLeft },
  { slot: 'icon-right-button', name: IconNameEnum.chevronRight },
  { slot: 'years-icon-left', name: IconNameEnum.chevronLeft },
  { slot: 'years-icon-right', name: IconNameEnum.chevronRight }
];

/** Раскрывает выбранное поле и переводит фокус на его числовой инпут. */
const openAdditionalTime = async (unit: ManualStartTimeUnit): Promise<void> => {
  if (props.submitting) return;

  // Повторный клик не создаёт новый инпут и не сбрасывает его значение.
  state.additions[unit].isOpen = true;
  await nextTick();

  // Ждём появления инпута, не возвращая фокус в уже закрытое окно.
  if (!props.open || props.submitting) return;

  timeEditor.value
    ?.querySelector<HTMLInputElement>(`[id="${editorId}-${unit}"] input`)
    ?.focus();
};

/** Хранит числовую прибавку отдельно от выбранной исходной даты. */
const updateAdditionalTime = (
  unit: ManualStartTimeUnit,
  value: number | string
): void => {
  const amount = Number(value);
  const field = additionalTimeFields.find(item => item.unit === unit);

  // InputNumber может прислать строку; дробные и отрицательные значения не сохраняем.
  if (
    props.submitting ||
    !field ||
    !Number.isInteger(amount) ||
    amount < 0 ||
    amount > field.max
  )
    return;

  state.additions[unit].value = amount;
};

/** Удаляет прибавку при завершении редактирования или смене строки. */
const clearAdditionalTime = (): void => {
  // Новый сеанс начинается с двух скрытых полей и нулевой прибавки.
  for (const addition of Object.values(state.additions)) {
    addition.isOpen = false;
    addition.value = 0;
  }
};

/** Закрывает окно без изменения времени. */
const closeModal = (): void => {
  if (props.submitting) return;

  // Родитель хранит выбранную строку и очищает её после закрытия.
  emit('unmount-close');
};

/** При смене выбранного дня сбрасывает прежнее время на 08:00. */
const handleCalendarChange = (
  event: CustomEvent<IManualStartTimeCalendarChange>
): void => {
  const date = event.detail.date;

  // События навигации и пустые значения не меняют выбранную дату.
  if (!date || Number.isNaN(date.getTime())) return;

  const selectedDate = new Date(date);
  const previousDate = state.selectedDate;
  const isDifferentDay =
    previousDate && previousDate.toDateString() !== selectedDate.toDateString();

  // Тот же день сохраняет время; первый выбор без черновика остаётся с полуночи.
  selectedDate.setHours(
    isDifferentDay ? 8 : previousDate?.getHours() ?? 0,
    isDifferentDay ? 0 : previousDate?.getMinutes() ?? 0,
    0,
    0
  );
  state.selectedDate = selectedDate;
};

/** Обновляет черновик из ISO-значения штатного редактора времени. */
const handleTimeChange = (value: string | null): void => {
  // Ввод времени использует дату черновика, а при пустой дате — текущий день.
  state.selectedDate = value ? new Date(value) : null;
};

/** Переключает штатный редактор времени между клавиатурой и циферблатом. */
const toggleClock = (): void => {
  // Переключение не сохраняет черновик на сервере.
  timePicker.value?.toggleClock();
};

/** Передаёт выбранное ручное время родительской странице. */
const saveStartTime = (): void => {
  if (props.queueEnabled && queueMode.value === 'automatic') {
    if (props.submitting || !props.queueSnapshot || props.queueSnapshot.pending || !selectedQueueTime.value) return;
    const item = selectedQueueItem.value;
    emit('queue-submit', item ? { operationPositionId: item.operationPositionId, assignmentId: item.assignmentId } : null);

    return;
  }
  // Пустую дату нельзя сохранить как ручное значение.
  if (!state.selectedDate || props.submitting) return;

  const additionalMinutes =
    state.additions.hours.value * 60 + state.additions.minutes.value;

  // ПЗ считает рабочие интервалы на сервере по актуальному графику адресата.
  if (props.useWorkCalendar && additionalMinutes > 0) {
    emit('unmount-submit', new Date(state.selectedDate), additionalMinutes);

    return;
  }

  // Задачи Board сохраняют обычную дату через прежний контракт своего редактора.
  emit(
    'unmount-submit',
    new Date(state.selectedDate.getTime() + additionalMinutes * 60000)
  );
};

/** Сохраняет текущую дату и прибавку по Enter из числового поля времени. */
const handleTimeEnter = (event: KeyboardEvent): void => {
  // Кнопки, автоповтор и подтверждение ввода через IME не запускают сохранение.
  if (
    !(event.target instanceof HTMLInputElement) ||
    event.isComposing ||
    event.repeat
  )
    return;

  event.preventDefault();
  event.stopPropagation();
  saveStartTime();
};

/** Возвращает операцию в automatic-очередь. */
const resetStartTime = (): void => {
  if (props.submitting || !props.showReset || !props.isManualStartTime) return;

  // Null является явной командой сброса ручного переопределения.
  emit('unmount-submit', null);
};

watch(
  [() => props.open, () => props.startTime],
  ([isOpen, startTime]): void => {
    // При каждом открытии календарь начинает с актуального времени строки.
    state.selectedDate = isOpen && startTime ? new Date(startTime) : null;
    queueMode.value = props.isManualStartTime ? 'manual' : 'automatic';
    selectedQueueKey.value = 'start';
    clearAdditionalTime();
  },
  { immediate: true }
);
</script>

<style scoped>
.manual-start-time-modal__content {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 24px;
}

.manual-start-time-modal__mode {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.manual-start-time-modal__queue {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 320px;
  overflow-y: auto;
}

.manual-start-time-modal__title {
  margin: 0 0 20px;
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.manual-start-time-modal__editors {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
}

.manual-start-time-modal__label {
  margin-bottom: 16px;
  font-size: 16px;
  line-height: 20px;
}

.manual-start-time-modal__time-editor {
  display: grid;
  justify-items: center;
  align-content: start;
}

/* Встраиваем штатные часы над прибавкой, а циферблат — под ней. */
.manual-start-time-modal__time-picker,
.manual-start-time-modal__time-picker :deep(.time-picker-dialog),
.manual-start-time-modal__time-picker :deep(.time-picker-dialog-content) {
  display: contents;
}

.manual-start-time-modal__time-editor
  .manual-start-time-modal__time-picker
  :deep(.time-picker-header) {
  grid-row: 1;
  margin: 0;
}

.manual-start-time-modal__time-picker :deep(.time-picker-clock) {
  grid-row: 3;
}

/* Подписи штатных инпутов остаются доступны скринридеру. */
.manual-start-time-modal__time-picker :deep(.time-picker-header label > span),
.manual-start-time-modal__addition-input :deep(legend) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.manual-start-time-modal__additions {
  display: grid;
  grid-row: 2;
  grid-template-columns: 96px 96px;
  gap: 25px;
  margin-top: 7px;
}

.manual-start-time-modal__addition-label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 14px;
  line-height: normal;
}

.manual-start-time-modal__addition-label:has(button:disabled) {
  cursor: default;
}

.manual-start-time-modal__content .manual-start-time-modal__add {
  justify-content: center;
  width: 32px;
  min-width: 32px;
  height: 32px;
  min-height: 32px;
  padding: 0;
  color: var(--text-link);
}

.manual-start-time-modal__content .manual-start-time-modal__addition-input {
  box-sizing: border-box;
  grid-template-columns: minmax(0, 1fr) min-content;
  width: 96px;
  min-width: 0;
  max-width: 96px;
  margin: 8px 0 0;
  background: var(--surface-input-secondary);
}

.manual-start-time-modal__addition-input :deep(input) {
  width: 100%;
  min-width: 0;
  padding: 10px 6px;
}

/* Сохраняем оформление календаря из штатной панели выбора даты и времени. */
.manual-start-time-modal__editors :deep(.calendar) {
  display: block;
  border: 1px solid var(--border-table);
}

.manual-start-time-modal__editors :deep(col-cal-dates)::part(day selected) {
  color: var(--text-brand);
  background: var(--action-secondary-bg);
}

.manual-start-time-modal__reset:disabled {
  color: var(--border-hover);
  background-color: var(--action-secondary-bg);
}

.manual-start-time-modal__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}

.manual-start-time-modal__clock {
  margin-right: auto;
}

@media (max-width: 380px) {
  .manual-start-time-modal__content {
    padding: 16px;
  }

  .manual-start-time-modal__actions {
    flex-wrap: wrap;
  }
}
</style>
