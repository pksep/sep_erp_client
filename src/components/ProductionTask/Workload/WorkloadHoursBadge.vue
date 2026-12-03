<template>
  <span
    class="workload-hours-badge"
    :class="{
      'workload-hours-badge_overdue': hasReadinessDelay
    }"
    :title="`Загрузка по дате начала / продолжительность рабочего дня, ${hoursMinutesFormat ? 'чч:мм' : 'ч'}`"
  >
    {{ formatWorkloadHours(totalMinutes) }}/{{
      formatWorkloadHours(workdayMinutes)
    }}
  </span>
</template>

<script setup lang="ts">
import { IWorkloadHoursBadgeProps } from '@/components/ProductionTask/Workload/interface';
import { computed } from 'vue';
import { getDurationFromMinutes } from '@/utils/time';

defineOptions({
  name: 'WorkloadHoursBadge'
});

const props = withDefaults(defineProps<IWorkloadHoursBadgeProps>(), {
  minutes: 0,
  workdayMinutes: 8 * 60
});

const totalMinutes = computed<number>(() => Math.round(props.minutes));

/** Показывает целые часы как в макете, сохраняя минуты при неполном часе. */
const formatWorkloadHours = (minutes: number): string => {
  // Страница оборудования использует единый формат для загрузки и нормы дня.
  if (props.hoursMinutesFormat) return getDurationFromMinutes(minutes);

  // Выделяем часы и оставшиеся минуты из заранее округлённой суммы.
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = String(minutes % 60).padStart(2, '0');

  return `${hours}${minutes % 60 ? `:${remainingMinutes}` : ''} ч`;
};
</script>

<style scoped>
.workload-hours-badge {
  display: inline-block;
  padding: 5px;
  border-radius: 5px;
  background-color: var(--surface-main-modal);
  color: var(--status-success);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.workload-hours-badge_overdue {
  color: var(--status-errorDark);
}
</style>
