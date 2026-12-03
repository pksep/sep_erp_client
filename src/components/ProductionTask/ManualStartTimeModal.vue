<template>
  <YModal
    aria-labelledby="manual-start-time-modal-title"
    class="manual-start-time-modal"
    position="center"
    :class="{
      'manual-start-time-modal_queue': props.queueEnabled
    }"
    :open="props.open"
    :width="
      isAutomaticQueue
        ? 'min(760px, calc(100vw - 32px))'
        : 'min(600px, calc(100vw - 32px))'
    "
    @close="closeModal"
  >
    <section class="manual-start-time-modal__content">
      <h3
        id="manual-start-time-modal-title"
        class="manual-start-time-modal__title"
      >
        {{ props.title }}
      </h3>

      <YButton
        v-if="props.canMakeAutomatic && !props.queueEnabled"
        class="manual-start-time-modal__promote"
        data-testid="ManualStartTimeModal-MakeAutomatic"
        :disabled="props.submitting"
        :size="SizesEnum.small"
        @click="emit('make-automatic')"
        >Сделать автоматической</YButton
      >

      <YBaseFilter
        v-if="props.queueEnabled"
        aria-label="Тип расчёта"
        class="manual-start-time-modal__mode"
        data-testid="ManualStartTimeModal-Mode"
        role="group"
        title="Тип расчета:"
        :disabled="props.submitting"
        :model-value="queueMode"
        :options="queueModeOptions"
        @update:model-value="changeQueueMode"
      />

      <div
        v-if="isAutomaticQueue"
        class="manual-start-time-modal__queue-layout"
      >
        <div class="manual-start-time-modal__queue-label">Выбор даты</div>
        <div
          aria-label="Точка вставки в очередь"
          class="manual-start-time-modal__queue"
          role="radiogroup"
          :aria-busy="selectionPending"
        >
          <p v-if="!props.queueSnapshot" role="status">
            Загрузка доступных дат…
          </p>
          <template v-else>
            <div aria-hidden="true" class="manual-start-time-modal__queue-head">
              <span>Место и дата</span>
              <span
                v-for="metric in delayColumns"
                :key="metric.key"
                :title="metric.title"
                >{{ metric.title }}</span
              >
            </div>
            <ol class="manual-start-time-modal__queue-list">
              <li v-for="(item, index) in selectionOptions" :key="item.key">
                <label
                  class="manual-start-time-modal__queue-option"
                  :class="{ 'is-selected': selectedQueueKey === item.key }"
                  :title="
                    item.key === 'start'
                      ? formatQueueTime(item.availableStart)
                      : `${formatQueueTime(item.availableStart)} · после ${item.label}`
                  "
                >
                  <input
                    v-model="selectedQueueKey"
                    type="radio"
                    :disabled="
                      props.submitting ||
                      selectionPending ||
                      !item.availableStart
                    "
                    :name="editorId"
                    :value="item.key"
                  />
                  <span class="manual-start-time-modal__option-date">
                    <span>{{ index + 1 }}.</span>
                    <span>
                      <template v-if="item.key === 'start'"
                        >В начало списка
                      </template>
                      <span class="manual-start-time-modal__date-time">{{
                        formatQueueOption(item.availableStart)
                      }}</span>
                      <span
                        v-if="item.key !== 'start'"
                        class="manual-start-time-modal__sr-only"
                        >после {{ item.label }}</span
                      >
                    </span>
                  </span>
                  <RoundCounter
                    v-for="metric in delayColumns"
                    :key="metric.key"
                    class="manual-start-time-modal__delay"
                    :class="{
                      'manual-start-time-modal__delay_empty':
                        item[metric.key] == null
                    }"
                    :title="metric.title"
                  >
                    <span class="manual-start-time-modal__sr-only"
                      >{{ metric.title }}
                    </span>
                    {{
                      item[metric.key] == null
                        ? '-'
                        : getTimeHoursFromMinutes(item[metric.key])
                    }}
                  </RoundCounter>
                </label>
              </li>
            </ol>
          </template>
        </div>
        <div aria-live="polite" class="manual-start-time-modal__queue-result">
          <div
            class="manual-start-time-modal__queue-card manual-start-time-modal__queue-card_new"
          >
            <p>Начало работ начнётся</p>
            <output :title="formatQueueTime(selectedQueueTime)">{{
              formatQueueOption(selectedQueueTime)
            }}</output>
          </div>
          <div class="manual-start-time-modal__queue-card">
            <p>Предыдущее начало работ</p>
            <span :title="formatQueueTime(props.startTime)">{{
              formatQueueOption(props.startTime)
            }}</span>
          </div>
          <p
            v-if="selectionPending"
            class="manual-start-time-modal__pending"
            role="status"
          >
            Пересчёт очереди…
          </p>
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

            <label class="manual-start-time-modal__addition-field">
              <span class="manual-start-time-modal__addition-input-label">
                Смещение времени в часах
              </span>
              <YInputNumber
                :id="`${editorId}-additional-time`"
                class="manual-start-time-modal__addition-input"
                data-testid="ManualStartTimeModal-Additional-time"
                input-message=""
                :disabled="props.submitting"
                :max="8760"
                :min="-8760"
                :model-value="state.additionalHours"
                @update:model-value="updateAdditionalTime"
              />
            </label>
          </div>
        </div>
      </div>

      <div class="manual-start-time-modal__actions">
        <YButton
          v-if="!isAutomaticQueue"
          aria-label="Переключить ввод времени"
          class="manual-start-time-modal__clock"
          :aria-pressed="timePicker?.isClockOpen ?? false"
          :disabled="isAutomaticQueue || props.submitting"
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
          :disabled="!canResetStartTime"
          :size="SizesEnum.little"
          :title="
            props.queueEnabled
              ? 'Сбросить ручную дату и положение только выбранной работы, вернуть исходный тип расчёта'
              : undefined
          "
          :type="ButtonTypeEnum.secondary"
          @click="resetStartTime"
        >
          Сбросить
        </YButton>

        <YButton
          :disabled="
            props.submitting ||
            (isAutomaticQueue
              ? selectionPending || !selectedQueueTime
              : !state.selectedDate)
          "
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
  ResourceQueueRef,
  ResourceQueueSnapshot
} from '@/api/interface/resource-queue-snapshot';

