<template>
  <YModal
    aria-describedby="manual-start-time-modal-description"
    aria-labelledby="manual-start-time-modal-title"
    class="manual-start-time-modal"
    position="center"
    width="min(323px, calc(100vw - 32px))"
    :open="props.open"
    @close="closeModal"
  >
    <section class="manual-start-time-modal__content">
      <h3
        id="manual-start-time-modal-title"
        class="manual-start-time-modal__title"
      >
        Начало работ по операции
      </h3>

      <p
        id="manual-start-time-modal-description"
        class="manual-start-time-modal__description"
      >
        Укажите дату и время вручную
      </p>

      <ProductionReadinessCalendar
        lunch-only
        data-testid="ManualStartTimeModal-Calendar"
        is-select-time
        :set-date="state.selectedDate"
        @change="handleDateChange"
      />

      <div class="manual-start-time-modal__actions">
        <YButton
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.ghost"
          @click="closeModal"
        >
          Отменить
        </YButton>

        <YButton
          class="manual-start-time-modal__reset"
          :disabled="!props.isManualStartTime"
          :size="SizesEnum.little"
          :type="ButtonTypeEnum.secondary"
          @click="resetStartTime"
        >
          Сбросить
        </YButton>

        <YButton
          :disabled="!state.selectedDate"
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
  IManualStartTimeModalEmit,
  IManualStartTimeModalProps
} from '@/components/ProductionTask/interface/manual-start-time-modal';
import {
  Button as YButton,
  ButtonTypeEnum,
  Modal as YModal,
  SizesEnum
} from '@pksep/yui';
import { reactive, watch } from 'vue';
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import { normalizeWorkBreak } from '@pksep/zod-shared';

defineOptions({ name: 'ManualStartTimeModal' });

const props = withDefaults(defineProps<IManualStartTimeModalProps>(), {
  isManualStartTime: false,
  open: false,
  startTime: null
});
const emit = defineEmits<IManualStartTimeModalEmit>();
const state = reactive<{ selectedDate: Date | null }>({
  selectedDate: null
});

/** Закрывает окно без изменения времени. */
const closeModal = (): void => {
  // Родитель хранит выбранную строку и очищает её после закрытия.
  emit('unmount-close');
};

/**
 * Сохраняет выбранное календарём значение.
 * @param value - Новая дата и время.
 */
const handleDateChange = (value: Date | null): void => {
  // Клонирование не позволяет календарю изменить объект состояния по ссылке.
  state.selectedDate = value ? normalizeWorkBreak(value) : null;
};

/** Передаёт выбранное ручное время родительской странице. */
const saveStartTime = (): void => {
  // Пустую дату нельзя сохранить как ручное значение.
  if (!state.selectedDate) return;

  // Сервер дополнительно нормализует дату по производственному календарю.
  emit('unmount-submit', normalizeWorkBreak(state.selectedDate));
};

/** Возвращает операцию в automatic-очередь. */
const resetStartTime = (): void => {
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
.manual-start-time-modal {
  overflow: visible;
}

.manual-start-time-modal :deep(.modal-yui-kit__modal-content) {
  overflow: visible;
}

.manual-start-time-modal :deep(.popover-content:has(.date-picker-yui-kit)) {
  z-index: 9999;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 32px);
  overflow: auto;
}

.manual-start-time-modal__content {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 100%;
  min-height: 225px;
  min-width: 0;
  padding: 24px 26px;
}

.manual-start-time-modal__title {
  margin: 0 0 20px;
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.manual-start-time-modal__description {
  margin: 0 0 12px;
  font-size: 16px;
  line-height: 20px;
}

.manual-start-time-modal :deep(.date-picker-yui-kit__wrapper) {
  width: fit-content;
  max-width: 100%;
}

.manual-start-time-modal :deep(.data-picker-choose_time) {
  flex-wrap: wrap;
}

.manual-start-time-modal
  :deep(.data-picker-choose_time > .date-picker-yui-kit__header-btn) {
  flex-shrink: 0;
}

.manual-start-time-modal
  :deep(.data-picker-choose_time > .date-picker-yui-kit__header-btn span) {
  white-space: nowrap;
}

.manual-start-time-modal :deep(.data-picker-choose_time > .time-picker-select) {
  flex: 0 0 auto;
  width: max-content;
}

.manual-start-time-modal__reset:disabled {
  color: var(--border-hover);
  background-color: var(--action-secondary-bg);
}

.manual-start-time-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
}
</style>
