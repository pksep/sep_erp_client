<template>
  <YTooltip
    class="workload-hours-badge"
    hint="Загрузка по дате начала, ч"
    position="top-center"
    title=""
    :class="{
      'workload-hours-badge_full':
        totalMinutes === WORKDAY_MINUTES && !hasReadinessDelay,
      'workload-hours-badge_overdue': hasReadinessDelay
    }"
  >
    {{ formatWorkloadHours(totalMinutes) }}
  </YTooltip>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';
import { computed } from 'vue';

defineOptions({
  name: 'WorkloadHoursBadge'
});

// Норма загрузки составляет 8 часов независимо от границы смены в 16:30.
const WORKDAY_MINUTES = 8 * 60;

const props = withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0
});

const totalMinutes = computed<number>(() => Math.round(props.minutes));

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

.workload-hours-badge_overdue {
  color: var(--status-errorDark);
}
</style>