import type {
  IManualStartTimeCalendarChange,
  IManualStartTimeDraft,
  IManualStartTimeModalEmit,
  IManualStartTimeModalProps,
  IManualStartTimeReference,
  ManualStartTimeMode
} from '@/components/ProductionTask/interface/manual-start-time-modal';
import {
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Icon as YIcon,
  IconNameEnum,
  InputNumber as YInputNumber,
  Modal as YModal,
  SizesEnum,
  TimePicker as YTimePicker
} from '@pksep/yui';
import type { IOption } from '@/components/interface';
import RoundCounter from '@/UI/RoundCounter.vue';
import { getTimeHoursFromMinutes } from '@/utils/time';
import { computed, reactive, ref, useId, useTemplateRef, watch } from 'vue';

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
const queueMode = ref<ManualStartTimeMode>('automatic');
const queueModeOptions: IOption<ManualStartTimeMode>[] = [
  { key: 'automatic', value: 'Автоматическая' },
  { key: 'manual', value: 'Остальные' }
];
/** Принимает только одиночный режим и сохраняет блокировку на время отправки. */
const changeQueueMode = (value: string | string[]): void => {
  // Общий dropdown поддерживает множественный выбор; здесь разрешены два режима.
  if (!props.submitting && (value === 'automatic' || value === 'manual')) {
    queueMode.value = value;
  }
};

const isAutomaticQueue = computed((): boolean =>
  Boolean(props.queueEnabled && queueMode.value === 'automatic')
);
const selectionPending = computed(
  (): boolean => !props.queueSnapshot || props.queueSnapshot.pending
);

