<template>
  <div
    ref="plannedDateLinkRef"
    class="delivery-planned-date-link"
    :class="{
      'delivery-planned-date-link_clearable': props.clearable,
      'delivery-planned-date-link_disabled': props.disabled,
      'delivery-planned-date-link_time': props.isSelectTime
    }"
  >
    <span v-if="!props.isSelectTime" class="delivery-planned-date-link__text">
      {{ formattedDate }}
    </span>
    <span v-else class="delivery-planned-date-link__date-text">
      {{ getLocalDate(props.date, '-') }}
    </span>

    <YCalendar
      :key="calendarKey"
      class="delivery-planned-date-link__calendar"
      :class="{
        'delivery-planned-date-link__calendar_overlay': !props.isSelectTime
      }"
      :data-testid="props.dataTestid"
      :disabled="props.disabled"
      :is-select-time="props.isSelectTime"
      :set-date="props.date"
      @change="handleChange"
      @click="handleCalendarClick"
    />
  </div>
</template>

<script setup lang="ts">
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { isDate } from 'lodash';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

defineOptions({
  name: 'PlannedDateLink'
});

const props = withDefaults(
  defineProps<{
    date: Date | null | string;
    dataTestid?: string;
    clearable?: boolean;
    disabled?: boolean;
    isSelectTime?: boolean;
  }>(),
  {
    dataTestid: 'DeliveryPlannedDateLink',
    clearable: false,
    disabled: false,
    isSelectTime: false
  }
);

const emit = defineEmits<{
  (e: 'change', value: Date): void;
  (e: 'clear'): void;
}>();

const plannedDateLinkRef = ref<HTMLElement | null>(null);
const calendarKey = ref(0);
const isCalendarOpen = ref(false);

/** Форматирует ссылку с учётом включённого выбора времени. */
const formattedDate = computed<string>(() =>
  props.isSelectTime
    ? getLocalDateAndTime(props.date, true) || '-'
    : getLocalDate(props.date, '-')
);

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
  // Отключённая ссылка не должна менять внутреннее состояние календаря.
  if (props.disabled) return;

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
  // Штатная очистка YCalendar сбрасывает значение только при явном разрешении.
  if (value === null && props.clearable) {
    isCalendarOpen.value = false;
    emit('clear');
    return;
  }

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

.delivery-planned-date-link_disabled .delivery-planned-date-link__text {
  color: inherit;
  text-decoration: none;
  cursor: default;
}

.delivery-planned-date-link_time {
  width: 100%;
}

.delivery-planned-date-link_time .delivery-planned-date-link__calendar {
  width: 100%;
}

.delivery-planned-date-link__date-text {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  color: var(--text-link);
  text-decoration: underline;
  pointer-events: none;
}

.delivery-planned-date-link_disabled .delivery-planned-date-link__date-text {
  color: inherit;
  text-decoration: none;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.data-picker-choose_time) {
  flex-direction: column;
  gap: 0;
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.date-picker-yui-kit__header-btn) {
  justify-content: center;
  width: 100%;
  height: 28px;
  min-height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.date-picker-yui-kit__header-btn > span) {
  visibility: hidden;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child),
.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-content > .icon-yui-kit:first-child) {
  display: none;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select) {
  justify-content: center;
  width: 100%;
  height: auto;
  padding: 0;
  background: transparent;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-content) {
  justify-content: center;
  padding: 0;
}

.delivery-planned-date-link_time
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-content > span) {
  color: var(--text-link);
  text-decoration: underline;
}

.delivery-planned-date-link_disabled
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-content > span) {
  color: inherit;
  text-decoration: none;
}

.delivery-planned-date-link_time:not(.delivery-planned-date-link_clearable)
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-clear) {
  display: none;
}

.delivery-planned-date-link_time.delivery-planned-date-link_clearable
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-content) {
  flex-direction: column;
  gap: 2px;
}

.delivery-planned-date-link_time.delivery-planned-date-link_clearable
  .delivery-planned-date-link__calendar
  :deep(.time-picker-select-clear) {
  flex-shrink: 0;
}

.delivery-planned-date-link__calendar_overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
}

.delivery-planned-date-link__calendar_overlay
  :deep(.date-picker-yui-kit__header-btn) {
  width: 100%;
  height: 100%;
  min-height: auto;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 0;
}

.delivery-planned-date-link__calendar_overlay
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}

.delivery-planned-date-link:not(.delivery-planned-date-link_clearable)
  .delivery-planned-date-link__calendar_overlay
  :deep(.date-picker-close-yui-kit) {
  display: none;
}

.delivery-planned-date-link__calendar_overlay :deep(.button-yui-kit) {
  min-height: auto;
  padding: 0;
}
</style>
