<template>
  <div ref="plannedDateLinkRef" class="delivery-planned-date-link">
    <span class="delivery-planned-date-link__text">
      {{ getLocalDate(props.date, '-') }}
    </span>

    <component
      :is="props.standardWorkTime ? ProductionReadinessCalendar : Calendar"
      :key="calendarKey"
      class="delivery-planned-date-link__calendar"
      :data-testid="props.dataTestid"
      :set-date="props.date"
      @change="handleChange"
      @click="handleCalendarClick"
    />
  </div>
</template>

<script setup lang="ts">
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import type { PlannedDateLinkProps } from './interface/planned-date-link';
import { Calendar } from '@pksep/yui';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isDate } from 'lodash';
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineOptions({
  name: 'PlannedDateLink'
});

const props = withDefaults(defineProps<PlannedDateLinkProps>(), {
  dataTestid: 'DeliveryPlannedDateLink'
});

const emit = defineEmits<{
  (e: 'change', value: Date): void;
}>();

const plannedDateLinkRef = ref<HTMLElement | null>(null);
const calendarKey = ref(0);
const isCalendarOpen = ref(false);

/**
 * Проверяет, попал ли клик в телепортированный попап календаря.
 * @param event - Событие клика по документу.
 * @returns Признак клика внутри попапа YCalendar.
 */
const isCalendarPopoverClick = (event: MouseEvent): boolean => {
  // composedPath учитывает элементы внутри web-component календаря.
  const eventPath = event.composedPath();

  for (const pathItem of eventPath) {
    // Проверяем только DOM-элементы, чтобы безопасно читать classList.
    if (!(pathItem instanceof Element)) continue;

    // Клик по самому календарю считается внутренним кликом.
    if (pathItem.classList.contains('date-picker-yui-kit')) return true;

    // Попап телепортируется в body, поэтому ищем календарь внутри popover.
    if (
      pathItem.classList.contains('popover-content') &&
      pathItem.querySelector('.date-picker-yui-kit')
    ) {
      return true;
    }
  }

  // Если календарь в пути события не найден, клик был вне попапа.
  return false;
};

/**
 * Закрывает календарь через пересоздание YCalendar.
 */
const closeCalendar = (): void => {
  // Сбрасываем флаг, чтобы последующие клики не пересоздавали календарь лишний раз.
  isCalendarOpen.value = false;

  // YCalendar хранит открытие внутри себя, поэтому смена key сбрасывает его состояние.
  calendarKey.value += 1;
};

/**
 * Запоминает, что пользователь открыл календарь кликом по скрытому trigger.
 */
const handleCalendarClick = (): void => {
  // Флаг нужен, чтобы document-listener работал только после открытия календаря.
  isCalendarOpen.value = true;
};

/**
 * Закрывает календарь при клике вне ссылки и вне телепортированного попапа.
 * @param event - Событие клика по документу.
 */
const handleDocumentClick = (event: MouseEvent): void => {
  // Если календарь не открыт, обработчик не должен менять состояние компонента.
  if (!isCalendarOpen.value) return;

  // Проверяем DOM-цель клика перед contains, чтобы не обращаться к не-Node.
  const targetNode = event.target;

  if (
    targetNode instanceof Node &&
    plannedDateLinkRef.value?.contains(targetNode)
  ) {
    // Клик по тексту/скрытому trigger не считается внешним.
    return;
  }

  // Клики внутри календарного попапа нужны для выбора месяца, года и даты.
  if (isCalendarPopoverClick(event)) return;

  // Любой другой клик закрывает открытый календарь.
  closeCalendar();
};

/**
 * Подключает обработчик клика вне календаря.
 */
const addDocumentClickListener = (): void => {
  // Capture-фаза позволяет увидеть клик до table-обработчиков с @click.stop.
  document.addEventListener('click', handleDocumentClick, true);
};

/**
 * Отключает обработчик клика вне календаря.
 */
const removeDocumentClickListener = (): void => {
  // Параметр capture должен совпадать с addEventListener для корректного удаления.
  document.removeEventListener('click', handleDocumentClick, true);
};

/**
 * Обрабатывает выбор даты в календаре.
 * @param value - Значение, которое вернул YCalendar.
 */
const handleChange = (
  value: Date | { start: Date | null; end: Date | null } | null
): void => {
  // Для одиночной даты компонент пропускает только Date.
  if (!isDate(value)) return;

  // После выбора даты внутренний календарь закрывается сам, флаг синхронизируем.
  isCalendarOpen.value = false;

  // Передаем выбранную дату родительскому компоненту.
  emit('change', value);
};

onMounted(addDocumentClickListener);
onBeforeUnmount(removeDocumentClickListener);
</script>

<style scoped>
.delivery-planned-date-link {
  position: relative;
  display: flex;
  justify-content: center;
  width: fit-content;
  margin: 0 auto;
}

.delivery-planned-date-link__text {
  color: var(--text-link);
  text-decoration: underline;
  cursor: pointer;
}

.delivery-planned-date-link__calendar {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
}

.delivery-planned-date-link__calendar :deep(.date-picker-yui-kit__header-btn) {
  width: 100%;
  height: 100%;
  min-height: auto;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 0;
}

.delivery-planned-date-link__calendar
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}

.delivery-planned-date-link__calendar :deep(.date-picker-close-yui-kit) {
  display: none;
}

.delivery-planned-date-link__calendar :deep(.button-yui-kit) {
  min-height: auto;
  padding: 0;
}
</style>