/** Разрешает сброс только сохранённых настроек открытой работы. */
const canResetStartTime = computed((): boolean => {
  // Общий признак очереди может относиться к другой операции или доле.
  return Boolean(
    props.showReset &&
      !props.submitting &&
      (props.queueEnabled
        ? !selectionPending.value &&
          props.queueSnapshot?.sourceHasResettableChanges === true
        : props.isManualStartTime)
  );
});

const selectedQueueKey = ref('start');

/** Различает назначения даже при одинаковой дате окончания. */
const queueKey = (item: ResourceQueueRef): string =>
  item.taskId
    ? `task:${item.taskId}`
    : `${item.operationPositionId}:${item.assignmentId ?? 0}`;

const delayColumns = [
  {
    key: 'productionDelay',
    title: 'Просрочка изготовления, ч'
  },
  {
    key: 'workStartReadinessDelay',
    title: 'Просрочка готовности начала работ, ч'
  }
] as const;

/** Первый пункт не имеет предшественника, остальные сохраняют порядок сервера. */
const selectionOptions = computed((): IManualStartTimeReference[] => [
  {
    key: 'start',
    label: 'В начало списка',
    availableStart: props.queueSnapshot?.queueStart ?? null
  },
  ...(props.queueSnapshot?.items ?? []).map(item => ({
    ...item,
    key: queueKey(item)
  }))
]);
const selectedQueueItem = computed<
  ResourceQueueSnapshot['items'][number] | undefined
>(() =>
  props.queueSnapshot?.items.find(
    item => queueKey(item) === selectedQueueKey.value
  )
);
const selectedQueueTime = computed<Date | null | undefined>(() =>
  selectedQueueKey.value === 'start'
    ? props.queueSnapshot?.queueStart
    : selectedQueueItem.value?.availableStart
);

/** Показывает дату вместе со временем при переходах на другой рабочий день. */
const formatQueueTime = (value: Date | string | null | undefined): string =>
  value
    ? new Date(value).toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '—';

/** Короткая подпись повторяет плитки макета; полная дата доступна в подсказке. */
const formatQueueOption = (value: Date | string | null | undefined): string => {
  if (!value) return '—';
  const date = new Date(value);
  const month = date
    .toLocaleDateString('ru-RU', { month: 'short' })
    .replace('.', '');
  const time = date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return `${time} (${month[0].toUpperCase()}${month.slice(1)} ${date.getDate()})`;
};

watch(
  () => props.queueSnapshot,
  (snapshot): void => {
    // При открытии оставляем выбранную операцию после её текущего предшественника.
    selectedQueueKey.value = snapshot?.sourceAfter
      ? queueKey(snapshot.sourceAfter)
      : 'start';
  }
);
const timePicker =
  useTemplateRef<InstanceType<typeof YTimePicker>>('timePicker');
