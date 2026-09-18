<template>
  <span
    class="workload-hours-badge"
    title="Загрузка по дате начала, ч"
    :class="{
      'workload-hours-badge_full': minutes === 480
    }"
  >
    {{ formatWorkloadHours(minutes) }}
  </span>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';

defineOptions({
  name: 'WorkloadHoursBadge'
});

withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0
});

/** Возвращает загрузку в формате «часы:минуты ч», включая дни без работ. */
const formatWorkloadHours = (minutes: number): string => {
  // Округляем общую сумму до минуты до выделения часов, учитывая перенос часа.
  const totalMinutes = Math.round(minutes);
  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = String(totalMinutes % 60).padStart(2, '0');

  return `${hours}:${remainingMinutes} ч`;
};
</script>

<style scoped>
.workload-hours-badge {
  display: inline-block;
  padding: 5px;
  border-radius: 5px;
  background-color: var(--surface-main-modal);
  color: var(--tag-redLight-text);
  font-size: 12px;
  font-weight: 700;
}

.workload-hours-badge_full {
  color: var(--status-success);
}

:is([data-theme='dark'], .theme-dark)
  .workload-hours-badge:not(.workload-hours-badge_full) {
  color: var(--status-error);
}
</style>
