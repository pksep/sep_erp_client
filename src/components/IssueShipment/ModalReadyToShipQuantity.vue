<template>
  <YModal
    class="ready-to-ship-quantity-modal"
    data-tour-id="ModalReadyToShipQuantity-Main"
    position="center"
    width="min(364px, calc(100vw - 32px))"
    :aria-labelledby="`${props.dataTestid}-Title`"
    :data-testid="props.dataTestid"
    :open="props.open"
    @cancel.prevent="closeModal"
    @close="closeModal"
  >
    <section class="ready-to-ship-quantity-modal__content">
      <h3
        :id="`${props.dataTestid}-Title`"
        class="ready-to-ship-quantity-modal__title"
      >
        Кол-во готовое к отгрузке
      </h3>

      <p
        class="ready-to-ship-quantity-modal__available"
        data-tour-id="ModalReadyToShipQuantity-Available"
        :data-testid="`${props.dataTestid}-Available`"
      >
        <span aria-hidden="true" class="ready-to-ship-quantity-modal__required"
          >*</span
        >{{
          props.loading
            ? 'Загрузка доступного количества…'
            : `Доступно для выбора ${props.availableQuantity} шт`
        }}
      </p>

      <label
        class="ready-to-ship-quantity-modal__field"
        :data-testid="`${props.dataTestid}-Field`"
      >
        <span>Выбранное кол-во</span>
        <YInputNumber
          class="ready-to-ship-quantity-modal__input"
          data-tour-id="ModalReadyToShipQuantity-Quantity"
          input-message=""
          is-integer
          :data-testid="`${props.dataTestid}-Quantity`"
          :disabled="props.submitting || props.loading"
          :max="props.loading ? Infinity : props.availableQuantity"
          :min="0"
          :model-value="selectedQuantity"
          @update:model-value="handleQuantityChange"
        />
      </label>

      <div class="ready-to-ship-quantity-modal__actions">
        <YButton
          data-tour-id="ModalReadyToShipQuantity-Cancel"
          size="little"
          type="outline"
          :data-testid="`${props.dataTestid}-Cancel`"
          :disabled="props.submitting"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          data-tour-id="ModalReadyToShipQuantity-Submit"
          size="little"
          type="primary"
          :data-testid="`${props.dataTestid}-Submit`"
          :disabled="!canSubmit || props.submitting || props.loading"
          @click="submitQuantity"
        >
          {{ props.submitting ? 'Сохранение…' : 'Добавить' }}
        </YButton>
      </div>
    </section>
  </YModal>
</template>

<script setup lang="ts">
import {
  Button as YButton,
  InputNumber as YInputNumber,
  Modal as YModal
} from '@pksep/yui';
import { computed, ref, watch } from 'vue';
import type {
  IReadyToShipQuantityModalEmit,
  IReadyToShipQuantityModalProps
} from './interface/ready-to-ship-quantity';
import { useTour } from '@/extensions/use-tour';
import { modalReadyToShipQuantityTour } from './modal-ready-to-ship-quantity.tour';

const props = withDefaults(defineProps<IReadyToShipQuantityModalProps>(), {
  open: false,
  selectedQuantity: null,
  submitting: false,
  loading: false,
  dataTestid: 'ModalReadyToShipQuantity'
});
const emit = defineEmits<IReadyToShipQuantityModalEmit>();
const selectedQuantity = ref(0);

useTour('modal-ready-to-ship-quantity', modalReadyToShipQuantityTour);

const canSubmit = computed(
  () =>
    Number.isInteger(selectedQuantity.value) &&
    selectedQuantity.value > 0 &&
    selectedQuantity.value <= props.availableQuantity
);

/** Обновляет черновик количества из штатного числового поля. */
const handleQuantityChange = (value: number | string): void => {
  if (props.submitting || props.loading) return;

  // Числовое поле может передавать строку во время ручного ввода.
  selectedQuantity.value = Number(value);
};

/** Закрывает окно без применения черновика. */
const closeModal = (): void => {
  // Пока запрос выполняется, сохраняем окно и его черновик для обработки ошибки.
  if (props.submitting) return;

  // Изменение строки происходит только после явного подтверждения.
  emit('unmount-close');
};

/** Передаёт допустимое количество в строку таблицы. */
const submitQuantity = (): void => {
  // Повторяем проверку на случай вызова обработчика вне кнопки.
  if (!canSubmit.value || props.submitting || props.loading) return;

  emit('unmount-submit', selectedQuantity.value);
};

watch(
  [() => props.open, () => props.selectedQuantity],
  (): void => {
    // Каждое открытие начинает редактирование с актуального значения строки.
    if (props.open) selectedQuantity.value = props.selectedQuantity ?? 0;
  },
  { immediate: true }
);
</script>

<style scoped>
.ready-to-ship-quantity-modal__content {
  box-sizing: border-box;
  width: 100%;
  padding: 24px;
  color: var(--text-primary);
  background-color: var(--surface-overlay);
}

.ready-to-ship-quantity-modal__title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 400;
  line-height: 24px;
}

.ready-to-ship-quantity-modal__available {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 18px;
}

.ready-to-ship-quantity-modal__required {
  color: var(--status-error);
}

.ready-to-ship-quantity-modal__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  line-height: 18px;
}

.ready-to-ship-quantity-modal__input {
  box-sizing: border-box;
  width: 100%;
  height: 40px;
  min-width: 0;
  margin: 0;
}

.ready-to-ship-quantity-modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}
</style>