const state = reactive<IManualStartTimeDraft>({
  selectedDate: null,
  additionalHours: 0
});
const calendarIcons = [
  { slot: 'months-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'years-popup-icon', name: IconNameEnum.chevronDown },
  { slot: 'icon-left-button', name: IconNameEnum.chevronLeft },
  { slot: 'icon-right-button', name: IconNameEnum.chevronRight },
  { slot: 'years-icon-left', name: IconNameEnum.chevronLeft },
  { slot: 'years-icon-right', name: IconNameEnum.chevronRight }
];

/** Хранит смещение в дробных часах отдельно от выбранной исходной даты. */
const updateAdditionalTime = (value: number | string): void => {
  const amount = Number(String(value).replace(',', '.'));

  // Отрицательные часы сдвигают начало назад в пределах того же годового лимита.
  if (
    props.submitting ||
    !Number.isFinite(amount) ||
    amount < -8760 ||
    amount > 8760
  )
    return;

  state.additionalHours = amount;
};

/** Удаляет прибавку при завершении редактирования или смене строки. */
const clearAdditionalTime = (): void => {
  // Новый сеанс начинается с нулевого смещения в постоянно видимом поле.
  state.additionalHours = 0;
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
    if (
      props.submitting ||
      !props.queueSnapshot ||
      props.queueSnapshot.pending ||
      !selectedQueueTime.value
    )
      return;
    const item = selectedQueueItem.value;
    emit(
      'queue-submit',
      item
        ? {
            ...(item.taskId
              ? { taskId: item.taskId }
              : { operationPositionId: item.operationPositionId }),
            assignmentId: item.assignmentId
          }
        : null
    );

    return;
  }
  // Пустую дату нельзя сохранить как ручное значение.
  if (!state.selectedDate || props.submitting) return;

  // 1,50 часа превращаются в 90 минут; контракт ПЗ принимает целые минуты.
  const additionalMinutes = Math.round(state.additionalHours * 60);

  // ПЗ считает рабочие интервалы на сервере по актуальному графику адресата.
  if (props.useWorkCalendar && additionalMinutes !== 0) {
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

/** Снимает настройки только открытой работы; общий сброс находится на странице. */
const resetStartTime = (): void => {
  if (!canResetStartTime.value) return;
  if (props.queueEnabled) {
    emit('queue-reset');
    return;
  }

  // Null является явной командой сброса ручного переопределения.
  emit('unmount-submit', null);
};

watch(
  () => props.queueEnabled,
  (enabled, previous): void => {
    // Сервер подтвердил перевод: показываем очередь, даже если раньше дата была закреплена вручную.
    if (enabled && !previous) queueMode.value = 'automatic';
  }
);

watch(
  [() => props.open, () => props.startTime],
  ([isOpen, startTime]): void => {
    // При каждом открытии календарь начинает с актуального времени строки.
    state.selectedDate = isOpen && startTime ? new Date(startTime) : null;
    queueMode.value = props.isManualStartTime ? 'manual' : 'automatic';
    selectedQueueKey.value = props.queueSnapshot?.sourceAfter
      ? queueKey(props.queueSnapshot.sourceAfter)
      : 'start';
    clearAdditionalTime();

    const initialHours = props.initialAdditionalHours;

    // Подставляем предложение только при открытии, сохраняя дальнейший ввод пользователя.
    if (
      isOpen &&
      typeof initialHours === 'number' &&
      Number.isFinite(initialHours) &&
      initialHours >= -8760 &&
      initialHours <= 8760
    ) {
      state.additionalHours = initialHours;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
/* Внутренняя ширина учитывает полосу прокрутки самого окна. */
.manual-start-time-modal :deep(.modal-yui-kit__modal-content) {
  min-width: 0;
  max-width: 100%;
}

.manual-start-time-modal__content {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 24px;
}

.manual-start-time-modal__promote {
  margin-bottom: 16px;
}

.manual-start-time-modal__mode {
  width: fit-content;
  margin-bottom: 16px;
}

/* Штатный список привязан к полю через CSS anchor, а не к ширине окна. */
.manual-start-time-modal__mode :deep(.filter__options) {
  box-sizing: border-box;
  width: anchor-size(width);
}

.manual-start-time-modal__queue-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
  grid-template-rows: auto clamp(264px, 40vh, 380px);
  column-gap: 24px;
  row-gap: 12px;
}

.manual-start-time-modal__queue-label {
  grid-column: 1 / -1;
  font-size: 14px;
  line-height: 20px;
}

.manual-start-time-modal__queue {
  --queue-columns: minmax(0, 1fr) 24% 28%;
  overflow-y: auto;
  overflow-x: hidden;
  /* Оставляем место для рамки и фокуса у краёв прокручиваемой области. */
  padding: 3px 8px 3px 3px;
  scrollbar-color: var(--text-link) transparent;
  scrollbar-width: thin;
}

.manual-start-time-modal__queue-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 4px;
}

.manual-start-time-modal__queue-head,
.manual-start-time-modal__queue-option {
  display: grid;
  grid-template-columns: var(--queue-columns);
  align-items: center;
  gap: 2px;
}

.manual-start-time-modal__queue-head {
  position: sticky;
  top: -3px;
  z-index: 1;
  padding: 5px 7px;
  background: var(--surface-main-modal);
  color: var(--text-secondary);
  font-size: 11px;
  text-align: center;
  text-wrap: balance;
}

.manual-start-time-modal__queue-head > :first-child {
  text-align: left;
}

.manual-start-time-modal__queue-option {
  box-sizing: border-box;
  position: relative;
  min-width: 0;
  min-height: 28px;
  padding: 3px 6px;
  border: 1px solid var(--border-table);
  color: var(--text-primary);
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

.manual-start-time-modal__option-date {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-variant-numeric: tabular-nums;
}

.manual-start-time-modal__delay {
  justify-self: center;
  min-width: 30px;
  width: max-content;
  aspect-ratio: 1;
  padding: 0 4px;
  font-variant-numeric: tabular-nums;
}

.manual-start-time-modal__date-time {
  display: inline-block;
}

.manual-start-time-modal__delay_empty {
  background: var(--action-secondary-bg);
  color: var(--text-secondary);
}

.manual-start-time-modal__queue-option input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.manual-start-time-modal__queue-option.is-selected,
.manual-start-time-modal__queue-option:focus-within {
  border-color: var(--text-link);
  color: var(--text-link);
}

.manual-start-time-modal__queue-option:focus-within {
  outline: 2px solid var(--action-secondary-bg);
  outline-offset: 1px;
}

.manual-start-time-modal__queue-option:has(input:disabled) {
  cursor: default;
  opacity: 0.6;
}

.manual-start-time-modal__queue-result {
  min-width: 0;
}

.manual-start-time-modal__queue-card {
  padding: 10px;
  margin-bottom: 16px;
  border: 1px solid var(--border-table);
  border-radius: 3px;
  font-size: 14px;
}

.manual-start-time-modal__queue-card p {
  margin: 0 0 14px;
  line-height: 20px;
}

.manual-start-time-modal__queue-card span {
  color: var(--text-secondary);
}

.manual-start-time-modal__queue-card_new {
  border-color: var(--border-hover);
}

.manual-start-time-modal__queue-card_new output {
  color: var(--text-link);
}

.manual-start-time-modal__pending {
  color: var(--text-secondary);
  font-size: 14px;
}

@media (max-width: 640px) {
  .manual-start-time-modal__queue-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 200px auto;
  }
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
  display: flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 16px;
  font-size: 16px;
  line-height: 20px;
}

.manual-start-time-modal__time-editor {
  display: grid;
  justify-items: start;
  align-content: start;
  width: 263px;
  max-width: 100%;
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

/* Назначение прибавки доступно скринридеру без лишней подписи над полем. */
.manual-start-time-modal__addition-input-label,
.manual-start-time-modal__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.manual-start-time-modal__addition-field {
  display: block;
  grid-row: 2;
  width: 100%;
  min-width: 0;
  margin-top: 16px;
}

.manual-start-time-modal__content .manual-start-time-modal__addition-input {
  box-sizing: border-box;
  grid-template-columns: minmax(0, 1fr) min-content;
  width: 100%;
  min-width: 0;
  height: 80px;
  margin: 0;
  background: var(--surface-input-secondary);
}

.manual-start-time-modal__addition-input :deep(input) {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 10px 6px;
  font-size: 55px;
  font-weight: 400;
  line-height: 1;
}

/* Размер каждой стрелки соответствует увеличенному полю смещения. */
.manual-start-time-modal__content
  .manual-start-time-modal__addition-input
  :deep(.input-yui-kit__buttons button) {
  width: 30px;
  height: 20px;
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
