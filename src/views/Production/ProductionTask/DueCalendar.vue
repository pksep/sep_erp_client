<template>
  <ProductionReadinessCalendar
    lunch-only
    is-small
    :set-date="state.date"
    @change="openModalUrgency"
  />

  <YDialog
    class="dialog-change-urgency"
    width="492px"
    :open="state.showModal"
    @close="cancel"
  >
    <h3 class="dialog-change-urgency__title">Изменение даты</h3>
    <span class="dialog-change-urgency__text">
      Вы уверены, что хотите изменить дату по сроку выполнения на "{{
        dateToFormat(
          new Date(new Date(state.changedValue).getTime() + 24 * 60 * 60 * 1000)
        )
      }}"?
    </span>
    <div class="dialog-change-urgency__buttons">
      <YButton
        data-tour-id="DueCalendar-Button-Net-1"
        size="small"
        type="secondary"
        @click="cancel"
      >
        Нет
      </YButton>
      <YButton
        data-tour-id="DueCalendar-Button-Da-2"
        size="small"
        type="primary"
        @click="change"
      >
        Да
      </YButton>
    </div>
  </YDialog>
</template>
<script setup lang="ts">
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import { reactive, watch } from 'vue';
import {
  DateMethods,
  dateToFormat,
  normalizeWorkBreak
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { useProductionTaskStore } from '@/stores/production-task';
import type {
  DueCalendarState,
  IDueCalendarProps
} from './interface/due-calendar';

const productionTaskStore = useProductionTaskStore();
const dateMethods = new DateMethods();

const props = withDefaults(defineProps<IDueCalendarProps>(), {});

const state = reactive<DueCalendarState>({
  date: new Date(props.date),
  prevDate: new Date(props.date),
  changedValue: null,
  showModal: false
});

watch(
  () => props.date,
  (): void => {
    state.date = props.date ? new Date(props.date) : null;
  }
);

/** Показывает подтверждение уже нормализованного срока без сохранения даты в обед. */
const openModalUrgency = (newVal: Date | null): void => {
  state.changedValue = newVal ? normalizeWorkBreak(new Date(newVal)) : null;
  state.prevDate = state.date;
  if (newVal) state.showModal = true;

  state.date = state.prevDate ? new Date(state.prevDate) : null;
};

const closeModal = (): void => {
  state.showModal = false;
};

const cancel = (): void => {
  closeModal();
};

/**
 * @TODO На время запроса нужно блокировать
 */
const change = async (): Promise<void> => {
  const result = await productionTaskStore.fetchUpdateDueDateProductionTask({
    productionTaskId: props.productionTaskId,
    dueDate: state.changedValue
      ? dateMethods.formatToPostgresTimeFromat(state.changedValue)
      : ''
  });

  if (result) {
    state.date = new Date(state.changedValue);
    showMessage('Успешно', 'Задача на отгрузку изменена', 's');
  } else {
    showMessage('', 'Произошла ошибка при обновлении задачи на отгрузку', 'e');
  }

  closeModal();
};
</script>
<style scoped>
.dialog-change-urgency {
  background: var(--surface-overlay) !important;

  & .dialog-change-urgency__buttons {
    display: grid;
    grid-auto-flow: column;
    margin-top: 5px;
    gap: 10px;
  }

  & .dialog-change-urgency__buttons .button-yui-kit {
    display: grid;
    justify-items: center;
    width: 170px;
    height: 35px;
    padding: 9px 13px;
    &:first-child {
      --text-brand: var(--text-primary);
    }
  }

  & .dialog-change-urgency__title {
    font-weight: bold;
    font-size: 20px;
    margin: 0;
  }

  & .dialog-change-urgency__text {
    color: var(--text-secondary);
    text-align: center;
    font-weight: bold;
    font-size: 14px;
  }
}

:global(.dialog-change-urgency > .dialog-yui-kit__dialog-content) {
  flex-direction: column;
  gap: 20px;
  padding: 20px !important;
}

:deep(.date-picker-yui-kit__header-btn_table-view) {
  --background: var(--surface-overlay);
}

:deep(.vc-popover-content-wrapper) {
  z-index: 1;
}
</style>
