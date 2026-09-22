<template>
  <span
    class="workload-hours-badge"
    :class="{
      'workload-hours-badge_full': totalMinutes === WORKDAY_MINUTES,
      'workload-hours-badge_overloaded': totalMinutes > WORKDAY_MINUTES
    }"
    :title="workloadTitle"
  >
    {{ formatWorkloadHours(totalMinutes) }}
  </span>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';
import { computed } from 'vue';

defineOptions({
  name: 'WorkloadHoursBadge'
});

const WORKDAY_MINUTES = 8 * 60 + 30;

const props = withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0
});

const totalMinutes = computed<number>(() => Math.round(props.minutes));

const workloadTitle = computed<string>(() => {
  // Красный цвет предупреждает только о превышении длительности рабочей смены.
  if (totalMinutes.value > WORKDAY_MINUTES) {
    return 'Перегрузка по дате начала: более 8 часов 30 минут';
  }

  return 'Загрузка по дате начала, ч';
});

/** Возвращает загрузку в формате «часы:минуты ч», включая дни без работ. */
const formatWorkloadHours = (minutes: number): string => {
  // Выделяем часы и оставшиеся минуты из заранее округлённой суммы.
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = String(minutes % 60).padStart(2, '0');

  return `${hours}:${remainingMinutes} ч`;
};
</script>

<style scoped>
.workload-hours-badge {
  display: inline-block;
  padding: 5px;
  border-radius: 5px;
  background-color: var(--surface-main-modal);
  color: var(--text-primary);
  font-size: 12px;
  font-weight: 700;
}

.workload-hours-badge_full {
  color: var(--status-success);
}

.workload-hours-badge_overloaded {
  color: var(--status-error);
}
</style>
