<template>
  <BasePage
    class="uthet-work-time"
    data-tour-id="UthetWorkTimePage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('views.settings.uthetWorkTime') }}</template>

    <template #default>
      <div class="uthet-work-time__content">
        <div class="uthet-work-time__column">
          <YCalendar
            class="uthet-work-time__calendar"
            is-range
            :range
            @change="handleChangeRange"
          />

          <UthetWorkTimeTable class="uthet-work-time__table" />
        </div>
      </div>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { uthetWorkTimePageTour } from './uthet-work-time-page.tour';
import { reactive, watch } from 'vue';
import type { LocationQueryValue } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import useCalendar from '@/extensions/use-calendar';
import UthetWorkTimeTable from '@/components/UthetWorkTime/UthetWorkTimeTable.vue';
import type { IRangeForDatePicker } from '@pksep/yui';
import useFilters from '@/extensions/filters/use-filter';

type QueryProp = LocationQueryValue | LocationQueryValue[];

const props = defineProps<{
  uthetWorkTimeStartDate?: QueryProp;
  uthetWorkTimeEndDate?: QueryProp;
}>();

const { setQueries } = useFilters();

/**
 * Возвращает первое значение query-параметра диапазона.
 * @param value Значение route props из query.
 */
const getRangeQueryValue = (
  value: QueryProp | undefined
): LocationQueryValue | undefined => {
  // Vue-router может передать массив, поэтому для даты берем первое значение.
  return Array.isArray(value) ? value[0] : value;
};

/**
 * Возвращает дату диапазона из query с учетом сохраненного null.
 * @param value Значение route props из query.
 * @param fallback Дата по умолчанию, если query-параметра нет.
 */
const getInitialRangeDate = (
  value: QueryProp | undefined,
  fallback: Date
): Date | null => {
  const queryValue = getRangeQueryValue(value);

  // undefined означает, что параметра в URL нет, поэтому берем дефолт страницы.
  if (queryValue === undefined) return fallback;

  // null означает, что пользователь сбросил значение, его нужно восстановить как null.
  if (queryValue === null) return null;

  // Строковое значение превращаем в дату.
  const date = new Date(queryValue);

  // Некорректная дата не должна ломать календарь, возвращаем дефолт.
  return Number.isNaN(date.getTime()) ? fallback : date;
};

const defaultRange: IRangeForDatePicker = {
  start: getInitialRangeDate(
    props.uthetWorkTimeStartDate,
    new Date(2021, 0, 1)
  ),
  end: getInitialRangeDate(props.uthetWorkTimeEndDate, new Date())
};

const { range, handleChange: setCalendarRange } = useCalendar({
  defaultRange: defaultRange
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

/**
 * Обрабатывает изменение диапазона дат и корректно очищает range при сбросе.
 * @param value Новый диапазон дат или null при сбросе календаря.
 */
const handleChangeRange = (value: IRangeForDatePicker | null): void => {
  // useCalendar при null очищает только одиночную дату, поэтому range сбрасываем явно.
  if (!value) {
    range.value = {
      start: null,
      end: null
    };
    return;
  }

  // Для обычного выбора диапазона оставляем штатную обработку composable.
  setCalendarRange(value);
};

/**
 * Сохраняет диапазон дат учета времени в query.
 */
const saveRangeToQuery = (): void => {
  // null сохраняем именно как null, чтобы при перезагрузке восстановить сброшенное значение.
  setQueries({
    uthetWorkTimeStartDate: range.value?.start
      ? range.value.start.toString()
      : null,
    uthetWorkTimeEndDate: range.value?.end ? range.value.end.toString() : null
  });
};

watch([() => range.value.start, () => range.value.end], () => {
  // Любое изменение календаря сразу отражается в URL.
  saveRangeToQuery();
});

const { startThisTour } = useTour(
  'uthet-work-time-page-tour',
  uthetWorkTimePageTour
);
</script>

<style scoped>
.uthet-work-time {
  --base-page-font-size: 16px;
}
.uthet-work-time__content {
  display: flex;
}

.uthet-work-time__column {
  max-width: 770px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.uthet-work-time__calendar :deep(.button-yui-kit) {
  padding: 0;
  min-height: auto;
}
</style>
