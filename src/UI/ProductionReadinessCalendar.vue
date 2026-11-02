<template>
  <YCalendar
    :key="calendarKey"
    v-bind="$attrs"
    :set-date="selectedDate"
    is-select-time
    @change="changeDate"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { calculateEndDate, normalizeWorkBreak } from '@pksep/zod-shared';
import type { ProductionReadinessCalendarProps } from '@/UI/interface/production-readiness-calendar';

defineOptions({ inheritAttrs: false });

const props = defineProps<ProductionReadinessCalendarProps>();
const emit = defineEmits<{
  (event: 'change', date: Date | null): void;
  (event: 'update:modelValue', date: Date | null): void;
}>();
const calendarKey = ref(0);
const selectedDate = ref<Date | null>(null);

/** Отображает сохранённую дату без изменения её при открытии формы. */
watch(
  () => props.modelValue ?? props.setDate,
  (value): void => {
    selectedDate.value = value ? new Date(value) : null;
  },
  { immediate: true }
);

/** Переносит выбранное время с обеда; для ЗС/ЗП также применяет стандартный график. */
const changeDate = (value: Date | null): void => {
  // Индивидуальные сверхурочные часы не расширяют сроки заказов ЗС/ЗП.
  const normalized =
    value && Number.isFinite(value.getTime())
      ? props.lunchOnly
        ? normalizeWorkBreak(value)
        : calculateEndDate(value, 0)
      : null;
  selectedDate.value = normalized;
  if (value && normalized && value.getTime() !== normalized.getTime())
    calendarKey.value++;
  emit('update:modelValue', normalized);
  emit('change', normalized);
};
</script>
