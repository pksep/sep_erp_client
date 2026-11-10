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

      <div class="manual-start-time-modal__editors">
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

          <YTimePicker
            ref="timePicker"
            inline
            :model-value="state.selectedDate"
            @update:model-value="handleTimeChange"
          />
        </div>
      </div>

      <div class="manual-start-time-modal__actions">
        <YButton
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
          v-if="props.showReset"
          class="manual-start-time-modal__reset"
          :disabled="!props.isManualStartTime || props.submitting"
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.secondary"
          @click="resetStartTime"
        >
          Сбросить
        </YButton>

        <YButton
          :disabled="!state.selectedDate || props.submitting"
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
  IManualStartTimeModalEmit,
  IManualStartTimeModalProps
} from '@/components/ProductionTask/interface/manual-start-time-modal';
import {
  Button as YButton,
  ButtonTypeEnum,
  Icon as YIcon,
  IconNameEnum,
  Modal as YModal,
  SizesEnum,
  TimePicker as YTimePicker
} from '@pksep/yui';
import { reactive, useTemplateRef, watch } from 'vue';

defineOptions({ name: 'ManualStartTimeModal' });

const props = withDefaults(defineProps<IManualStartTimeModalProps>(), {
  isManualStartTime: false,
  title: 'Начало работ по операции',
  showReset: true,
  submitting: false,
  open: false,
  startTime: null
});
const emit = defineEmits<IManualStartTimeModalEmit>();
const timePicker =
  useTemplateRef<InstanceType<typeof YTimePicker>>('timePicker');
const state = reactive<{ selectedDate: Date | null }>({
  selectedDate: null
});
const calendarIcons = [
  { slot: 'months-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'years-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'icon-left-button', name: IconNameEnum.chevronLeft },
  { slot: 'icon-right-button', name: IconNameEnum.chevronRight },
  { slot: 'years-icon-left', name: IconNameEnum.chevronLeft },
  { slot: 'years-icon-right', name: IconNameEnum.chevronRight }
];

/** Закрывает окно без изменения времени. */
const closeModal = (): void => {
  if (props.submitting) return;

  // Родитель хранит выбранную строку и очищает её после закрытия.
  emit('unmount-close');
};

/** Меняет день, сохраняя время из текущего черновика. */
const handleCalendarChange = (
  event: CustomEvent<IManualStartTimeCalendarChange>
): void => {
  const date = event.detail.date;

  // События навигации и пустые значения не меняют выбранную дату.
  if (!date || Number.isNaN(date.getTime())) return;

  const selectedDate = new Date(date);

  // Календарь возвращает полночь; время задаётся отдельным inline-редактором.
  selectedDate.setHours(
    state.selectedDate?.getHours() ?? 0,
    state.selectedDate?.getMinutes() ?? 0,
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
  // Пустую дату нельзя сохранить как ручное значение.
  if (!state.selectedDate || props.submitting) return;

  // Сервер дополнительно нормализует дату по производственному календарю.
  emit('unmount-submit', new Date(state.selectedDate));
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
