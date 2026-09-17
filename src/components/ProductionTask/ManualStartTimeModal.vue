<template>
  <YModal
    aria-describedby="manual-start-time-modal-description"
    aria-labelledby="manual-start-time-modal-title"
    class="manual-start-time-modal"
    position="center"
    width="min(480px, calc(100vw - 32px))"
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
        Укажите ручную дату и время начала работ.
      </p>

      <YCalendar
        data-testid="ManualStartTimeModal-Calendar"
        is-select-time
        :set-date="state.selectedDate"
        @change="handleDateChange"
      />

      <div class="manual-start-time-modal__actions">
        <YButton :type="ButtonTypeEnum.outline" @click="closeModal">
          Отменить
        </YButton>

        <YButton
          v-if="props.isManualStartTime"
          :type="ButtonTypeEnum.outline"
          @click="resetStartTime"
        >
          Сбросить
        </YButton>

        <YButton :disabled="!state.selectedDate" @click="saveStartTime">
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
  Calendar as YCalendar,
  Modal as YModal
} from '@pksep/yui';
import { reactive, watch } from 'vue';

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
  state.selectedDate = value ? new Date(value) : null;
};

/** Передаёт выбранное ручное время родительской странице. */
const saveStartTime = (): void => {
  // Пустую дату нельзя сохранить как ручное значение.
  if (!state.selectedDate) return;

  // Сервер дополнительно нормализует дату по производственному календарю.
  emit('unmount-submit', new Date(state.selectedDate));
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
.manual-start-time-modal__content {
  display: grid;
  gap: 20px;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 28px;
}

.manual-start-time-modal__title,
.manual-start-time-modal__description {
  margin: 0;
}

.manual-start-time-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 4px;
}
</style>
